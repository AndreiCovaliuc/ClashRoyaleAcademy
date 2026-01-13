// Test the full analytics flow
const playerTag = 'VYY0C00UU';

async function testFullFlow() {
  console.log('🔍 Testing Analytics Feature Full Flow\n');
  console.log('Testing with player tag:', playerTag);
  console.log('Base URL: http://localhost:3000\n');

  try {
    // Step 1: Test player endpoint
    console.log('Step 1: Testing /api/player/' + playerTag);
    const playerResponse = await fetch(`http://localhost:3000/api/player/${playerTag}`);
    console.log('Status:', playerResponse.status, playerResponse.statusText);

    if (!playerResponse.ok) {
      const errorText = await playerResponse.text();
      console.error('❌ Player endpoint failed');
      console.error('Response:', errorText);

      if (playerResponse.status === 401) {
        console.log('\n💡 You need to be logged in to use this feature!');
        console.log('   The API routes require authentication.');
      }
      return;
    }

    const playerData = await playerResponse.json();
    console.log('✅ Player data fetched successfully');
    console.log('   Name:', playerData.player?.name);
    console.log('   Trophies:', playerData.player?.trophies);
    console.log('   Profile ID:', playerData.profileId);

    // Step 2: Test battles endpoint
    console.log('\nStep 2: Testing /api/player/' + playerTag + '/battles');
    const battlesResponse = await fetch(`http://localhost:3000/api/player/${playerTag}/battles`);
    console.log('Status:', battlesResponse.status, battlesResponse.statusText);

    if (!battlesResponse.ok) {
      const errorText = await battlesResponse.text();
      console.error('❌ Battles endpoint failed');
      console.error('Response:', errorText);
      return;
    }

    const battlesData = await battlesResponse.json();
    console.log('✅ Battles fetched successfully');
    console.log('   New battles:', battlesData.newBattles);
    console.log('   Total battles:', battlesData.totalBattles);

    // Step 3: Test analytics endpoint
    console.log('\nStep 3: Testing /api/player/' + playerTag + '/analytics');
    const analyticsResponse = await fetch(`http://localhost:3000/api/player/${playerTag}/analytics`);
    console.log('Status:', analyticsResponse.status, analyticsResponse.statusText);

    if (!analyticsResponse.ok) {
      const errorText = await analyticsResponse.text();
      console.error('❌ Analytics endpoint failed');
      console.error('Response:', errorText);
      return;
    }

    const analyticsData = await analyticsResponse.json();
    console.log('✅ Analytics calculated successfully');
    console.log('   Overall win rate:', analyticsData.overallStats?.winRate?.toFixed(1) + '%');
    console.log('   Status:', analyticsData.overallStats?.status);
    console.log('   Total battles:', analyticsData.dataCollection?.totalBattles);

    console.log('\n🎉 All tests passed! Analytics feature is working!');

  } catch (error) {
    console.error('\n❌ Error during testing:');
    console.error(error.message);

    if (error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED')) {
      console.log('\n💡 Make sure your dev server is running on http://localhost:3000');
    }
  }
}

testFullFlow();
