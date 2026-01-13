import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/notifications - Fetch user notifications with grouping
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch notifications for the user
    const notifications = await prisma.notification.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50, // Limit to recent 50 notifications
    });

    // Group similar notifications (e.g., multiple likes on same topic/reply)
    const groupedNotifications = groupNotifications(notifications);

    return NextResponse.json({ notifications: groupedNotifications });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

// Helper function to group notifications
function groupNotifications(notifications: any[]) {
  const grouped: any[] = [];
  const processedIds = new Set<string>();

  for (const notification of notifications) {
    if (processedIds.has(notification.id)) continue;

    // Find similar notifications (same type, same topic/reply, within 24 hours)
    const similar = notifications.filter(n =>
      !processedIds.has(n.id) &&
      n.type === notification.type &&
      n.topicId === notification.topicId &&
      n.replyId === notification.replyId &&
      Math.abs(new Date(n.createdAt).getTime() - new Date(notification.createdAt).getTime()) < 24 * 60 * 60 * 1000
    );

    // Mark all similar notifications as processed
    similar.forEach(n => processedIds.add(n.id));

    if (similar.length === 1) {
      // Single notification
      grouped.push({
        id: notification.id,
        type: notification.type,
        actors: [notification.actor],
        topicId: notification.topicId,
        replyId: notification.replyId,
        read: notification.read,
        createdAt: notification.createdAt,
        count: 1,
      });
    } else {
      // Multiple similar notifications - group them
      const actors = similar.map(n => n.actor);
      const allRead = similar.every(n => n.read);
      const ids = similar.map(n => n.id);

      grouped.push({
        id: ids.join(','), // Combined IDs for marking as read
        type: notification.type,
        actors: actors.slice(0, 3), // Show max 3 actors
        topicId: notification.topicId,
        replyId: notification.replyId,
        read: allRead,
        createdAt: notification.createdAt,
        count: similar.length,
      });
    }
  }

  return grouped;
}

// PATCH /api/notifications - Mark notifications as read
export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { notificationIds } = await request.json();

    if (!notificationIds || !Array.isArray(notificationIds)) {
      return NextResponse.json({ error: 'Invalid notification IDs' }, { status: 400 });
    }

    // Parse combined IDs (from grouped notifications)
    const allIds: string[] = [];
    notificationIds.forEach(id => {
      if (typeof id === 'string' && id.includes(',')) {
        allIds.push(...id.split(','));
      } else {
        allIds.push(id);
      }
    });

    // Mark notifications as read
    await prisma.notification.updateMany({
      where: {
        id: { in: allIds },
        userId: session.user.id, // Ensure user owns these notifications
      },
      data: {
        read: true,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error marking notifications as read:', error);
    return NextResponse.json(
      { error: 'Failed to mark notifications as read' },
      { status: 500 }
    );
  }
}
