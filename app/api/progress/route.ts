import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateLevel } from '@/lib/progressUtils';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { lessonId, score, totalQuestions, xpEarned } = await req.json();

    // Update or create user progress
    const progress = await prisma.userProgress.upsert({
      where: {
        userId_lessonId: {
          userId: (session.user as any).id,
          lessonId,
        },
      },
      update: {
        completed: true,
        score,
        attempts: {
          increment: 1,
        },
        completedAt: new Date(),
      },
      create: {
        userId: (session.user as any).id,
        lessonId,
        completed: true,
        score,
        attempts: 1,
        completedAt: new Date(),
      },
    });

    // Get current user data to calculate streak
    const currentUser = await prisma.user.findUnique({
      where: { id: (session.user as any).id },
    });

    // Calculate streak
    let newStreak = 1; // Default for first time or after breaking streak
    if (currentUser && currentUser.lastActive) {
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
    } else if (currentUser && currentUser.streak > 0) {
      // User has a streak but no lastActive date - keep their streak
      newStreak = currentUser.streak;
    }

    // Update user XP, level, and streak
    const user = await prisma.user.update({
      where: { id: (session.user as any).id },
      data: {
        xp: {
          increment: xpEarned,
        },
        lastActive: new Date(),
        streak: newStreak,
      },
    });

    // Calculate new level
    const newLevel = calculateLevel(user.xp);

    if (newLevel > user.level) {
      await prisma.user.update({
        where: { id: user.id },
        data: { level: newLevel },
      });
    }

    return NextResponse.json({
      success: true,
      progress,
      user: {
        ...user,
        level: newLevel,
      },
    });
  } catch (error) {
    console.error('Error updating progress:', error);
    return NextResponse.json(
      { error: 'Failed to update progress' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const progress = await prisma.userProgress.findMany({
      where: {
        userId: (session.user as any).id,
      },
    });

    return NextResponse.json({ progress });
  } catch (error) {
    console.error('Error fetching progress:', error);
    return NextResponse.json(
      { error: 'Failed to fetch progress' },
      { status: 500 }
    );
  }
}
