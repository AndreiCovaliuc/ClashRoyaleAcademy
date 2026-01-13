import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// POST /api/forum/replies - Create a new reply
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { content, topicId, parentId } = await req.json();

    if (!content || !topicId) {
      return NextResponse.json(
        { error: 'Content and topicId are required' },
        { status: 400 }
      );
    }

    // Check if topic exists and is not locked
    const topic = await prisma.forumTopic.findUnique({
      where: { id: topicId },
    });

    if (!topic) {
      return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
    }

    if (topic.isLocked) {
      return NextResponse.json(
        { error: 'This topic is locked' },
        { status: 403 }
      );
    }

    const reply = await prisma.forumReply.create({
      data: {
        content,
        topicId,
        parentId: parentId || null,
        authorId: (session.user as any).id,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            level: true,
            displayTitle: true,
          },
        },
      },
    });

    // Update topic's updatedAt timestamp
    await prisma.forumTopic.update({
      where: { id: topicId },
      data: { updatedAt: new Date() },
    });

    // Create notification for topic or parent reply author
    const userId = (session.user as any).id;

    if (parentId) {
      // Reply to a reply - notify the parent reply author
      const parentReply = await prisma.forumReply.findUnique({
        where: { id: parentId },
        select: { authorId: true },
      });

      if (parentReply && parentReply.authorId !== userId) {
        await prisma.notification.create({
          data: {
            userId: parentReply.authorId,
            actorId: userId,
            type: 'reply',
            replyId: reply.id,
            topicId: topicId,
          },
        });
      }
    } else {
      // Reply to topic - notify the topic author
      if (topic.authorId !== userId) {
        await prisma.notification.create({
          data: {
            userId: topic.authorId,
            actorId: userId,
            type: 'reply',
            replyId: reply.id,
            topicId: topicId,
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      reply: {
        id: reply.id,
        content: reply.content,
        author: reply.author,
        topicId: reply.topicId,
        parentId: reply.parentId,
        createdAt: reply.createdAt,
        likes: [],
        replies: [],
      },
    });
  } catch (error) {
    console.error('Error creating reply:', error);
    return NextResponse.json(
      { error: 'Failed to create reply' },
      { status: 500 }
    );
  }
}
