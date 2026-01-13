import { NextResponse } from 'next/server';

// In-memory cache
let cardsCache: any = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 3600000; // 1 hour in milliseconds

interface ClashRoyaleCard {
  name: string;
  id: number;
  maxLevel: number;
  maxEvolutionLevel?: number;
  elixirCost: number;
  iconUrls: {
    medium: string;
    evolutionMedium?: string;
    heroMedium?: string;
  };
  rarity: string;
}

interface ClashRoyaleApiResponse {
  items: ClashRoyaleCard[];
  supportItems?: ClashRoyaleCard[];
}

// Helper function to convert card name to slug
function nameToSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/\s+/g, '-')
    .replace(/'/g, '');
}

export async function GET() {
  try {
    // Check if cache is still valid
    const now = Date.now();
    if (cardsCache && (now - cacheTimestamp) < CACHE_DURATION) {
      return NextResponse.json({
        cards: cardsCache,
        cached: true,
        cacheAge: Math.floor((now - cacheTimestamp) / 1000)
      });
    }

    const apiKey = process.env.CLASH_ROYALE_API_KEY;
    const apiUrl = process.env.CLASH_ROYALE_API_URL || 'https://api.clashroyale.com/v1';

    if (!apiKey || apiKey === 'your_api_key_here') {
      // Fallback to RoyaleAPI assets if no API key
      return NextResponse.json({
        error: 'No API key configured. Using fallback data.',
        fallback: true,
        cards: []
      }, { status: 200 });
    }

    // Fetch cards from Clash Royale API
    const response = await fetch(`${apiUrl}/cards`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      },
      next: { revalidate: 3600 } // Revalidate every hour
    });

    if (!response.ok) {
      throw new Error(`API responded with status: ${response.status}`);
    }

    const data: ClashRoyaleApiResponse = await response.json();

    // Transform API data to our format
    const transformedCards: any[] = [];

    data.items.forEach((card) => {
      // Add base card
      transformedCards.push({
        name: nameToSlug(card.name),
        displayName: card.name,
        id: card.id,
        elixirCost: card.elixirCost,
        rarity: card.rarity,
        iconUrl: card.iconUrls.medium,
        evolutionUrl: card.iconUrls.evolutionMedium,
        heroUrl: card.iconUrls.heroMedium,
        maxLevel: card.maxLevel,
        maxEvolutionLevel: card.maxEvolutionLevel
      });

      const cardSlug = nameToSlug(card.name);

      // Add evolution card if it exists and has valid URL
      if (card.iconUrls.evolutionMedium && card.iconUrls.evolutionMedium.trim() !== '') {
        transformedCards.push({
          name: `${cardSlug}-evolution`,
          displayName: `${card.name} Evolution`,
          id: card.id,
          elixirCost: card.elixirCost,
          rarity: card.rarity,
          iconUrl: card.iconUrls.evolutionMedium,
          maxLevel: card.maxLevel,
          maxEvolutionLevel: card.maxEvolutionLevel,
          isEvolution: true
        });
      }

      // Add hero card if it exists and has valid URL
      if (card.iconUrls.heroMedium && card.iconUrls.heroMedium.trim() !== '') {
        transformedCards.push({
          name: `${cardSlug}-hero`,
          displayName: `Hero ${card.name}`,
          id: card.id,
          elixirCost: card.elixirCost,
          rarity: card.rarity,
          iconUrl: card.iconUrls.heroMedium,
          maxLevel: card.maxLevel,
          isHero: true
        });
      }
    });

    // Update cache
    cardsCache = transformedCards;
    cacheTimestamp = now;

    return NextResponse.json({
      cards: transformedCards,
      cached: false,
      total: transformedCards.length
    });

  } catch (error) {
    console.error('Error fetching cards from Clash Royale API:', error);

    // Return cached data if available, even if expired
    if (cardsCache) {
      return NextResponse.json({
        cards: cardsCache,
        cached: true,
        error: 'Using stale cache due to API error',
        cacheAge: Math.floor((Date.now() - cacheTimestamp) / 1000)
      });
    }

    return NextResponse.json(
      {
        error: 'Failed to fetch cards',
        message: error instanceof Error ? error.message : 'Unknown error',
        fallback: true
      },
      { status: 500 }
    );
  }
}
