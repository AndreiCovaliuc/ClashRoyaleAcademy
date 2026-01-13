const fs = require('fs');
const path = require('path');

// Read all emote files
const emotesDir = path.join(__dirname, '..', 'public', 'emotes');
const files = fs.readdirSync(emotesDir).filter(f => f.endsWith('.png'));

// Function to extract category from filename
function getCategory(filename) {
  const name = filename.toLowerCase().replace(/^emote_|emotes_/, '').replace('.png', '');

  // Extract the main subject (first part before underscore or 'evo')
  const parts = name.split('_');
  let category = parts[0];

  // Handle special cases
  if (category.includes('king')) return 'King';
  if (category.includes('princess')) return 'Princess';
  if (category.includes('hog')) return 'Hog Rider';
  if (category.includes('pekka')) return 'P.E.K.K.A';
  if (category.includes('wizard')) return 'Wizard';
  if (category.includes('knight')) return 'Knight';
  if (category.includes('giant')) return 'Giant';
  if (category.includes('goblin')) return 'Goblin';
  if (category.includes('skeleton')) return 'Skeleton';
  if (category.includes('barbarian')) return 'Barbarian';
  if (category.includes('archer')) return 'Archer';
  if (category.includes('dragon')) return 'Dragon';

  // Capitalize first letter
  return category.charAt(0).toUpperCase() + category.slice(1);
}

// Function to create display name
function getDisplayName(filename) {
  const name = filename.replace(/^emote_|emotes_|Emote_|Emotes_/, '').replace('.png', '');
  // Convert underscores to spaces and capitalize words
  return name.split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

// Generate emote data
const emotes = files.map((filename, index) => {
  const id = filename.replace('.png', '');
  return {
    id,
    filename,
    displayName: getDisplayName(filename),
    category: getCategory(filename),
    path: `/emotes/${filename}`
  };
});

// Group by category
const categories = {};
emotes.forEach(emote => {
  if (!categories[emote.category]) {
    categories[emote.category] = [];
  }
  categories[emote.category].push(emote);
});

// Sort categories alphabetically
const sortedCategories = Object.keys(categories).sort();

// Generate TypeScript file
const output = `// Auto-generated emote data
export interface Emote {
  id: string;
  filename: string;
  displayName: string;
  category: string;
  path: string;
}

export const emotes: Emote[] = ${JSON.stringify(emotes, null, 2)};

export const emoteCategories = ${JSON.stringify(sortedCategories, null, 2)};

export const emotesByCategory: Record<string, Emote[]> = ${JSON.stringify(categories, null, 2)};

// Popular emotes for quick access
export const popularEmotes = [
  emotes.find(e => e.filename.includes('king') && e.filename.includes('laugh')),
  emotes.find(e => e.filename.includes('king') && e.filename.includes('cry')),
  emotes.find(e => e.filename.includes('king') && e.filename.includes('angry')),
  emotes.find(e => e.filename.includes('king') && e.filename.includes('thumbs')),
  emotes.find(e => e.filename.includes('princess') && e.filename.includes('yawn')),
  emotes.find(e => e.filename.includes('goblin') && e.filename.includes('laugh')),
  emotes.find(e => e.filename.includes('hog') && e.filename.includes('scream')),
  emotes.find(e => e.filename.includes('wizard') && e.filename.includes('fire')),
].filter(Boolean);
`;

// Write to data file
const outputPath = path.join(__dirname, '..', 'data', 'emotes.ts');
fs.writeFileSync(outputPath, output);

console.log(`Generated emote data: ${emotes.length} emotes in ${sortedCategories.length} categories`);
console.log(`Output written to: ${outputPath}`);
