/**
 * Test script for /api/bob/analyze endpoint
 * Tests the Bob AI-powered repository analysis
 */

const API_URL = 'http://localhost:5000/api';

// Sample file tree for testing
const sampleFileTree = [
  {
    name: 'src',
    path: 'src',
    type: 'dir',
    children: [
      {
        name: 'components',
        path: 'src/components',
        type: 'dir',
        children: [
          { name: 'Header.tsx', path: 'src/components/Header.tsx', type: 'file', size: 1024 },
          { name: 'Footer.tsx', path: 'src/components/Footer.tsx', type: 'file', size: 512 },
        ],
      },
      {
        name: 'pages',
        path: 'src/pages',
        type: 'dir',
        children: [
          { name: 'index.tsx', path: 'src/pages/index.tsx', type: 'file', size: 2048 },
          { name: 'about.tsx', path: 'src/pages/about.tsx', type: 'file', size: 1536 },
        ],
      },
      {
        name: 'services',
        path: 'src/services',
        type: 'dir',
        children: [
          { name: 'api.ts', path: 'src/services/api.ts', type: 'file', size: 3072 },
        ],
      },
    ],
  },
  {
    name: 'public',
    path: 'public',
    type: 'dir',
    children: [
      { name: 'favicon.ico', path: 'public/favicon.ico', type: 'file', size: 256 },
    ],
  },
  { name: 'package.json', path: 'package.json', type: 'file', size: 1024 },
  { name: 'tsconfig.json', path: 'tsconfig.json', type: 'file', size: 512 },
  { name: 'next.config.js', path: 'next.config.js', type: 'file', size: 256 },
  { name: 'README.md', path: 'README.md', type: 'file', size: 2048 },
];

async function testBobAnalyze() {
  console.log('🧪 Testing /api/bob/analyze endpoint\n');
  console.log('='.repeat(60));

  try {
    // Test 1: Health check
    console.log('\n📋 Test 1: Health Check');
    console.log('-'.repeat(60));
    const healthResponse = await fetch(`${API_URL}/bob/analyze/health`);
    const healthData = await healthResponse.json();
    console.log('Status:', healthResponse.status);
    console.log('Response:', JSON.stringify(healthData, null, 2));

    // Test 2: Basic analysis
    console.log('\n📋 Test 2: Basic Analysis (Quick)');
    console.log('-'.repeat(60));
    const quickRequest = {
      fileTree: sampleFileTree,
      options: {
        depth: 'quick',
      },
    };
    
    console.log('Request:', JSON.stringify(quickRequest, null, 2).substring(0, 200) + '...');
    const quickResponse = await fetch(`${API_URL}/bob/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(quickRequest),
    });
    
    const quickData = await quickResponse.json();
    console.log('\nStatus:', quickResponse.status);
    console.log('\n📊 Summary:');
    console.log('  - Description:', quickData.summary?.description);
    console.log('  - Project Type:', quickData.summary?.projectType);
    console.log('  - Languages:', quickData.summary?.primaryLanguages?.join(', '));
    console.log('  - Complexity:', quickData.summary?.complexity);
    console.log('  - Size:', quickData.summary?.estimatedSize);
    
    console.log('\n🏗️  Architecture:');
    console.log('  - Pattern:', quickData.architecture?.pattern);
    console.log('  - Layers:', quickData.architecture?.layers?.length || 0);
    console.log('  - Technologies:', quickData.architecture?.keyTechnologies?.length || 0);
    
    console.log('\n📦 Key Modules:', quickData.keyModules?.length || 0);
    console.log('\n💡 Recommendations:', quickData.recommendations?.length || 0);
    if (quickData.recommendations?.length > 0) {
      quickData.recommendations.forEach((rec, i) => {
        console.log(`  ${i + 1}. ${rec}`);
      });
    }
    
    console.log('\n🤖 Metadata:');
    console.log('  - AI Provider:', quickData.metadata?.aiProvider);
    console.log('  - Processing Time:', quickData.metadata?.processingTime + 'ms');
    console.log('  - Analyzed At:', quickData.metadata?.analyzedAt);

    // Test 3: Detailed analysis with stats
    console.log('\n📋 Test 3: Detailed Analysis with Stats');
    console.log('-'.repeat(60));
    const detailedRequest = {
      fileTree: sampleFileTree,
      stats: {
        totalFiles: 10,
        totalDirs: 4,
        languages: ['TypeScript', 'JavaScript'],
        projectType: 'Next.js',
      },
      options: {
        depth: 'detailed',
        focus: ['architecture', 'security'],
      },
    };
    
    const detailedResponse = await fetch(`${API_URL}/bob/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(detailedRequest),
    });
    
    const detailedData = await detailedResponse.json();
    console.log('Status:', detailedResponse.status);
    console.log('Project Type:', detailedData.summary?.projectType);
    console.log('AI Provider:', detailedData.metadata?.aiProvider);
    console.log('Processing Time:', detailedData.metadata?.processingTime + 'ms');

    // Test 4: Error handling - empty fileTree
    console.log('\n📋 Test 4: Error Handling (Empty FileTree)');
    console.log('-'.repeat(60));
    const errorResponse = await fetch(`${API_URL}/bob/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileTree: [] }),
    });
    
    const errorData = await errorResponse.json();
    console.log('Status:', errorResponse.status);
    console.log('Error:', errorData.error);

    // Test 5: Error handling - missing fileTree
    console.log('\n📋 Test 5: Error Handling (Missing FileTree)');
    console.log('-'.repeat(60));
    const missingResponse = await fetch(`${API_URL}/bob/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    
    const missingData = await missingResponse.json();
    console.log('Status:', missingResponse.status);
    console.log('Error:', missingData.error);

    console.log('\n' + '='.repeat(60));
    console.log('✅ All tests completed!');
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Run tests
testBobAnalyze();

// Made with Bob
