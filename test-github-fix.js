// Test script to verify the GitHub API fix
import { Octokit } from '@octokit/rest';

async function testGitHubAPI() {
  console.log('🧪 Testing GitHub API Fix...\n');
  
  const octokit = new Octokit({
    userAgent: 'CodeRescue-AI/1.0',
  });

  const owner = 'facebook';
  const repo = 'react';

  try {
    console.log(`📡 Step 1: Getting repository info for ${owner}/${repo}`);
    const { data: repoData } = await octokit.repos.get({ owner, repo });
    console.log(`✅ Repository found: ${repoData.full_name}`);
    console.log(`   Default branch: ${repoData.default_branch}`);

    const defaultBranch = repoData.default_branch;

    console.log(`\n📡 Step 2: Getting branch data for ${defaultBranch}`);
    const { data: branchData } = await octokit.repos.getBranch({
      owner,
      repo,
      branch: defaultBranch,
    });
    console.log(`✅ Branch found`);
    console.log(`   Commit SHA: ${branchData.commit.sha}`);

    const commitSha = branchData.commit.sha;

    console.log(`\n📡 Step 3: Getting repository tree`);
    const { data: treeData } = await octokit.git.getTree({
      owner,
      repo,
      tree_sha: commitSha,
      recursive: 'true',
    });
    console.log(`✅ Tree fetched successfully`);
    console.log(`   Total items: ${treeData.tree.length}`);
    console.log(`   Truncated: ${treeData.truncated}`);

    console.log(`\n📁 Sample files (first 10):`);
    treeData.tree.slice(0, 10).forEach(item => {
      const icon = item.type === 'tree' ? '📁' : '📄';
      console.log(`   ${icon} ${item.path} (${item.type})`);
    });

    console.log(`\n✅ All API calls successful! The fix works correctly.`);
    console.log(`\n💡 The issue was: Using branch name instead of commit SHA for tree_sha parameter`);
    console.log(`   Fixed by: Getting commit SHA from branch data first`);

  } catch (error) {
    console.error(`\n❌ Test failed:`, error.message);
    if (error.status) {
      console.error(`   Status code: ${error.status}`);
    }
  }
}

testGitHubAPI();

// Made with Bob
