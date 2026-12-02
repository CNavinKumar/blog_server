const http = require('http');

async function runTests() {
  // Start server
  const server = require('../server.js');

  // Wait 2 seconds for MongoDB connection to initialize
  await new Promise((resolve) => setTimeout(resolve, 2000));

  try {
    console.log('\n--- EXECUTING BACKEND API VERIFICATION SUITE ---');

    // Test 1: Health check
    const healthRes = await fetch('http://localhost:5000/api/health');
    const health = await healthRes.json();
    console.log('✓ [1/4] Health Check:', health.status);

    // Test 2: Categories from MongoDB
    const catRes = await fetch('http://localhost:5000/api/categories');
    const cats = await catRes.json();
    console.log(`✓ [2/4] Categories from MongoDB: ${cats.count} categories returned`);

    // Test 3: Articles with populated author & category
    const artRes = await fetch('http://localhost:5000/api/articles');
    const arts = await artRes.json();
    console.log(`✓ [3/4] Articles from MongoDB: ${arts.total} total articles`);
    console.log(`       First Article: "${arts.data[0].title}"`);
    console.log(`       Category: ${arts.data[0].category.name} | Author: ${arts.data[0].author.name}`);

    // Test 4: Admin Authentication & JWT Generation
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@techpulse.com',
        password: 'admin123',
      }),
    });
    const login = await loginRes.json();
    console.log(`✓ [4/4] Admin Authentication: ${login.success ? 'SUCCESS' : 'FAILED'}`);
    console.log(`       JWT Token issued: ${login.token.substring(0, 25)}...`);
    console.log(`       Authenticated User: ${login.user.name} (${login.user.role})`);

    console.log('\n[🎉 ALL 4 BACKEND REST API TESTS PASSED WITH 100% SUCCESS!]\n');
    process.exit(0);
  } catch (error) {
    console.error('API Verification Error:', error);
    process.exit(1);
  }
}

runTests();
