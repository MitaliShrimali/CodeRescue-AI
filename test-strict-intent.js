// Test script for STRICT intent-based chat system
// Verifies that different questions get DIFFERENT responses

const testCases = [
  {
    name: 'Project Overview (explicit)',
    question: 'What is this project?',
    expectedIntent: 'PROJECT_OVERVIEW',
    shouldNotContain: ['folder', 'file query']
  },
  {
    name: 'Folder Query - src',
    question: 'What is in the src folder?',
    expectedIntent: 'FOLDER_QUERY',
    shouldContain: ['src'],
    shouldNotContain: ['project overview', 'technology']
  },
  {
    name: 'Folder Query - components',
    question: 'Explain the components directory',
    expectedIntent: 'FOLDER_QUERY',
    shouldContain: ['components'],
    shouldNotContain: ['project overview']
  },
  {
    name: 'File Query - package.json',
    question: 'What is package.json?',
    expectedIntent: 'FILE_QUERY',
    shouldContain: ['package.json'],
    shouldNotContain: ['project overview', 'folder']
  },
  {
    name: 'File Query - tsconfig',
    question: 'Explain the tsconfig.json file',
    expectedIntent: 'FILE_QUERY',
    shouldContain: ['tsconfig'],
    shouldNotContain: ['project overview']
  },
  {
    name: 'Technology Query',
    question: 'What technologies are used?',
    expectedIntent: 'TECH_QUERY',
    shouldContain: ['technology', 'stack'],
    shouldNotContain: ['project overview', 'folder']
  },
  {
    name: 'Technology Query (alt)',
    question: 'What is this built with?',
    expectedIntent: 'TECH_QUERY',
    shouldNotContain: ['project overview']
  },
  {
    name: 'Run Query',
    question: 'How do I run this project?',
    expectedIntent: 'RUN_QUERY',
    shouldContain: ['run', 'install'],
    shouldNotContain: ['project overview', 'technology']
  },
  {
    name: 'Run Query (alt)',
    question: 'How to setup and start?',
    expectedIntent: 'RUN_QUERY',
    shouldNotContain: ['project overview']
  },
  {
    name: 'Search Query - .env',
    question: 'Where is the .env file?',
    expectedIntent: 'SEARCH_QUERY',
    shouldContain: ['search', '.env'],
    shouldNotContain: ['project overview']
  },
  {
    name: 'Search Query - locate',
    question: 'Find the config folder',
    expectedIntent: 'SEARCH_QUERY',
    shouldContain: ['search'],
    shouldNotContain: ['project overview']
  },
  {
    name: 'Stats Query - files',
    question: 'How many files are there?',
    expectedIntent: 'STATS_QUERY',
    shouldContain: ['files'],
    shouldNotContain: ['project overview', 'folder']
  },
  {
    name: 'Stats Query - folders',
    question: 'How many folders?',
    expectedIntent: 'STATS_QUERY',
    shouldContain: ['folder'],
    shouldNotContain: ['project overview']
  },
  {
    name: 'Backend Logic',
    question: 'Where is the backend logic?',
    expectedIntent: 'BACKEND_LOGIC',
    shouldContain: ['backend'],
    shouldNotContain: ['project overview', 'technology']
  },
  {
    name: 'Frontend Logic',
    question: 'Show me the frontend components',
    expectedIntent: 'FRONTEND_LOGIC',
    shouldContain: ['frontend'],
    shouldNotContain: ['project overview', 'backend']
  },
  {
    name: 'Structure Query',
    question: 'What is the project structure?',
    expectedIntent: 'STRUCTURE_QUERY',
    shouldContain: ['structure', 'folder'],
    shouldNotContain: ['project overview']
  },
  {
    name: 'Folder Not Found',
    question: 'What is in the nonexistent folder?',
    expectedIntent: 'FOLDER_QUERY',
    shouldContain: ['not found', 'couldn\'t find'],
    shouldNotContain: ['project overview']
  }
];

