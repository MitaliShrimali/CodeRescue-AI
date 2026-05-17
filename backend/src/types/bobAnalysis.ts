import { FileNode } from './repository.js';

// Request interfaces
export interface BobAnalyzeRequest {
  fileTree: FileNode[];
  stats?: {
    totalFiles: number;
    totalDirs: number;
    languages: string[];
    projectType?: string;
  };
  options?: {
    depth?: 'quick' | 'detailed';
    focus?: string[];
  };
}

// Response interfaces
export interface BobAnalyzeResponse {
  summary: ProjectSummary;
  architecture: ArchitectureOverview;
  keyModules: KeyModule[];
  recommendations: string[];
  metadata: AnalysisMetadata;
}

export interface ProjectSummary {
  description: string;
  projectType: string;
  primaryLanguages: string[];
  complexity: 'simple' | 'moderate' | 'complex';
  estimatedSize: string;
}

export interface ArchitectureOverview {
  pattern: string;
  layers: ArchitectureLayer[];
  dataFlow: string;
  keyTechnologies: Technology[];
}

export interface ArchitectureLayer {
  name: string;
  description: string;
  location: string[];
  technologies: string[];
}

export interface Technology {
  name: string;
  category: 'framework' | 'library' | 'tool' | 'database';
  purpose: string;
}

export interface KeyModule {
  name: string;
  path: string;
  type: 'component' | 'service' | 'utility' | 'config' | 'route';
  purpose: string;
  importance: 'critical' | 'important' | 'supporting';
  dependencies: string[];
}

export interface AnalysisMetadata {
  analyzedAt: string;
  aiProvider: 'ibm-bob' | 'openai' | 'mock';
  processingTime: number;
}

// Internal context interface
export interface RepositoryContext {
  totalFiles: number;
  totalDirs: number;
  languages: string[];
  projectType: string;
  projectPurpose: string;
  frameworks: string[];
  technologies: string[];
  keyFiles: string[];
  folderStructure: string[];
  folderNames: string[];
  hasTests: boolean;
  hasDocker: boolean;
  hasCI: boolean;
  packageJson?: any;
  files?: Array<{ name: string; path: string }>;
}

// Made with Bob