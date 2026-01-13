export interface ArenaData {
  id: number;
  name: string;
  trophyRange: {
    min: number;
    max: number | null; // null for the highest arena
  };
  icon: string;
  imageUrl: string;
  cardsUnlocked: string[]; // card names from cards.ts
}

export const arenas: ArenaData[] = [
  {
    id: 0,
    name: 'Training Camp',
    trophyRange: { min: 0, max: 399 },
    icon: '🏕️',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena0.png',
    cardsUnlocked: ['knight', 'archers', 'goblins', 'giant', 'pekka', 'minions', 'balloon', 'witch', 'barbarians', 'golem', 'skeletons', 'valkyrie', 'skeleton-army', 'bomber', 'musketeer', 'baby-dragon', 'prince', 'wizard', 'mini-pekka', 'spear-goblins', 'giant-skeleton', 'hog-rider', 'minion-horde', 'ice-wizard', 'royal-giant', 'guards', 'princess', 'dark-prince', 'three-musketeers']
  },
  {
    id: 1,
    name: 'Goblin Stadium',
    trophyRange: { min: 400, max: 799 },
    icon: '🏟️',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena1.png',
    cardsUnlocked: ['arrows', 'tombstone', 'bomb-tower', 'giant-snowball', 'cannon', 'lightning', 'fireball', 'rage']
  },
  {
    id: 2,
    name: 'Bone Pit',
    trophyRange: { min: 800, max: 1199 },
    icon: '🦴',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena2.png',
    cardsUnlocked: ['tesla', 'barbarian-hut', 'elixir-collector', 'rocket', 'goblin-hut', 'zap', 'mirror', 'goblin-barrel']
  },
  {
    id: 3,
    name: 'Barbarian Bowl',
    trophyRange: { min: 1200, max: 1599 },
    icon: '🏺',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena3.png',
    cardsUnlocked: ['battle-ram', 'furnace', 'poison', 'mortar', 'freeze', 'balloon', 'goblin-gang']
  },
  {
    id: 4,
    name: 'P.E.K.K.A\'s Playhouse',
    trophyRange: { min: 1600, max: 1999 },
    icon: '🎪',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena4.png',
    cardsUnlocked: ['inferno-tower', 'inferno-dragon', 'lumberjack', 'ice-spirit', 'mega-minion', 'dart-goblin', 'fireball', 'zap']
  },
  {
    id: 5,
    name: 'Spell Valley',
    trophyRange: { min: 2000, max: 2599 },
    icon: '🔮',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena5.png',
    cardsUnlocked: ['tornado', 'clone', 'graveyard', 'sparky', 'bowler', 'lava-hound', 'miner', 'skeleton-army', 'the-log']
  },
  {
    id: 6,
    name: 'Builder\'s Workshop',
    trophyRange: { min: 2600, max: 3199 },
    icon: '🔨',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena6.png',
    cardsUnlocked: ['elixir-golem', 'battle-healer', 'skeleton-barrel', 'wall-breakers', 'royal-giant', 'electro-giant', 'flying-machine', 'cannon-cart', 'mega-knight', 'electro-wizard']
  },
  {
    id: 7,
    name: 'Royal Arena',
    trophyRange: { min: 3200, max: 3799 },
    icon: '👑',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena7.png',
    cardsUnlocked: ['royal-recruits', 'royal-hogs', 'royal-ghost', 'royal-delivery', 'goblin-drill', 'electro-spirit', 'mother-witch']
  },
  {
    id: 8,
    name: 'Frozen Peak',
    trophyRange: { min: 3800, max: 4399 },
    icon: '🏔️',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena8.png',
    cardsUnlocked: ['ice-golem', 'mega-minion', 'bowler', 'executioner', 'electro-wizard', 'tornado', 'clone', 'graveyard']
  },
  {
    id: 9,
    name: 'Jungle Arena',
    trophyRange: { min: 4400, max: 4999 },
    icon: '🌴',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena9.png',
    cardsUnlocked: ['goblin-gang', 'dart-goblin', 'skeleton-barrel', 'flying-machine', 'hunter', 'heal-spirit', 'wall-breakers']
  },
  {
    id: 10,
    name: 'Hog Mountain',
    trophyRange: { min: 5000, max: 5599 },
    icon: '⛰️',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena10.png',
    cardsUnlocked: ['hog-rider', 'cannon-cart', 'fire-spirit', 'bats', 'zappies', 'rascals', 'ram-rider']
  },
  {
    id: 11,
    name: 'Electro Valley',
    trophyRange: { min: 5600, max: 6299 },
    icon: '⚡',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena11.png',
    cardsUnlocked: ['electro-wizard', 'electro-dragon', 'electro-spirit', 'zappies', 'tesla', 'zap', 'lightning']
  },
  {
    id: 12,
    name: 'Spooky Town',
    trophyRange: { min: 6300, max: 6999 },
    icon: '🎃',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena12.png',
    cardsUnlocked: ['witch', 'wizard', 'giant-skeleton', 'skeleton-army', 'graveyard', 'night-witch', 'skeleton-barrel', 'wall-breakers']
  },
  {
    id: 13,
    name: 'Rascal\'s Hideout',
    trophyRange: { min: 7000, max: 7599 },
    icon: '🏚️',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena13.png',
    cardsUnlocked: ['rascals', 'bandit', 'royal-ghost', 'goblin-gang', 'dart-goblin', 'magic-archer']
  },
  {
    id: 14,
    name: 'Serenity Peak',
    trophyRange: { min: 7600, max: 8299 },
    icon: '🗻',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena14.png',
    cardsUnlocked: ['fisherman', 'earthquake', 'firecracker', 'phoenix', 'monk']
  },
  {
    id: 15,
    name: 'Champion\'s Arena',
    trophyRange: { min: 8300, max: null },
    icon: '🏆',
    imageUrl: 'https://cdn.jsdelivr.net/gh/RoyaleAPI/cr-api-assets/arenas/arena15.png',
    cardsUnlocked: ['golden-knight', 'archer-queen', 'skeleton-king', 'mighty-miner', 'little-prince', 'royal-champion']
  }
];

export const getArenaByTrophies = (trophies: number): ArenaData => {
  for (let i = arenas.length - 1; i >= 0; i--) {
    const arena = arenas[i];
    if (trophies >= arena.trophyRange.min) {
      if (arena.trophyRange.max === null || trophies <= arena.trophyRange.max) {
        return arena;
      }
    }
  }
  return arenas[0]; // Default to Training Camp
};

export const formatTrophyRange = (arena: ArenaData): string => {
  if (arena.trophyRange.max === null) {
    return `${arena.trophyRange.min.toLocaleString()}+`;
  }
  return `${arena.trophyRange.min.toLocaleString()} - ${arena.trophyRange.max.toLocaleString()}`;
};