// Sample repository data
const sampleRepoData = [
  {
    name: 'backend',
    path: 'backend',
    type: 'dir',
    children: [
      {
        name: 'src',
        path: 'backend/src',
        type: 'dir',
        children: [
          { name: 'server.ts', path: 'backend/src/server.ts', type: 'file' },
          { name: 'routes', path: 'backend/src/routes', type: 'dir', children: [] }
        ]
      },
      { name: 'package.json', path: 'backend/package.json', type: 'file', size: 1024 },
      { name: 'tsconfig.json', path: 'backend/tsconfig.json', type: 'file', size: 512 }
    ]
  },
  {
    name: 'frontend',
    path: 'frontend',
    type: 'dir',
    children: [
      {
        name: 'components',
        path: 'frontend/components',
        type: 'dir',
        children: [
          { name: 'Button.tsx', path: 'frontend/components/Button.tsx', type: 'file' },
          { name: 'Header.tsx', path: 'frontend/components/Header.tsx', type: 'file' }
        ]
      },
      { name: 'package.json', path: 'frontend/package.json', type: 'file', size: 2048 }
    ]
  },
  { name: 'README.md', path: 'README.md', type: 'file', size: 3072 },
  { name: '.gitignore', path: '.gitignore', type: 'file', size: 256 }
];

async function runTests() {
  console.log('🧪 STRICT INTENT TESTING\n');
  console.log('Testing that different questions get DIFFERENT responses');
  console.log('=' .repeat(70));
  
  const responses = new Map();
  let passed = 0;
  let failed = 0;
  
  for (const test of testCases) {
    console.log(`\n📝 Test: ${test.name}`);
    console.log(`❓ Question: "${test.question}"`);
    console.log(`🎯 Expected Intent: ${test.expectedIntent}`);
    console.log('-'.repeat(70));
    
    try {
      const response = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: test.question,
          repoData: sampleRepoData
        })
      });
      
      if (!response.ok) {
        console.error(`❌ HTTP Error: ${response.status}`);
        failed++;
        continue;
      }
      
      const data = await response.json();
      const answer = data.answer;
      
      // Store response for uniqueness check
      responses.set(test.name, answer);
      
      // Validate response
      let testPassed = true;
      
      // Check should contain
      if (test.shouldContain) {
        for (const term of test.shouldContain) {
          if (!answer.toLowerCase().includes(term.toLowerCase())) {
            console.log(`⚠️  Missing expected term: "${term}"`);
            testPassed = false;
          }
        }
      }
      
      // Check should NOT contain
      if (test.shouldNotContain) {
        for (const term of test.shouldNotContain) {
          if (answer.toLowerCase().includes(term.toLowerCase())) {
            console.log(`❌ Contains forbidden term: "${term}"`);
            testPassed = false;
          }
        }
      }
      
      // Check response length
      if (answer.length < 30) {
        console.log(`⚠️  Response too short (${answer.length} chars)`);
        testPassed = false;
      }
      
      if (testPassed) {
        console.log('✅ PASSED');
        console.log(`📏 Response length: ${answer.length} chars`);
        passed++;
      } else {
        console.log('❌ FAILED');
        failed++;
      }
      
      // Show first 200 chars of response
      console.log(`\n📄 Response preview:\n${answer.substring(0, 200)}...`);
      
    } catch (error) {
      console.error(`❌ Request failed: ${error.message}`);
      failed++;
    }
    
    console.log('='.repeat(70));
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  
  // Check for duplicate responses
  console.log('\n🔍 UNIQUENESS CHECK\n');
  const responseValues = Array.from(responses.values());
  const uniqueResponses = new Set(responseValues);
  
  console.log(`Total responses: ${responseValues.length}`);
  console.log(`Unique responses: ${uniqueResponses.size}`);
  
  if (uniqueResponses.size === responseValues.length) {
    console.log('✅ All responses are unique!');
  } else {
    console.log('❌ Some responses are duplicates!');
    
    // Find duplicates
    const seen = new Map();
    for (const [name, response] of responses.entries()) {
      if (seen.has(response)) {
        console.log(`⚠️  Duplicate: "${name}" === "${seen.get(response)}"`);
      } else {
        seen.set(response, name);
      }
    }
  }
  
  // Summary
  console.log('\n' + '='.repeat(70));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(70));
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${((passed / testCases.length) * 100).toFixed(1)}%`);
  
  if (failed === 0 && uniqueResponses.size === responseValues.length) {
    console.log('\n🎉 ALL TESTS PASSED! Chat system is working correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Review the output above.');
  }
}

console.log('Starting strict intent tests...');
console.log('Make sure backend is running on http://localhost:3001\n');

runTests().catch(error => {
  console.error('Test suite failed:', error);
  process.exit(1);
});

// Made with Bob
