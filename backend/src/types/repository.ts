export interface GitHubRepoUrl {
  owner: string;
  repo: string;
}

export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'dir';
  size?: number;
  children?: FileNode[];
}

export interface RepositoryStructure {
  owner: string;
  repo: string;
  branch: string;
  tree: FileNode[];
}

export interface AnalyzeRepoRequest {
  repositoryUrl: string;
  maxDepth?: number;
}

export interface AnalyzeRepoResponse {
  success: boolean;
  data?: RepositoryStructure;
  error?: string;
}

// Made with Bob