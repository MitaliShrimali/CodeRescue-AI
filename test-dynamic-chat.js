// Test script for dynamic chat responses
const testDynamicChat = async () => {
  const apiUrl = 'http://localhost:5000/api/chat';
  
  console.log('🧪 Testing Dynamic Chat Responses\n');
  console.log('=' .repeat(60));
  
  const repoData = [
    { name: 'package.json', type: 'file' },
    { name: 'tsconfig.json', type: 'file' },
    { name: 'next.config.ts', type: 'file' },
    { name: 'Dockerfile', type: 'file' },
    { name: 'README.md', type: 'file' },
    { name: '.gitignore', type: 'file' },
    { name: 'src', type: 'dir' },
    { name: 'components', type: 'dir' },
    { name: 'pages', type: 'dir' },
    { name: 'App.test.tsx', type: 'file' },
  ];

  const questions = [
    'What kind of project is this?',
    'What technologies are used in this project?',
    'How is the project structured?',
    'How do I run this project?',
    'Does this project have tests?',
    'How can I deploy this project?',
    'What improvements would you suggest?',
    'Tell me about the main files',
  ];

  for (let i = 0; i < questions.length; i++) {
    const question = questions[i];
    console.log(`\n\n📝 Question ${i + 1}: "${question}"`);
    console.log('-'.repeat(60));
    
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question,
          repoData,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        console.log('✅ Response:');
        console.log(data.answer);
      } else {
        console.log('❌ Error:', data.error?.message);
      }
    } catch (error) {
      console.error('❌ Request failed:', error.message);
    }
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  console.log('\n\n' + '='.repeat(60));
  console.log('✅ All dynamic response tests completed!\n');
};

// Run tests
testDynamicChat().catch(console.error);

// Made with Bob
