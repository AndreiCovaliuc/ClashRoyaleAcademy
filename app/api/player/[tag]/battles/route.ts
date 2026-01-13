import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

interface BattleCard {
  name: string;
  id: number;
  level: number;
  maxLevel: number;
}

interface BattlePlayer {
  tag: string;
  name: string;
  crowns: number;
  cards: BattleCard[];
}

interface Battle {
  battleTime: string;
  type: string;
  gameMode?: {
    name: string;
  };
  deckSelection?: string;
  team: BattlePlayer[];
  opponent: BattlePlayer[];
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tag: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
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

    // Get player profile from database
    const playerProfile = await prisma.playerProfile.findUnique({
      where: { playerTag: fullTag }
    });

    if (!playerProfile) {
      return NextResponse.json(
        { error: 'Player profile not found. Please fetch player data first.' },
        { status: 404 }
      );
    }

    const apiKey = process.env.CLASH_ROYALE_API_KEY;
    const apiUrl = process.env.CLASH_ROYALE_API_URL || 'https://api.clashroyale.com/v1';

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key not configured' },
        { status: 500 }
      );
    }

    // Fetch battle log from Clash Royale API
    const encodedTag = encodeURIComponent(fullTag);
    const response = await fetch(`${apiUrl}/players/${encodedTag}/battlelog`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`API responded with status: ${response.status}`);
    }

    const battles: Battle[] = await response.json();

    // Get existing battle times to avoid duplicates
    const existingBattles = await prisma.battle.findMany({
      where: { playerProfileId: playerProfile.id },
      select: { battleTime: true }
    });

    const existingBattleTimes = new Set(existingBattles.map(b => b.battleTime));

    // Filter and process new battles
    const newBattles = battles.filter(battle => {
      // Only process battles with valid team and opponent data
      if (!battle.team?.[0] || !battle.opponent?.[0]) return false;

      // Skip if already exists
      if (existingBattleTimes.has(battle.battleTime)) return false;

      return true;
    });

    // Save new battles to database
    const savedBattles = await Promise.all(
      newBattles.map(async (battle) => {
        const player = battle.team[0];
        const opponent = battle.opponent[0];

        const teamCrowns = player.crowns;
        const opponentCrowns = opponent.crowns;

        let result: string;
        if (teamCrowns > opponentCrowns) {
          result = 'win';
        } else if (teamCrowns < opponentCrowns) {
          result = 'loss';
        } else {
          result = 'draw';
        }

        const teamCards = player.cards?.map(c => c.name) || [];
        const opponentCards = opponent.cards?.map(c => c.name) || [];

        return prisma.battle.create({
          data: {
            playerProfileId: playerProfile.id,
            battleTime: battle.battleTime,
            battleType: battle.type,
            gameMode: battle.gameMode?.name,
            deckType: battle.deckSelection,
            teamCrowns,
            opponentCrowns,
            teamCards,
            opponentCards,
            result,
            rawData: battle as any
          }
        });
      })
    );

    // Get total battle count
    const totalBattles = await prisma.battle.count({
      where: { playerProfileId: playerProfile.id }
    });

    return NextResponse.json({
      newBattles: savedBattles.length,
      totalBattles,
      message: savedBattles.length > 0
        ? `Saved ${savedBattles.length} new battles`
        : 'No new battles to save'
    });

  } catch (error) {
    console.error('Error fetching battle log:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch battle log',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
