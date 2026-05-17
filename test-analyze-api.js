/**
 * Test script for the /api/analyze endpoint
 * Tests the file tree analysis functionality
 */

const API_URL = 'http://localhost:5000/api/analyze';

// Sample file tree for testing (simulating a React + TypeScript project)
const sampleFileTree = [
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
    name: 'README.md',
    path: 'README.md',
    type: 'file',
    size: 2048
  },
  {
    name: '.gitignore',
    path: '.gitignore',
    type: 'file',
    size: 256
  },
  {
    name: 'src',
    path: 'src',
    type: 'dir',
    children: [
      {
        name: 'App.tsx',
        path: 'src/App.tsx',
        type: 'file',
        size: 3072
      },
      {
        name: 'index.tsx',
        path: 'src/index.tsx',
        type: 'file',
        size: 512
      },
      {
        name: 'components',
        path: 'src/components',
        type: 'dir',
        children: [
          {
            name: 'Header.tsx',
            path: 'src/components/Header.tsx',
            type: 'file',
            size: 1024
          },
          {
            name: 'Footer.tsx',
            path: 'src/components/Footer.tsx',
            type: 'file',
            size: 768
          }
        ]
      },
      {
        name: 'styles',
        path: 'src/styles',
        type: 'dir',
        children: [
          {
            name: 'App.css',
            path: 'src/styles/App.css',
            type: 'file',
            size: 512
          }
        ]
      }
    ]
  },
  {
    name: 'public',
    path: 'public',
    type: 'dir',
    children: [
      {
        name: 'index.html',
        path: 'public/index.html',
        type: 'file',
        size: 1024
      }
    ]
  },
  {
    name: 'tests',
    path: 'tests',
    type: 'dir',
    children: [
      {
        name: 'App.test.tsx',
        path: 'tests/App.test.tsx',
        type: 'file',
        size: 512
      }
    ]
  }
];

async function testAnalyzeAPI() {
  console.log('🧪 Testing /api/analyze endpoint\n');
  console.log('📊 Sample File Tree:');
  console.log(JSON.stringify(sampleFileTree, null, 2));
  console.log('\n' + '='.repeat(60) + '\n');

  try {
    console.log('📤 Sending POST request to:', API_URL);
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fileTree: sampleFileTree
      })
    });

    console.log('📥 Response Status:', response.status, response.statusText);

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Error Response:', errorData);
      return;
    }

    const result = await response.json();
    
    console.log('\n✅ Analysis Result:');
    console.log('='.repeat(60));
    console.log('\n📦 Project Type:', result.projectType);
    console.log('\n💻 Languages:', result.languages.join(', '));
    console.log('\n📁 Total Files:', result.totalFiles);
    console.log('\n📂 Folders:');
    result.folders.forEach(folder => console.log('  -', folder));
    console.log('\n💡 Insights:');
    result.insights.forEach(insight => console.log('  •', insight));
    console.log('\n' + '='.repeat(60));
    
    console.log('\n✅ Test completed successfully!');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('\nMake sure the backend server is running on port 3001');
  }
}

// Test with empty file tree
async function testEmptyFileTree() {
  console.log('\n\n🧪 Testing with empty file tree\n');
  
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fileTree: []
      })
    });

    const result = await response.json();
    console.log('Response:', result);
    
    if (response.status === 400) {
      console.log('✅ Correctly rejected empty file tree');
    } else {
      console.log('⚠️  Expected 400 status for empty file tree');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Test with invalid input
async function testInvalidInput() {
  console.log('\n\n🧪 Testing with invalid input\n');
  
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        invalidField: 'test'
      })
    });

    const result = await response.json();
    console.log('Response:', result);
    
    if (response.status === 400) {
      console.log('✅ Correctly rejected invalid input');
    } else {
      console.log('⚠️  Expected 400 status for invalid input');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run all tests
async function runAllTests() {
  await testAnalyzeAPI();
  await testEmptyFileTree();
  await testInvalidInput();
  console.log('\n\n🎉 All tests completed!\n');
}

runAllTests();

// Made with Bob
