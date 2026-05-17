import { FileNode, AnalyzeResponse, FileTypeCounts } from '../types/analysis.js';

export class AnalysisService {
  /**
   * Analyze file tree and return structured insights
   */
  analyze(fileTree: FileNode[]): AnalyzeResponse {
    const files = this.getAllFiles(fileTree);
    const folders = this.getAllFolders(fileTree);
    
    const fileTypeCounts = this.countFileTypes(files);
    const languages = this.detectLanguages(files);
    const projectType = this.detectProjectType(files, folders, fileTypeCounts);
    const insights = this.generateInsights(files, folders, projectType, languages, fileTypeCounts);

    return {
      projectType,
      languages,
      totalFiles: files.length,
      fileTypeCounts,
      folders: folders.map(f => f.path),
      insights,
    };
  }

  /**
   * Count files by extension
   */
  private countFileTypes(files: FileNode[]): FileTypeCounts {
    const counts: FileTypeCounts = {};
    
    for (const file of files) {
      const ext = this.getExtension(file.name);
      if (ext) {
        counts[ext] = (counts[ext] || 0) + 1;
      }
    }
    
    return counts;
  }

  /**
   * Get all files from tree recursively
   */
  private getAllFiles(tree: FileNode[]): FileNode[] {
    const files: FileNode[] = [];
    
    const traverse = (nodes: FileNode[]) => {
      for (const node of nodes) {
        if (node.type === 'file') {
          files.push(node);
        }
        if (node.children) {
          traverse(node.children);
        }
      }
    };
    
    traverse(tree);
    return files;
  }

  /**
   * Get all folders from tree recursively
   */
  private getAllFolders(tree: FileNode[]): FileNode[] {
    const folders: FileNode[] = [];
    
    const traverse = (nodes: FileNode[]) => {
      for (const node of nodes) {
        if (node.type === 'dir') {
          folders.push(node);
        }
        if (node.children) {
          traverse(node.children);
        }
      }
    };
    
    traverse(tree);
    return folders;
  }

  /**
   * Detect programming languages from file extensions
   */
  private detectLanguages(files: FileNode[]): string[] {
    const languageMap: Record<string, string> = {
      '.js': 'JavaScript',
      '.jsx': 'JavaScript',
      '.ts': 'TypeScript',
      '.tsx': 'TypeScript',
      '.py': 'Python',
      '.java': 'Java',
      '.cpp': 'C++',
      '.c': 'C',
      '.cs': 'C#',
      '.go': 'Go',
      '.rb': 'Ruby',
      '.php': 'PHP',
      '.swift': 'Swift',
      '.kt': 'Kotlin',
      '.rs': 'Rust',
      '.dart': 'Dart',
      '.vue': 'Vue',
      '.html': 'HTML',
      '.css': 'CSS',
      '.scss': 'SCSS',
      '.sass': 'Sass',
      '.less': 'Less',
    };

    const languageSet = new Set<string>();
    
    for (const file of files) {
      const ext = this.getExtension(file.name);
      if (languageMap[ext]) {
        languageSet.add(languageMap[ext]);
      }
    }

    return Array.from(languageSet).sort();
  }

  /**
   * Detect project type based on files and folders
   */
  private detectProjectType(files: FileNode[], folders: FileNode[], fileTypeCounts: FileTypeCounts): string {
    const fileNames = files.map(f => f.name.toLowerCase());
    const folderNames = folders.map(f => f.name.toLowerCase());
    const filePaths = files.map(f => f.path.toLowerCase());

    // Check for package.json content indicators
    const hasPackageJson = fileNames.includes('package.json');
    const hasNextConfig = fileNames.some(f => f.startsWith('next.config'));
    const hasViteConfig = fileNames.some(f => f.startsWith('vite.config'));
    const hasAngularJson = fileNames.includes('angular.json');
    const hasVueConfig = fileNames.some(f => f.includes('vue.config'));
    
    // Check for Python files
    const hasRequirementsTxt = fileNames.includes('requirements.txt');
    const hasManagePy = fileNames.includes('manage.py');
    const hasPyprojectToml = fileNames.includes('pyproject.toml');
    
    // Check for Java files
    const hasPomXml = fileNames.includes('pom.xml');
    const hasBuildGradle = fileNames.includes('build.gradle');
    
    // Check for specific folders
    const hasPublicFolder = folderNames.includes('public');
    const hasSrcFolder = folderNames.includes('src');
    const hasAppFolder = folderNames.includes('app');
    const hasComponentsFolder = folderNames.includes('components');
    const hasPagesFolder = folderNames.includes('pages');
    const hasApiFolder = folderNames.includes('api');

    // Check for React-related files
    const hasReactFiles = (fileTypeCounts['.jsx'] || 0) + (fileTypeCounts['.tsx'] || 0) > 0;

    // React detection
    if (hasPackageJson) {
      if (hasNextConfig || (hasAppFolder && hasPagesFolder)) {
        return 'Next.js';
      }
      if (hasViteConfig && (hasComponentsFolder || hasReactFiles)) {
        return 'React + Vite';
      }
      if (hasComponentsFolder || hasReactFiles) {
        return 'React';
      }
      if (hasAngularJson) {
        return 'Angular';
      }
      if (hasVueConfig || (fileTypeCounts['.vue'] || 0) > 0) {
        return 'Vue.js';
      }
      // Check if it's a backend project
      const hasExpressLike = filePaths.some(p =>
        p.includes('server.') || p.includes('app.js') || p.includes('index.js')
      );
      if (hasExpressLike && !hasPublicFolder) {
        return 'Node.js Backend';
      }
      if (hasApiFolder) {
        return 'Node.js API';
      }
      return 'Node.js';
    }

    // Python detection
    if (hasManagePy) {
      return 'Django Application';
    }
    if (hasRequirementsTxt || hasPyprojectToml) {
      const hasFlaskFiles = filePaths.some(p => p.includes('app.py') || p.includes('wsgi.py'));
      if (hasFlaskFiles) {
        return 'Flask Application';
      }
      return 'Python Application';
    }

    // Java detection
    if (hasPomXml) {
      return 'Maven Java Project';
    }
    if (hasBuildGradle) {
      return 'Gradle Java Project';
    }

    // Static site detection
    if (fileNames.includes('index.html') && !hasPackageJson) {
      return 'Static Website';
    }

    return 'Unknown Project Type';
  }

