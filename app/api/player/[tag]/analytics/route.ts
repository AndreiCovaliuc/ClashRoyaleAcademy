import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  calculateOverallStats,
  calculateCardStats,
  calculateOpponentCardStats,
  analyzeMetaDecks,
  groupCardsByPerformance
} from '@/lib/analyticsUtils';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tag: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Await params in Next.js 15
    const { tag } = await params;
    let playerTag = tag;

    // Remove # if present
    if (playerTag.startsWith('#')) {
      playerTag = playerTag.substring(1);
    }

    // Ensure tag starts with #
    const fullTag = `#${playerTag}`;

    // Get player profile with battles
    const playerProfile = await prisma.playerProfile.findUnique({
      where: { playerTag: fullTag },
      include: {
        battles: {
          orderBy: {
            battleTime: 'desc'
          }
        }
      }
    });

    if (!playerProfile) {
      return NextResponse.json(
        { error: 'Player profile not found' },
        { status: 404 }
      );
    }

    // Transform battles data
    const battles = playerProfile.battles.map(battle => ({
      result: battle.result,
      teamCards: Array.isArray(battle.teamCards) ? battle.teamCards as string[] : [],
      opponentCards: Array.isArray(battle.opponentCards) ? battle.opponentCards as string[] : [],
      teamCrowns: battle.teamCrowns,
      opponentCrowns: battle.opponentCrowns,
      battleTime: battle.battleTime,
      battleType: battle.battleType,
      gameMode: battle.gameMode
    }));

    // Calculate analytics
    const overallStats = calculateOverallStats(battles);
    const cardStats = calculateCardStats(battles);
    const opponentCardStats = calculateOpponentCardStats(battles);
    const metaDecks = analyzeMetaDecks(battles);

    // Group cards by performance
    const groupedCards = groupCardsByPerformance(cardStats);

    // Convert opponent card stats to array and sort
    const opponentCardsArray = Array.from(opponentCardStats.entries())
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => a.winRate - b.winRate); // Lowest win rate first (hardest to beat)

    // Convert meta decks to array and sort by count
    const metaDecksArray = Array.from(metaDecks.entries())
      .map(([archetype, stats]) => ({ archetype, ...stats }))
      .sort((a, b) => b.count - a.count);

    // Determine status
    let status = 'STABLE';
    let statusEmoji = '⚖️';
    let statusMessage = 'You\'re holding your ground. Small improvements could push you higher!';

    if (overallStats.winRate >= 60) {
      status = 'CLIMBING';
      statusEmoji = '🚀';
      statusMessage = 'You\'re performing great! You should be gaining trophies consistently.';
    } else if (overallStats.winRate >= 55) {
      status = 'RISING';
      statusEmoji = '📈';
      statusMessage = 'Solid performance! You\'re likely climbing steadily.';
    } else if (overallStats.winRate >= 50) {
      status = 'STABLE';
      statusEmoji = '⚖️';
      statusMessage = 'You\'re holding your ground. Small improvements could push you higher!';
    } else if (overallStats.winRate >= 45) {
      status = 'SLIPPING';
      statusEmoji = '📉';
      statusMessage = 'You\'re losing slightly more than winning. Review your tough matchups!';
    } else {
      status = 'STRUGGLING';
      statusEmoji = '⚠️';
      statusMessage = 'Time to analyze what\'s not working and adjust your strategy.';
    }

    // Data collection status
    const recommended = 500;
    const progress = Math.min(100, (battles.length / recommended) * 100);

    let collectionStatus = 'small';
    let collectionMessage = 'Small sample size - results may not be reliable yet. Run updates daily to build up more data!';

    if (battles.length >= 300) {
      collectionStatus = 'great';
      collectionMessage = 'Great sample size! Results are becoming more reliable.';
    } else if (battles.length >= 100) {
      collectionStatus = 'good';
      collectionMessage = 'Good progress! Keep collecting for more accurate insights.';
    }

    return NextResponse.json({
      playerProfile: {
        tag: playerProfile.playerTag,
        name: playerProfile.playerName,
        trophies: playerProfile.trophies,
        bestTrophies: playerProfile.bestTrophies,
        expLevel: playerProfile.expLevel,
        wins: playerProfile.wins,
        losses: playerProfile.losses,
        arenaName: playerProfile.arenaName,
        clanName: playerProfile.clanName,
        lastUpdated: playerProfile.lastUpdated
      },
      dataCollection: {
        totalBattles: battles.length,
        recommended,
        progress,
        status: collectionStatus,
        message: collectionMessage
      },
      overallStats: {
        ...overallStats,
        status,
        statusEmoji,
        statusMessage
      },
      cardStats: {
        climbing: groupedCards.climbing,
        rising: groupedCards.rising,
        stable: groupedCards.stable,
        slipping: groupedCards.slipping,
        struggling: groupedCards.struggling
      },
      opponentAnalysis: {
        hardest: opponentCardsArray.slice(0, 8),
        easiest: opponentCardsArray.slice(-5)
      },
      metaDecks: metaDecksArray.slice(0, 10)
    });

  } catch (error) {
    console.error('Error calculating analytics:', error);
    return NextResponse.json(
      {
        error: 'Failed to calculate analytics',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
