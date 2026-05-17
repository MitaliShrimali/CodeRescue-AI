export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'dir';
  size?: number;
  children?: FileNode[];
}

export interface AnalyzeRequest {
  fileTree: FileNode[];
}

export interface FileTypeCounts {
  [extension: string]: number;
}

export interface AnalyzeResponse {
  projectType: string;
  languages: string[];
  totalFiles: number;
  fileTypeCounts: FileTypeCounts;
  folders: string[];
  insights: string[];
}

// Made with Bob