  /**
   * Generate insights based on analysis
   */
  private generateInsights(
    files: FileNode[],
    folders: FileNode[],
    projectType: string,
    languages: string[],
    fileTypeCounts: FileTypeCounts
  ): string[] {
    const insights: string[] = [];
    const fileNames = files.map(f => f.name.toLowerCase());
    const folderNames = folders.map(f => f.name.toLowerCase());

    // Project type insight
    if (projectType.includes('React')) {
      insights.push(`This is a ${projectType} project`);
    } else if (projectType.includes('Next.js')) {
      insights.push(`This is a ${projectType} project`);
    } else if (projectType.includes('Node')) {
      insights.push(`This is a ${projectType} project`);
    } else {
      insights.push(`Detected as ${projectType}`);
    }

    // TypeScript insight
    const tsCount = (fileTypeCounts['.ts'] || 0) + (fileTypeCounts['.tsx'] || 0);
    const jsCount = (fileTypeCounts['.js'] || 0) + (fileTypeCounts['.jsx'] || 0);
    if (tsCount > 0) {
      if (tsCount > jsCount) {
        insights.push('Uses TypeScript');
      } else {
        insights.push('Uses TypeScript and JavaScript');
      }
    } else if (jsCount > 0) {
      insights.push('Uses JavaScript');
    }

    // Language insights
    if (languages.length > 1) {
      insights.push(`Multiple languages: ${languages.slice(0, 3).join(', ')}`);
    }

    // Backend detection
    const hasApiFolder = folderNames.includes('api') || folderNames.some(f => f.includes('api'));
    const hasServerFiles = fileNames.some(f => f.includes('server.') || f.includes('app.js'));
    if (hasApiFolder || hasServerFiles) {
      insights.push('Contains backend logic');
    }

    // Key folder insights
    const keyFolders = [];
    if (folderNames.includes('src')) keyFolders.push('src/');
    if (folderNames.includes('components')) keyFolders.push('components/');
    if (folderNames.includes('pages')) keyFolders.push('pages/');
    if (folderNames.includes('api')) keyFolders.push('api/');
    if (keyFolders.length > 0) {
      insights.push(`Key folders: ${keyFolders.join(', ')}`);
    }

    // Testing
    if (folderNames.includes('tests') || folderNames.includes('test') || folderNames.includes('__tests__')) {
      insights.push('Has test suite');
    }

    // Documentation
    if (fileNames.includes('readme.md')) {
      insights.push('Includes README');
    }

    // Configuration insights
    if (fileNames.includes('tsconfig.json')) {
      insights.push('TypeScript configured');
    }
    if (fileNames.includes('.eslintrc.js') || fileNames.includes('.eslintrc.json') || fileNames.includes('eslint.config.mjs')) {
      insights.push('ESLint configured');
    }

    // Size insights
    if (files.length > 1000) {
      insights.push('Large codebase (1000+ files)');
    } else if (files.length > 500) {
      insights.push('Medium-sized codebase');
    } else if (files.length > 100) {
      insights.push('Small to medium codebase');
    } else {
      insights.push('Small codebase');
    }

    // Folder depth insight
    const maxDepth = this.getMaxDepth(folders);
    if (maxDepth > 5) {
      insights.push('Deep folder structure (consider flattening)');
    }

    return insights;
  }

  /**
   * Get file extension
   */
  private getExtension(filename: string): string {
    const lastDot = filename.lastIndexOf('.');
    return lastDot > 0 ? filename.substring(lastDot) : '';
  }

  /**
   * Calculate maximum folder depth
   */
  private getMaxDepth(folders: FileNode[]): number {
    let maxDepth = 0;
    for (const folder of folders) {
      const depth = folder.path.split('/').length;
      if (depth > maxDepth) {
        maxDepth = depth;
      }
    }
    return maxDepth;
  }
}

// Made with Bob