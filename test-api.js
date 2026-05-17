// Simple test script to verify the repository analyzer API
const testRepoUrl = 'https://github.com/vercel/next.js';

async function testAPI() {
  console.log('🧪 Testing Repository Analyzer API...\n');
  
  try {
    console.log('📡 Sending request to: http://localhost:5000/api/repository/analyze');
    console.log('📦 Repository URL:', testRepoUrl);
    console.log('⏳ Please wait...\n');
    
    const response = await fetch('http://localhost:5000/api/repository/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        repositoryUrl: testRepoUrl,
        maxDepth: 2,
      }),
    });

    const data = await response.json();

    if (response.ok && data.success) {
      console.log('✅ API Test PASSED!\n');
      console.log('📊 Repository Info:');
      console.log('  - Owner:', data.data.owner);
      console.log('  - Repo:', data.data.repo);
      console.log('  - Branch:', data.data.branch);
      console.log('  - Root Items:', data.data.tree.length);
      
      if (data.data.info) {
        console.log('\n📈 Repository Stats:');
        console.log('  - Stars:', data.data.info.stars);
        console.log('  - Forks:', data.data.info.forks);
        console.log('  - Language:', data.data.info.language);
      }
      
      console.log('\n📁 Sample Files (first 5):');
      data.data.tree.slice(0, 5).forEach(item => {
        console.log(`  ${item.type === 'dir' ? '📁' : '📄'} ${item.name}`);
      });
      
      console.log('\n✨ All tests passed! The feature is working correctly.');
    } else {
      console.error('❌ API Test FAILED!');
      console.error('Error:', data.error || 'Unknown error');
    }
  } catch (error) {
    console.error('❌ API Test FAILED!');
    console.error('Error:', error.message);
    console.error('\n💡 Make sure the backend server is running:');
    console.error('   cd backend && npm run dev');
  }
}

testAPI();

// Made with Bob
