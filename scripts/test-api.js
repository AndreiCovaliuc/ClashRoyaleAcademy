// Test script to check Clash Royale API
const apiKey = process.env.CLASH_ROYALE_API_KEY || 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzUxMiIsImtpZCI6IjI4YTMxOGY3LTAwMDAtYTFlYi03ZmExLTJjNzQzM2M2Y2NhNSJ9.eyJpc3MiOiJzdXBlcmNlbGwiLCJhdWQiOiJzdXBlcmNlbGw6Z2FtZWFwaSIsImp0aSI6Ijc4YTA1Yzc1LTc1ZjAtNGJlMy1iODU5LTI5ODE5YzdjMDFlNyIsImlhdCI6MTc2NDQ0NDk2Mywic3ViIjoiZGV2ZWxvcGVyLzFhNmE3OTNkLTRhZjEtYjMzNi0xZmE0LWM2YjU2ODhiYTQ2NCIsInNjb3BlcyI6WyJyb3lhbGUiXSwibGltaXRzIjpbeyJ0aWVyIjoiZGV2ZWxvcGVyL3NpbHZlciIsInR5cGUiOiJ0aHJvdHRsaW5nIn0seyJjaWRycyI6WyI4Mi43Ny4yNDUuMTY3Il0sInR5cGUiOiJjbGllbnQifV19.cHacpc8itoJwJiRIrjku-sSgbKTSGSF19pHzIXH-4IfgdYDGX6HHaKiNpl6aWQm7IY0LrEVP0kaKHPNXMgPrFQ';
const apiUrl = 'https://api.clashroyale.com/v1';

// Test player tag - use a well-known player or your own
// Some example tags to try:
// '2PP' - Mohamed Light (top player)
// '8L9L9GL' - Another known player
// 'VYYOCOOUU' - Your tag (seems invalid)

const testTag = '2PP'; // Testing with a known valid tag first

async function testPlayerAPI() {
  console.log('🔍 Testing Clash Royale API...\n');
  console.log('API Key:', apiKey.substring(0, 20) + '...');
  console.log('Testing tag:', testTag);
  console.log('---\n');

  try {
    const encodedTag = encodeURIComponent(`#${testTag}`);
    const url = `${apiUrl}/players/${encodedTag}`;

    console.log('Fetching:', url);

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    });

    console.log('Status:', response.status);
    console.log('Status Text:', response.statusText);
    console.log('---\n');

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Error Response:');
      console.error(errorText);
      return;
    }

    const data = await response.json();
    console.log('✅ Success! Player Data:');
    console.log(JSON.stringify(data, null, 2));

    console.log('\n📊 Key fields:');
    console.log('- tag:', data.tag);
    console.log('- name:', data.name);
    console.log('- trophies:', data.trophies);
    console.log('- bestTrophies:', data.bestTrophies);
    console.log('- expLevel:', data.expLevel);
    console.log('- wins:', data.wins);
    console.log('- losses:', data.losses);
    console.log('- arena:', data.arena);
    console.log('- clan:', data.clan);

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  }
}

async function testBattleLogAPI() {
  console.log('\n\n🔍 Testing Battle Log API...\n');

  try {
    const encodedTag = encodeURIComponent(`#${testTag}`);
    const url = `${apiUrl}/players/${encodedTag}/battlelog`;

    console.log('Fetching:', url);

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    });

    console.log('Status:', response.status);
    console.log('Status Text:', response.statusText);
    console.log('---\n');

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Error Response:');
      console.error(errorText);
      return;
    }

    const battles = await response.json();
    console.log('✅ Success! Total battles:', battles.length);

    if (battles.length > 0) {
      console.log('\n📊 First battle structure:');
      console.log(JSON.stringify(battles[0], null, 2));

      console.log('\n📊 Key fields in first battle:');
      console.log('- battleTime:', battles[0].battleTime);
      console.log('- type:', battles[0].type);
      console.log('- gameMode:', battles[0].gameMode);
      console.log('- team:', battles[0].team);
      console.log('- opponent:', battles[0].opponent);

      if (battles[0].team?.[0]) {
        console.log('\n👤 Team player:');
        console.log('- tag:', battles[0].team[0].tag);
        console.log('- crowns:', battles[0].team[0].crowns);
        console.log('- cards:', battles[0].team[0].cards?.map(c => c.name));
      }

      if (battles[0].opponent?.[0]) {
        console.log('\n👤 Opponent:');
        console.log('- tag:', battles[0].opponent[0].tag);
        console.log('- crowns:', battles[0].opponent[0].crowns);
        console.log('- cards:', battles[0].opponent[0].cards?.map(c => c.name));
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  }
}

// Run tests
testPlayerAPI().then(() => testBattleLogAPI());
