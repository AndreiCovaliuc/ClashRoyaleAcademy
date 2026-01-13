import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Get top 10 users by XP
    const topUsers = await prisma.user.findMany({
      take: 10,
      orderBy: {
        xp: 'desc'
      },
      select: {
        id: true,
        name: true,
        xp: true,
        level: true,
      }
    });

    // Format the leaderboard data
    const leaderboard = topUsers.map((user, index) => ({
      rank: index + 1,
      name: user.name || 'Anonymous',
      xp: user.xp,
      level: user.level,
      id: user.id
    }));

    return NextResponse.json({
      leaderboard,
      total: leaderboard.length
    });

  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch leaderboard',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
