import { Octokit } from '@octokit/rest';
import { GitHubRepoUrl, FileNode, RepositoryStructure } from '../types/repository.js';

export class GitHubService {
  private octokit: Octokit;
  private readonly MAX_DEPTH = 5;

  constructor(token?: string) {
    this.octokit = new Octokit({
      auth: token || process.env.GITHUB_TOKEN,
      userAgent: 'CodeRescue-AI/1.0',
    });
  }

  /**
   * Parse GitHub repository URL to extract owner and repo name
   */
  parseRepoUrl(url: string): GitHubRepoUrl {
    try {
      console.log(`[GitHub Service] Parsing URL: ${url}`);
      
      // Remove trailing slashes and .git
      const cleanUrl = url.trim().replace(/\.git$/, '').replace(/\/$/, '');
      
      // Extract owner and repo from various GitHub URL formats
      const patterns = [
        /github\.com\/([^\/]+)\/([^\/]+)/,
        /^([^\/]+)\/([^\/]+)$/,  // owner/repo format
      ];

      for (const pattern of patterns) {
        const match = cleanUrl.match(pattern);
        if (match) {
          const owner = match[1];
          const repo = match[2];
          console.log(`[GitHub Service] Parsed - Owner: ${owner}, Repo: ${repo}`);
          return { owner, repo };
        }
      }

      throw new Error('Invalid GitHub repository URL');
    } catch (error) {
      console.error(`[GitHub Service] URL parsing error:`, error);
      throw new Error('Invalid GitHub repository URL format');
    }
  }

  /**
   * Get repository structure with file tree
   */
  async getRepositoryStructure(
    owner: string,
    repo: string,
    maxDepth: number = 3
  ): Promise<RepositoryStructure> {
    try {
      const depth = Math.min(maxDepth, this.MAX_DEPTH);
      console.log(`[GitHub Service] Fetching repository: ${owner}/${repo} (depth: ${depth})`);

      // Get repository info to get default branch
      console.log(`[GitHub Service] Step 1: Getting repository info...`);
      const { data: repoData } = await this.octokit.repos.get({
        owner,
        repo,
      });

      const defaultBranch = repoData.default_branch;
      console.log(`[GitHub Service] Default branch: ${defaultBranch}`);

      // Try to get tree with default branch, fallback to master if needed
      let tree: FileNode[] = [];
      let branchUsed = defaultBranch;

      try {
        console.log(`[GitHub Service] Step 2: Fetching tree for branch: ${defaultBranch}`);
        tree = await this.fetchTreeRecursive(owner, repo, defaultBranch, depth);
      } catch (error: any) {
        console.log(`[GitHub Service] Failed with ${defaultBranch}, trying 'master'...`);
        if (defaultBranch !== 'master') {
          try {
            tree = await this.fetchTreeRecursive(owner, repo, 'master', depth);
            branchUsed = 'master';
          } catch (masterError: any) {
            console.error(`[GitHub Service] Both branches failed`);
            throw error; // Throw original error
          }
        } else {
          throw error;
        }
      }

      console.log(`[GitHub Service] Success! Tree built with ${tree.length} root items`);

      return {
        owner,
        repo,
        branch: branchUsed,
        tree,
      };
    } catch (error: any) {
      console.error(`[GitHub Service] Error:`, error.message);
      console.error(`[GitHub Service] Status:`, error.status);
      console.error(`[GitHub Service] Full error:`, error);
      
      if (error.status === 404) {
        throw new Error('Repository not found or is private');
      } else if (error.status === 403) {
        throw new Error('API rate limit exceeded or access forbidden');
      } else if (error.status === 401) {
        throw new Error('Authentication required for private repository');
      }
      throw new Error(`Failed to fetch repository: ${error.message}`);
    }
  }

  /**
   * Fetch tree recursively using git tree API
   */
  private async fetchTreeRecursive(
    owner: string,
    repo: string,
    branch: string,
    maxDepth: number
  ): Promise<FileNode[]> {
    console.log(`[GitHub Service] Fetching tree for ${owner}/${repo}@${branch}`);
    
    // Get tree with recursive flag
    const { data: treeData } = await this.octokit.git.getTree({
      owner,
      repo,
      tree_sha: branch,
      recursive: '1',
    });

    console.log(`[GitHub Service] Fetched ${treeData.tree.length} items (truncated: ${treeData.truncated})`);

    // Build hierarchical structure
    return this.buildFileTree(treeData.tree, maxDepth);
  }

  /**
   * Build hierarchical file tree from flat GitHub tree
   */
  private buildFileTree(items: any[], maxDepth: number): FileNode[] {
    const root: FileNode[] = [];
    const pathMap = new Map<string, FileNode>();

    // Sort items by path
    const sortedItems = items
      .filter((item) => item.type === 'tree' || item.type === 'blob')
      .sort((a, b) => a.path.localeCompare(b.path));

    for (const item of sortedItems) {
      const pathParts = item.path.split('/');
      const depth = pathParts.length;

      // Skip if exceeds max depth
      if (depth > maxDepth) {
        continue;
      }

      const node: FileNode = {
        name: pathParts[pathParts.length - 1],
        path: item.path,
        type: item.type === 'tree' ? 'dir' : 'file',
        size: item.size,
      };

      if (node.type === 'dir') {
        node.children = [];
      }

      pathMap.set(item.path, node);

      // Add to parent or root
      if (pathParts.length === 1) {
        root.push(node);
      } else {
        const parentPath = pathParts.slice(0, -1).join('/');
        const parent = pathMap.get(parentPath);
        if (parent && parent.children) {
          parent.children.push(node);
        }
      }
    }

    return root;
  }


  /**
   * Verify if repository exists and is accessible
   */
  async verifyRepository(owner: string, repo: string): Promise<boolean> {
    try {
      await this.octokit.repos.get({ owner, repo });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get repository metadata
   */
  async getRepositoryInfo(owner: string, repo: string) {
    try {
      const { data } = await this.octokit.repos.get({ owner, repo });
      return {
        name: data.name,
        fullName: data.full_name,
        description: data.description,
        stars: data.stargazers_count,
        forks: data.forks_count,
        language: data.language,
        defaultBranch: data.default_branch,
        isPrivate: data.private,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };
    } catch (error: any) {
      throw new Error(`Failed to fetch repository info: ${error.message}`);
    }
  }
}

// Made with Bob