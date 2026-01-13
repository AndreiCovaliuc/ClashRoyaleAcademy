// Test if Prisma models are available
const { PrismaClient } = require('@prisma/client');

async function testPrismaModels() {
  const prisma = new PrismaClient();

  try {
    console.log('🔍 Testing Prisma models...\n');

    // Check if PlayerProfile model exists
    if (prisma.playerProfile) {
      console.log('✅ PlayerProfile model exists');
    } else {
      console.log('❌ PlayerProfile model NOT FOUND');
      console.log('   You need to restart your dev server!');
      return;
    }

    // Check if Battle model exists
    if (prisma.battle) {
      console.log('✅ Battle model exists');
    } else {
      console.log('❌ Battle model NOT FOUND');
      console.log('   You need to restart your dev server!');
      return;
    }

    console.log('\n✅ All models are available!');
    console.log('\nYou can now use the analytics feature.');
    console.log('Try your player tag: VYY0C00UU (without the #)');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testPrismaModels();
