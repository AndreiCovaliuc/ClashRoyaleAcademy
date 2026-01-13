import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/forum/replies/[id]/reactions - Get all reactions for a reply
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: replyId } = await params;

    const reactions = await prisma.forumReplyReaction.findMany({
      where: { replyId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Group reactions by emote
    const groupedReactions: Record<string, any> = {};
    reactions.forEach((reaction) => {
      if (!groupedReactions[reaction.emoteId]) {
        groupedReactions[reaction.emoteId] = {
          emoteId: reaction.emoteId,
          count: 0,
          users: [],
        };
      }
      groupedReactions[reaction.emoteId].count++;
      groupedReactions[reaction.emoteId].users.push({
        id: reaction.user.id,
        name: reaction.user.name,
        image: reaction.user.image,
      });
    });

    return NextResponse.json({
      reactions: Object.values(groupedReactions),
    });
  } catch (error) {
    console.error('Error fetching reactions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reactions' },
      { status: 500 }
    );
  }
}

// POST /api/forum/replies/[id]/reactions - Add a reaction
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: replyId } = await params;
    const { emoteId } = await req.json();

    if (!emoteId) {
      return NextResponse.json(
        { error: 'Emote ID is required' },
        { status: 400 }
      );
    }

    // Check if reply exists
    const reply = await prisma.forumReply.findUnique({
      where: { id: replyId },
    });

    if (!reply) {
      return NextResponse.json({ error: 'Reply not found' }, { status: 404 });
    }

    // Check if user already reacted with this emote
    const existingReaction = await prisma.forumReplyReaction.findUnique({
      where: {
        userId_replyId_emoteId: {
          userId: (session.user as any).id,
          replyId,
          emoteId,
        },
      },
    });

    if (existingReaction) {
      return NextResponse.json(
        { error: 'You already reacted with this emote' },
        { status: 400 }
      );
    }

    // Create reaction
    const reaction = await prisma.forumReplyReaction.create({
      data: {
        userId: (session.user as any).id,
        replyId,
        emoteId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    // Create notification for reply author (if not reacting to own reply)
    const userId = (session.user as any).id;
    if (reply.authorId !== userId) {
      await prisma.notification.create({
        data: {
          userId: reply.authorId,
          actorId: userId,
          type: 'reaction',
          replyId: replyId,
          topicId: reply.topicId,
        },
      });
    }

    return NextResponse.json({ success: true, reaction });
  } catch (error) {
    console.error('Error adding reaction:', error);
    return NextResponse.json(
      { error: 'Failed to add reaction' },
      { status: 500 }
    );
  }
}

// DELETE /api/forum/replies/[id]/reactions - Remove a reaction
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: replyId } = await params;
    const { searchParams } = new URL(req.url);
    const emoteId = searchParams.get('emoteId');

    if (!emoteId) {
      return NextResponse.json(
        { error: 'Emote ID is required' },
        { status: 400 }
      );
    }

    // Delete reaction
    const deleted = await prisma.forumReplyReaction.deleteMany({
      where: {
        userId: (session.user as any).id,
        replyId,
        emoteId,
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json(
        { error: 'Reaction not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing reaction:', error);
    return NextResponse.json(
      { error: 'Failed to remove reaction' },
      { status: 500 }
    );
  }
}
