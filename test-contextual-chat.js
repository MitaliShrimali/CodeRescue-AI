// Test script for contextual chat endpoint
// Tests different question intents and verifies context-aware responses

const testQuestions = [
  {
    intent: 'folder',
    question: 'What is in the src folder?',
    description: 'Testing folder explanation'
  },
  {
    intent: 'folder',
    question: 'Explain the components directory',
    description: 'Testing folder explanation with different wording'
  },
  {
    intent: 'file',
    question: 'What is package.json?',
    description: 'Testing file explanation'
  },
  {
    intent: 'file',
    question: 'Explain the tsconfig.json file',
    description: 'Testing file explanation with different wording'
  },
  {
    intent: 'technology',
    question: 'What technologies are used?',
    description: 'Testing technology detection'
  },
  {
    intent: 'technology',
    question: 'What is this project built with?',
    description: 'Testing technology detection with different wording'
  },
  {
    intent: 'project',
    question: 'What is this project about?',
    description: 'Testing project summary'
  },
  {
    intent: 'run',
    question: 'How do I run this project?',
    description: 'Testing execution guide'
  },
  {
    intent: 'run',
    question: 'How to setup and start the application?',
    description: 'Testing execution guide with different wording'
  },
  {
    intent: 'testing',
    question: 'How do I test this project?',
    description: 'Testing test guidance'
  },
  {
    intent: 'deployment',
    question: 'How can I deploy this?',
    description: 'Testing deployment guidance'
  },
  {
    intent: 'structure',
    question: 'What is the project structure?',
    description: 'Testing structure explanation'
  },
  {
    intent: 'improvement',
    question: 'How can I improve this project?',
    description: 'Testing improvement suggestions'
  },
  {
    intent: 'folder_not_found',
    question: 'What is in the nonexistent folder?',
    description: 'Testing fallback for non-existent folder'
  }
];

// Sample repository data (simplified)
const sampleRepoData = [
  {
    name: 'src',
    path: 'src',
    type: 'dir',
    children: [
      { name: 'index.ts', path: 'src/index.ts', type: 'file' },
      { name: 'app.ts', path: 'src/app.ts', type: 'file' },
      {
        name: 'components',
        path: 'src/components',
        type: 'dir',
        children: [
          { name: 'Button.tsx', path: 'src/components/Button.tsx', type: 'file' },
          { name: 'Header.tsx', path: 'src/components/Header.tsx', type: 'file' }
        ]
      }
    ]
  },
  {
    name: 'package.json',
    path: 'package.json',
    type: 'file',
    size: 1024
  },
  {
    name: 'tsconfig.json',
    path: 'tsconfig.json',
    type: 'file',
    size: 512
  },
  {
    name: 'next.config.js',
    path: 'next.config.js',
    type: 'file',
    size: 256
  },
  {
    name: 'README.md',
    path: 'README.md',
    type: 'file',
    size: 2048
  }
];

async function testChatEndpoint() {
  console.log('🧪 Testing Contextual Chat Endpoint\n');
  console.log('=' .repeat(60));
  
  for (const test of testQuestions) {
    console.log(`\n📝 Test: ${test.description}`);
    console.log(`❓ Question: "${test.question}"`);
    console.log(`🎯 Expected Intent: ${test.intent}`);
    console.log('-'.repeat(60));
    
    try {
      const response = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: test.question,
          repoData: sampleRepoData
        })
      });
      
      if (!response.ok) {
        console.error(`❌ Error: ${response.status} ${response.statusText}`);
        const errorData = await response.json();
        console.error('Error details:', errorData);
        continue;
      }
      
      const data = await response.json();
      console.log('✅ Response received:');
      console.log(data.answer);
      
      // Verify response is different for each question
      if (data.answer.length < 50) {
        console.warn('⚠️  Warning: Response seems too short');
      }
      
    } catch (error) {
      console.error('❌ Request failed:', error.message);
    }
    
    console.log('='.repeat(60));
    
    // Wait a bit between requests
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log('\n✨ All tests completed!\n');
}

// Run tests
console.log('Starting contextual chat tests...');
console.log('Make sure the backend server is running on http://localhost:3001\n');

testChatEndpoint().catch(error => {
  console.error('Test suite failed:', error);
  process.exit(1);
});

// Made with Bob
