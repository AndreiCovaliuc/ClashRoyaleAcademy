// Test script to explore RoyaleAPI card data
async function testRoyaleAPI() {
  console.log('🔍 Testing RoyaleAPI for detailed card data...\n');
  console.log('='.repeat(80) + '\n');

  try {
    // RoyaleAPI provides card data without auth
    const baseUrl = 'https://royaleapi.github.io/cr-api-data/json';

    console.log('📥 Fetching cards_stats.json...\n');
    const response = await fetch(`${baseUrl}/cards_stats.json`);

    if (!response.ok) {
      throw new Error(`API responded with status: ${response.status}`);
    }

    const data = await response.json();

    // Check if it's an array or object
    const cards = Array.isArray(data) ? data : Object.values(data);

    console.log('📊 RoyaleAPI Response:');
    console.log('Type:', Array.isArray(data) ? 'Array' : 'Object');
    console.log('Total cards:', cards.length);
    console.log('\n' + '='.repeat(80) + '\n');

    // Show first card in detail
    console.log('🃏 Sample Card (first one):\n');
    const firstCard = cards[0];
    console.log('Available fields:', Object.keys(firstCard));
    console.log('\nFull data:', JSON.stringify(firstCard, null, 2));
    console.log('\n' + '-'.repeat(80) + '\n');

    // Try to find specific cards
    console.log('🃏 Searching for Knight...\n');
    const knight = cards.find(c => c.name === 'Knight' || c.key === 'knight');
    if (knight) {
      console.log('Found Knight!');
      console.log('Full data:', JSON.stringify(knight, null, 2));
      console.log('\n' + '-'.repeat(80) + '\n');
    }

    // List all available fields across all cards
    const allFields = new Set();
    cards.forEach(card => {
      Object.keys(card).forEach(key => allFields.add(key));
    });

    console.log('\n📋 All Available Fields from RoyaleAPI:');
    console.log(Array.from(allFields).sort().join('\n  - '));

    // Compare with official API
    console.log('\n\n📊 COMPARISON:\n');
    console.log('Official Clash Royale API provides:');
    console.log('  - name, id, maxLevel, maxEvolutionLevel');
    console.log('  - elixirCost, iconUrls, rarity');
    console.log('  ✅ Good for: Basic card info, official images');
    console.log('  ❌ Missing: Stats, descriptions, gameplay details\n');

    console.log('RoyaleAPI (unofficial) provides:');
    console.log('  - All the above PLUS:');
    const extraFields = Array.from(allFields).filter(f =>
      !['name', 'id', 'maxLevel', 'elixir', 'rarity', 'icon'].includes(f)
    );
    console.log('  - ' + extraFields.slice(0, 10).join(', ') + ', etc.');
    console.log('  ✅ Good for: Complete stats, descriptions, gameplay data');
    console.log('  ⚠️  Note: Unofficial, may need updates after game patches\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testRoyaleAPI();
