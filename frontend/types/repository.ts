export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'dir';
  size?: number;
  children?: FileNode[];
}

export interface RepositoryInfo {
  name: string;
  fullName: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  defaultBranch: string;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RepositoryStructure {
  owner: string;
  repo: string;
  branch: string;
  tree: FileNode[];
  info?: RepositoryInfo;
}

export interface AnalyzeRepoResponse {
  success: boolean;
  data?: RepositoryStructure;
  error?: string;
}

// Made with Bob
