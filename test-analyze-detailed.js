/**
 * Detailed test for /api/analyze endpoint
 * Shows file type counts and enhanced insights
 */

const API_URL = 'http://localhost:5000/api/analyze';

// Sample file tree for a Next.js + Express backend project
const nextJsWithBackend = [
  {
    name: 'package.json',
    path: 'package.json',
    type: 'file',
    size: 2048
  },
  {
    name: 'next.config.js',
    path: 'next.config.js',
    type: 'file',
    size: 512
  },
  {
    name: 'tsconfig.json',
    path: 'tsconfig.json',
    type: 'file',
    size: 1024
  },
  {
    name: 'README.md',
    path: 'README.md',
    type: 'file',
    size: 3072
  },
  {
    name: '.eslintrc.json',
    path: '.eslintrc.json',
    type: 'file',
    size: 256
  },
  {
    name: 'src',
    path: 'src',
    type: 'dir',
    children: [
      {
        name: 'app',
        path: 'src/app',
        type: 'dir',
        children: [
          {
            name: 'page.tsx',
            path: 'src/app/page.tsx',
            type: 'file',
            size: 2048
          },
          {
            name: 'layout.tsx',
            path: 'src/app/layout.tsx',
            type: 'file',
            size: 1024
          },
          {
            name: 'globals.css',
            path: 'src/app/globals.css',
            type: 'file',
            size: 512
          }
        ]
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
            size: 1536
          },
          {
            name: 'Footer.tsx',
            path: 'src/components/Footer.tsx',
            type: 'file',
            size: 1024
          },
          {
            name: 'Button.tsx',
            path: 'src/components/Button.tsx',
            type: 'file',
            size: 768
          }
        ]
      }
    ]
  },
  {
    name: 'pages',
    path: 'pages',
    type: 'dir',
    children: [
      {
        name: 'api',
        path: 'pages/api',
        type: 'dir',
        children: [
          {
            name: 'users.ts',
            path: 'pages/api/users.ts',
            type: 'file',
            size: 2048
          },
          {
            name: 'posts.ts',
            path: 'pages/api/posts.ts',
            type: 'file',
            size: 1536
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
        name: 'logo.svg',
        path: 'public/logo.svg',
        type: 'file',
        size: 1024
      },
      {
        name: 'favicon.ico',
        path: 'public/favicon.ico',
        type: 'file',
        size: 256
      }
    ]
  }
];

async function testDetailedAnalysis() {
  console.log('🧪 Testing Detailed Analysis\n');
  console.log('📊 Project: Next.js with Backend API\n');
  console.log('='.repeat(60) + '\n');

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fileTree: nextJsWithBackend
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Error Response:', errorData);
      return;
    }

    const result = await response.json();
    
    console.log('✅ Analysis Result:\n');
    console.log('📦 Project Type:', result.projectType);
    console.log('\n💻 Languages:', result.languages.join(', '));
    console.log('\n📁 Total Files:', result.totalFiles);
    
    console.log('\n📊 File Type Counts:');
    const sortedTypes = Object.entries(result.fileTypeCounts)
      .sort((a, b) => b[1] - a[1]);
    sortedTypes.forEach(([ext, count]) => {
      console.log(`  ${ext.padEnd(10)} : ${count} file${count > 1 ? 's' : ''}`);
    });
    
    console.log('\n📂 Key Folders:');
    const keyFolders = result.folders.filter(f => 
      !f.includes('/') || f.split('/').length <= 2
    ).slice(0, 10);
    keyFolders.forEach(folder => console.log('  -', folder));
    
    console.log('\n💡 Insights:');
    result.insights.forEach(insight => console.log('  •', insight));
    
    console.log('\n' + '='.repeat(60));
    console.log('\n✅ Test completed successfully!\n');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  }
}

testDetailedAnalysis();

// Made with Bob
