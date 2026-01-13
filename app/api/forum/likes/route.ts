import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// POST /api/forum/likes - Toggle like on a topic or reply
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { topicId, replyId } = await req.json();

    if (!topicId && !replyId) {
      return NextResponse.json(
        { error: 'Either topicId or replyId is required' },
        { status: 400 }
      );
    }

    const userId = (session.user as any).id;

    // Handle topic likes
    if (topicId) {
      const existingLike = await prisma.forumLike.findUnique({
        where: {
          userId_topicId: {
            userId,
            topicId,
          },
        },
      });

      if (existingLike) {
        // Unlike
        await prisma.forumLike.delete({
          where: { id: existingLike.id },
        });
        return NextResponse.json({ success: true, liked: false });
      } else {
        // Like (and remove dislike if exists)
        const existingDislike = await prisma.forumDislike.findUnique({
          where: {
            userId_topicId: {
              userId,
              topicId,
            },
          },
        });

        if (existingDislike) {
          await prisma.forumDislike.delete({
            where: { id: existingDislike.id },
          });
        }

        await prisma.forumLike.create({
          data: {
            userId,
            topicId,
          },
        });

        // Create notification for topic author (if not liking own topic)
        const topic = await prisma.forumTopic.findUnique({
          where: { id: topicId },
          select: { authorId: true },
        });

        if (topic && topic.authorId !== userId) {
          await prisma.notification.create({
            data: {
              userId: topic.authorId,
              actorId: userId,
              type: 'topic_like',
              topicId: topicId,
            },
          });
        }

        return NextResponse.json({ success: true, liked: true });
      }
    }

    // Handle reply likes
    if (replyId) {
      const existingLike = await prisma.forumReplyLike.findUnique({
        where: {
          userId_replyId: {
            userId,
            replyId,
          },
        },
      });

      if (existingLike) {
        // Unlike
        await prisma.forumReplyLike.delete({
          where: { id: existingLike.id },
        });
        return NextResponse.json({ success: true, liked: false });
      } else {
        // Like (and remove dislike if exists)
        const existingDislike = await prisma.forumReplyDislike.findUnique({
          where: {
            userId_replyId: {
              userId,
              replyId,
            },
          },
        });

        if (existingDislike) {
          await prisma.forumReplyDislike.delete({
            where: { id: existingDislike.id },
          });
        }

        await prisma.forumReplyLike.create({
          data: {
            userId,
            replyId,
          },
        });

        // Create notification for reply author (if not liking own reply)
        const reply = await prisma.forumReply.findUnique({
          where: { id: replyId },
          select: { authorId: true, topicId: true },
        });

        if (reply && reply.authorId !== userId) {
          await prisma.notification.create({
            data: {
              userId: reply.authorId,
              actorId: userId,
              type: 'reply_like',
              replyId: replyId,
              topicId: reply.topicId,
            },
          });
        }

        return NextResponse.json({ success: true, liked: true });
      }
    }
  } catch (error) {
    console.error('Error toggling like:', error);
    return NextResponse.json(
      { error: 'Failed to toggle like' },
      { status: 500 }
    );
  }
}
