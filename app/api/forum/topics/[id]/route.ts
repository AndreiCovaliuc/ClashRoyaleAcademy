import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/forum/topics/[id] - Get a specific topic with replies
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { id: topicId } = await params;

    // Track unique view
    const userId = (session?.user as any)?.id;

    // Only count as view if user hasn't viewed this topic before
    if (userId) {
      // For logged-in users
      const existingView = await prisma.forumView.findUnique({
        where: {
          userId_topicId: {
            userId,
            topicId,
          },
        },
      });

      if (!existingView) {
        await prisma.forumView.create({
          data: {
            userId,
            topicId,
          },
        });
        await prisma.forumTopic.update({
          where: { id: topicId },
          data: { views: { increment: 1 } },
        });
      }
    }

    const topic = await prisma.forumTopic.findUnique({
      where: { id: topicId },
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
        replies: {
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
            likes: {
              select: {
                userId: true,
              },
            },
            dislikes: {
              select: {
                userId: true,
              },
            },
            replies: {
              include: {
                author: {
                  select: {
                    id: true,
                    name: true,
                    image: true,
                    level: true,
                  },
                },
                likes: {
                  select: {
                    userId: true,
                  },
                },
                dislikes: {
                  select: {
                    userId: true,
                  },
                },
              },
              orderBy: {
                createdAt: 'asc',
              },
            },
          },
          where: {
            parentId: null, // Only get top-level replies
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
        likes: {
          select: {
            userId: true,
          },
        },
        dislikes: {
          select: {
            userId: true,
          },
        },
      },
    });

    if (!topic) {
      return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
    }

    return NextResponse.json({ topic });
  } catch (error) {
    console.error('Error fetching topic:', error);
    return NextResponse.json(
      { error: 'Failed to fetch topic' },
      { status: 500 }
    );
  }
}

// PATCH /api/forum/topics/[id] - Update a topic
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: topicId } = await params;
    const { title, content, tags, deck } = await req.json();

    // Check if user is the author
    const existingTopic = await prisma.forumTopic.findUnique({
      where: { id: topicId },
    });

    if (!existingTopic) {
      return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
    }

    if (existingTopic.authorId !== (session.user as any).id) {
      return NextResponse.json(
        { error: 'You can only edit your own topics' },
        { status: 403 }
      );
    }

    const updatedTopic = await prisma.forumTopic.update({
      where: { id: topicId },
      data: {
        title: title || existingTopic.title,
        content: content || existingTopic.content,
        tags: tags || existingTopic.tags,
        deck: deck !== undefined ? deck : existingTopic.deck,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            level: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, topic: updatedTopic });
  } catch (error) {
    console.error('Error updating topic:', error);
    return NextResponse.json(
      { error: 'Failed to update topic' },
      { status: 500 }
    );
  }
}

// DELETE /api/forum/topics/[id] - Delete a topic
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: topicId } = await params;

    // Check if user is the author
    const existingTopic = await prisma.forumTopic.findUnique({
      where: { id: topicId },
    });

    if (!existingTopic) {
      return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
    }

    if (existingTopic.authorId !== (session.user as any).id) {
      return NextResponse.json(
        { error: 'You can only delete your own topics' },
        { status: 403 }
      );
    }

    // Delete the topic (cascade will delete replies and likes)
    await prisma.forumTopic.delete({
      where: { id: topicId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting topic:', error);
    return NextResponse.json(
      { error: 'Failed to delete topic' },
      { status: 500 }
    );
  }
}
