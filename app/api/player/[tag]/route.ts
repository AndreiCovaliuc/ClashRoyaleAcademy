import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

interface PlayerData {
  tag: string;
  name: string;
  trophies: number;
  bestTrophies: number;
  expLevel: number;
  wins: number;
  losses: number;
  arena: {
    name: string;
  };
  clan?: {
    name: string;
  };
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

    // Remove # if present and encode
    if (playerTag.startsWith('#')) {
      playerTag = playerTag.substring(1);
    }

    const apiKey = process.env.CLASH_ROYALE_API_KEY;
    const apiUrl = process.env.CLASH_ROYALE_API_URL || 'https://api.clashroyale.com/v1';

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key not configured' },
        { status: 500 }
      );
    }

    // Fetch player data from Clash Royale API
    const encodedTag = encodeURIComponent(`#${playerTag}`);
    const response = await fetch(`${apiUrl}/players/${encodedTag}`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json(
          { error: 'Player not found. Please check the tag and try again.' },
          { status: 404 }
        );
      }
      throw new Error(`API responded with status: ${response.status}`);
    }

    const playerData: PlayerData = await response.json();

    // Save or update player profile in database
    const playerProfile = await prisma.playerProfile.upsert({
      where: { playerTag: playerData.tag },
      update: {
        playerName: playerData.name,
        trophies: playerData.trophies,
        bestTrophies: playerData.bestTrophies,
        expLevel: playerData.expLevel,
        wins: playerData.wins,
        losses: playerData.losses,
        arenaName: playerData.arena.name,
        clanName: playerData.clan?.name,
        lastUpdated: new Date()
      },
      create: {
        userId: user.id,
        playerTag: playerData.tag,
        playerName: playerData.name,
        trophies: playerData.trophies,
        bestTrophies: playerData.bestTrophies,
        expLevel: playerData.expLevel,
        wins: playerData.wins,
        losses: playerData.losses,
        arenaName: playerData.arena.name,
        clanName: playerData.clan?.name
      }
    });

    return NextResponse.json({
      player: playerData,
      profileId: playerProfile.id
    });

  } catch (error) {
    console.error('Error fetching player data:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch player data',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
