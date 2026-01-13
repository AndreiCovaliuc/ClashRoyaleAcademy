import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get current user data
    const currentUser = await prisma.user.findUnique({
      where: { id: (session.user as any).id },
    });

    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Calculate streak
    let newStreak = 1; // Default for first time or after breaking streak
    if (currentUser.lastActive) {
      const now = new Date();
      const lastActive = new Date(currentUser.lastActive);

      // Set both dates to start of day for accurate day comparison
      const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const lastActiveDate = new Date(lastActive.getFullYear(), lastActive.getMonth(), lastActive.getDate());

      const daysDiff = Math.floor((nowDate.getTime() - lastActiveDate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysDiff === 0) {
        // Same day, keep current streak
        newStreak = currentUser.streak;
      } else if (daysDiff === 1) {
        // Next day, increment streak
        newStreak = currentUser.streak + 1;
      } else {
        // More than 1 day, reset streak to 1
        newStreak = 1;
      }
    } else if (currentUser.streak > 0) {
      // User has a streak but no lastActive date - keep their streak
      newStreak = currentUser.streak;
    }

    // Update user's lastActive and streak
    const updatedUser = await prisma.user.update({
      where: { id: (session.user as any).id },
      data: {
        lastActive: new Date(),
        streak: newStreak,
      },
    });

    return NextResponse.json({
      success: true,
      streak: updatedUser.streak,
      lastActive: updatedUser.lastActive,
    });
  } catch (error) {
    console.error('Error updating daily activity:', error);
    return NextResponse.json(
      { error: 'Failed to update daily activity' },
      { status: 500 }
    );
  }
}
