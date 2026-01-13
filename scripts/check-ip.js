// Check your current public IP
async function checkIP() {
  try {
    console.log('🌐 Checking your IP address...\n');

    // Method 1: ipify
    try {
      const response1 = await fetch('https://api.ipify.org?format=json');
      const data1 = await response1.json();
      console.log('✅ Your public IP (ipify):', data1.ip);
    } catch (e) {
      console.log('❌ ipify failed');
    }

    // Method 2: ip-api
    try {
      const response2 = await fetch('http://ip-api.com/json/');
      const data2 = await response2.json();
      console.log('✅ Your public IP (ip-api):', data2.query);
      console.log('   Location:', data2.city, data2.country);
    } catch (e) {
      console.log('❌ ip-api failed');
    }

    console.log('\n📝 Instructions:');
    console.log('1. Go to https://developer.clashroyale.com/');
    console.log('2. Sign in with your account');
    console.log('3. Find your existing API key or create a new one');
    console.log('4. Add the IP address shown above to the "Allowed IP Addresses" field');
    console.log('5. Save the changes');
    console.log('\nNote: You can add multiple IPs separated by commas');
    console.log('Example: 127.0.0.1, 82.77.245.167');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkIP();
