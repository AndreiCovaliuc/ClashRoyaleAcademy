interface Battle {
  result: string;
  teamCards: string[];
  opponentCards: string[];
  teamCrowns: number;
  opponentCrowns: number;
}

interface CardStats {
  wins: number;
  losses: number;
  draws: number;
  total: number;
  winRate: number;
}

interface ArchetypeStats {
  count: number;
  wins: number;
  losses: number;
  total: number;
  winRate: number;
}

interface OverallStats {
  wins: number;
  losses: number;
  draws: number;
  total: number;
  winRate: number;
}

export function calculateOverallStats(battles: Battle[]): OverallStats {
  const stats = {
    wins: 0,
    losses: 0,
    draws: 0,
    total: 0,
    winRate: 0
  };

  battles.forEach(battle => {
    if (battle.result === 'win') stats.wins++;
    else if (battle.result === 'loss') stats.losses++;
    else if (battle.result === 'draw') stats.draws++;
  });

  stats.total = stats.wins + stats.losses + stats.draws;
  stats.winRate = stats.wins + stats.losses > 0
    ? (stats.wins / (stats.wins + stats.losses)) * 100
    : 0;

  return stats;
}

export function calculateCardStats(battles: Battle[]): Map<string, CardStats> {
  const cardStats = new Map<string, CardStats>();

  battles.forEach(battle => {
    const cards = Array.isArray(battle.teamCards) ? battle.teamCards : [];

    cards.forEach(cardName => {
      if (!cardStats.has(cardName)) {
        cardStats.set(cardName, {
          wins: 0,
          losses: 0,
          draws: 0,
          total: 0,
          winRate: 0
        });
      }

      const stats = cardStats.get(cardName)!;

      if (battle.result === 'win') stats.wins++;
      else if (battle.result === 'loss') stats.losses++;
      else if (battle.result === 'draw') stats.draws++;

      stats.total++;
      stats.winRate = stats.wins + stats.losses > 0
        ? (stats.wins / (stats.wins + stats.losses)) * 100
        : 0;
    });
  });

  return cardStats;
}

export function calculateOpponentCardStats(battles: Battle[]): Map<string, CardStats> {
  const cardStats = new Map<string, CardStats>();

  battles.forEach(battle => {
    // Skip draws for clearer analysis
    if (battle.result === 'draw') return;

    const cards = Array.isArray(battle.opponentCards) ? battle.opponentCards : [];

    cards.forEach(cardName => {
      if (!cardStats.has(cardName)) {
        cardStats.set(cardName, {
          wins: 0,
          losses: 0,
          draws: 0,
          total: 0,
          winRate: 0
        });
      }

      const stats = cardStats.get(cardName)!;

      // Win means you won against this card
      if (battle.result === 'win') stats.wins++;
      else if (battle.result === 'loss') stats.losses++;

      stats.total++;
      stats.winRate = stats.total > 0
        ? (stats.wins / stats.total) * 100
        : 0;
    });
  });

  return cardStats;
}

// Common card markers for deck archetypes
const ARCHETYPES = {
  'Hog Cycle': ['Hog Rider', 'Ice Spirit', 'Skeletons'],
  'Log Bait': ['Princess', 'Goblin Barrel', 'Rocket'],
  'Golem Beatdown': ['Golem', 'Night Witch', 'Baby Dragon'],
  'X-Bow': ['X-Bow', 'Tesla', 'Archers'],
  'Mortar': ['Mortar', 'Knight', 'Archers'],
  'Balloon': ['Balloon', 'Lumberjack'],
  'Giant': ['Giant', 'Mini P.E.K.K.A'],
  'Royal Giant': ['Royal Giant'],
  'P.E.K.K.A Bridge Spam': ['P.E.K.K.A', 'Battle Ram', 'Bandit'],
  'Graveyard': ['Graveyard', 'Freeze'],
  'Miner Control': ['Miner', 'Poison', 'Valkyrie'],
  'Lava Hound': ['Lava Hound', 'Balloon'],
  'Mega Knight': ['Mega Knight'],
  'E-Giant': ['Electro Giant'],
  'Sparky': ['Sparky'],
  'Three Musketeers': ['Three Musketeers'],
  'Wall Breakers': ['Wall Breakers', 'Miner'],
  'Drill': ['Goblin Drill'],
};

export function analyzeMetaDecks(battles: Battle[]): Map<string, ArchetypeStats> {
  const archetypeStats = new Map<string, ArchetypeStats>();

  battles.forEach(battle => {
    // Skip draws
    if (battle.result === 'draw') return;

    const opponentCards = Array.isArray(battle.opponentCards)
      ? new Set(battle.opponentCards)
      : new Set<string>();

    let matched = false;

    // Check each archetype
    for (const [archetype, markers] of Object.entries(ARCHETYPES)) {
      // Count how many marker cards are present
      const matchCount = markers.filter(marker => opponentCards.has(marker)).length;

      // If at least 2 markers present (or all markers if less than 2 total), consider it a match
      if (matchCount >= Math.min(2, markers.length)) {
        if (!archetypeStats.has(archetype)) {
          archetypeStats.set(archetype, {
            count: 0,
            wins: 0,
            losses: 0,
            total: 0,
            winRate: 0
          });
        }

        const stats = archetypeStats.get(archetype)!;
        stats.count++;

        if (battle.result === 'win') stats.wins++;
        else if (battle.result === 'loss') stats.losses++;

        stats.total++;
        stats.winRate = stats.total > 0
          ? (stats.wins / stats.total) * 100
          : 0;

        matched = true;
        break; // Only count first matching archetype
      }
    }

    // Track "Other" for unmatched decks
    if (!matched) {
      if (!archetypeStats.has('Other')) {
        archetypeStats.set('Other', {
          count: 0,
          wins: 0,
          losses: 0,
          total: 0,
          winRate: 0
        });
      }

      const stats = archetypeStats.get('Other')!;
      stats.count++;
      if (battle.result === 'win') stats.wins++;
      else if (battle.result === 'loss') stats.losses++;
      stats.total++;
      stats.winRate = stats.total > 0
        ? (stats.wins / stats.total) * 100
        : 0;
    }
  });

  return archetypeStats;
}

export function groupCardsByPerformance(cardStats: Map<string, CardStats>) {
  const cards = Array.from(cardStats.entries()).map(([name, stats]) => ({
    name,
    ...stats
  }));

  // Sort by total games played (descending)
  cards.sort((a, b) => b.total - a.total);

  return {
    climbing: cards.filter(c => c.winRate >= 60),
    rising: cards.filter(c => c.winRate >= 55 && c.winRate < 60),
    stable: cards.filter(c => c.winRate >= 50 && c.winRate < 55),
    slipping: cards.filter(c => c.winRate >= 45 && c.winRate < 50),
    struggling: cards.filter(c => c.winRate < 45)
  };
}
