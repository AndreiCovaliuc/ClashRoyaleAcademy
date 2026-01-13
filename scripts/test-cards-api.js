// Test script to explore Clash Royale API card data
require('dotenv').config({ path: '.env.local' });

async function testCardsAPI() {
  const apiKey = process.env.CLASH_ROYALE_API_KEY;
  const apiUrl = process.env.CLASH_ROYALE_API_URL || 'https://api.clashroyale.com/v1';

  console.log('🔍 Testing Clash Royale Cards API...\n');
  console.log('API URL:', apiUrl);
  console.log('API Key:', apiKey ? 'Configured ✅' : 'Missing ❌');
  console.log('\n' + '='.repeat(80) + '\n');

  try {
    // Fetch cards from API
    const response = await fetch(`${apiUrl}/cards`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`API responded with status: ${response.status}`);
    }

    const data = await response.json();

    console.log('📊 API Response Structure:');
    console.log('Total cards:', data.items?.length || 0);
    console.log('Has support items:', !!data.supportItems);
    console.log('\n' + '='.repeat(80) + '\n');

    // Show first 3 cards in detail
    console.log('🃏 Sample Cards (first 3):\n');
    data.items.slice(0, 3).forEach((card, index) => {
      console.log(`Card ${index + 1}: ${card.name}`);
      console.log('Available fields:', Object.keys(card));
      console.log('Full data:', JSON.stringify(card, null, 2));
      console.log('\n' + '-'.repeat(80) + '\n');
    });

    // Check for cards with evolution
    const cardsWithEvolution = data.items.filter(card => card.iconUrls?.evolutionMedium);
    console.log(`\n📈 Cards with Evolution: ${cardsWithEvolution.length}`);
    if (cardsWithEvolution.length > 0) {
      console.log('Sample evolution card:');
      console.log(JSON.stringify(cardsWithEvolution[0], null, 2));
      console.log('\n' + '-'.repeat(80) + '\n');
    }

    // Check for heroes
    const heroes = data.items.filter(card => card.iconUrls?.heroMedium);
    console.log(`\n🦸 Hero Cards: ${heroes.length}`);
    if (heroes.length > 0) {
      console.log('Sample hero card:');
      console.log(JSON.stringify(heroes[0], null, 2));
      console.log('\n' + '-'.repeat(80) + '\n');
    }

    // Analyze rarity distribution
    const rarityCount = {};
    data.items.forEach(card => {
      const rarity = card.rarity || 'unknown';
      rarityCount[rarity] = (rarityCount[rarity] || 0) + 1;
    });
    console.log('\n🎨 Rarity Distribution:');
    Object.entries(rarityCount).forEach(([rarity, count]) => {
      console.log(`  ${rarity}: ${count}`);
    });

    // Analyze elixir cost distribution
    const elixirCount = {};
    data.items.forEach(card => {
      const cost = card.elixirCost || 'unknown';
      elixirCount[cost] = (elixirCount[cost] || 0) + 1;
    });
    console.log('\n⚡ Elixir Cost Distribution:');
    Object.entries(elixirCount)
      .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
      .forEach(([cost, count]) => {
        console.log(`  ${cost}: ${count}`);
      });

    // List all available fields across all cards
    const allFields = new Set();
    data.items.forEach(card => {
      Object.keys(card).forEach(key => allFields.add(key));
      if (card.iconUrls) {
        Object.keys(card.iconUrls).forEach(key => allFields.add(`iconUrls.${key}`));
      }
    });

    console.log('\n📋 All Available Fields:');
    console.log(Array.from(allFields).sort().join(', '));

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  }
}

testCardsAPI();
