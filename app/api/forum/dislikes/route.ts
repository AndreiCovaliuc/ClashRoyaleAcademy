import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// POST /api/forum/dislikes - Toggle dislike on a topic or reply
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

    // Handle topic dislikes
    if (topicId) {
      const existingDislike = await prisma.forumDislike.findUnique({
        where: {
          userId_topicId: {
            userId,
            topicId,
          },
        },
      });

      if (existingDislike) {
        // Remove dislike
        await prisma.forumDislike.delete({
          where: { id: existingDislike.id },
        });
        return NextResponse.json({ success: true, disliked: false });
      } else {
        // Add dislike (and remove like if exists)
        const existingLike = await prisma.forumLike.findUnique({
          where: {
            userId_topicId: {
              userId,
              topicId,
            },
          },
        });

        if (existingLike) {
          await prisma.forumLike.delete({
            where: { id: existingLike.id },
          });
        }

        await prisma.forumDislike.create({
          data: {
            userId,
            topicId,
          },
        });
        return NextResponse.json({ success: true, disliked: true });
      }
    }

    // Handle reply dislikes
    if (replyId) {
      const existingDislike = await prisma.forumReplyDislike.findUnique({
        where: {
          userId_replyId: {
            userId,
            replyId,
          },
        },
      });

      if (existingDislike) {
        // Remove dislike
        await prisma.forumReplyDislike.delete({
          where: { id: existingDislike.id },
        });
        return NextResponse.json({ success: true, disliked: false });
      } else {
        // Add dislike (and remove like if exists)
        const existingLike = await prisma.forumReplyLike.findUnique({
          where: {
            userId_replyId: {
              userId,
              replyId,
            },
          },
        });

        if (existingLike) {
          await prisma.forumReplyLike.delete({
            where: { id: existingLike.id },
          });
        }

        await prisma.forumReplyDislike.create({
          data: {
            userId,
            replyId,
          },
        });
        return NextResponse.json({ success: true, disliked: true });
      }
    }
  } catch (error) {
    console.error('Error toggling dislike:', error);
    return NextResponse.json(
      { error: 'Failed to toggle dislike' },
      { status: 500 }
    );
  }
}
