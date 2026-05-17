// Test script for chat API endpoint
const testChatEndpoint = async () => {
  const apiUrl = 'http://localhost:5000/api/chat';
  
  console.log('🧪 Testing Chat API Endpoint\n');
  console.log('=' .repeat(50));
  
  // Test 1: Valid request
  console.log('\n✅ Test 1: Valid request with repository data');
  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question: 'What kind of project is this?',
        repoData: [
          { name: 'package.json', type: 'file' },
          { name: 'tsconfig.json', type: 'file' },
          { name: 'next.config.ts', type: 'file' },
          { name: 'src', type: 'dir' },
          { name: 'components', type: 'dir' },
        ],
      }),
    });
    
    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error:', error.message);
  }
  
  // Test 2: Missing question
  console.log('\n\n❌ Test 2: Missing question (should fail)');
  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        repoData: [{ name: 'test.js', type: 'file' }],
      }),
    });
    
    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error:', error.message);
  }
  
  // Test 3: Missing repoData
  console.log('\n\n❌ Test 3: Missing repoData (should fail)');
  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question: 'What is this?',
      }),
    });
    
    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error:', error.message);
  }
  
  // Test 4: Empty question
  console.log('\n\n❌ Test 4: Empty question (should fail)');
  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question: '   ',
        repoData: [{ name: 'test.js', type: 'file' }],
      }),
    });
    
    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error:', error.message);
  }
  
  // Test 5: Python project
  console.log('\n\n✅ Test 5: Python project detection');
  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question: 'Tell me about this repository',
        repoData: [
          { name: 'main.py', type: 'file' },
          { name: 'requirements.txt', type: 'file' },
          { name: 'utils.py', type: 'file' },
        ],
      }),
    });
    
    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error:', error.message);
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('✅ All tests completed!\n');
};

// Run tests
testChatEndpoint().catch(console.error);

// Made with Bob
