# Backend Analysis Engine Plan

## Overview
A comprehensive backend analysis engine that processes repository file trees to identify project types, analyze structure, and return detailed insights in structured JSON format.

## Architecture

### 1. Core Components

#### A. Analysis Service (`backend/src/services/analysisService.ts`)
Main orchestrator that coordinates all analysis modules.

```typescript
interface AnalysisResult {
  projectType: ProjectTypeAnalysis;
  fileTypes: FileTypeAnalysis;
  folderStructure: FolderStructureAnalysis;
  dependencies: DependencyAnalysis;
  frameworks: FrameworkAnalysis;
  buildTools: BuildToolAnalysis;
  metadata: RepositoryMetadata;
  insights: ProjectInsights;
}
```

#### B. Analysis Modules

1. **Project Type Detector** (`projectTypeDetector.ts`)
   - Identifies: React, Vue, Angular, Node.js, Python, Java, etc.
   - Detection strategies:
     - Package.json analysis (dependencies, scripts)
     - Configuration files (tsconfig, webpack, vite, etc.)
     - File patterns and conventions
     - Framework-specific markers

2. **File Type Analyzer** (`fileTypeAnalyzer.ts`)
   - Categorizes files by extension
   - Calculates statistics:
     - File count by type
     - Total size by type
     - Distribution percentages
   - Groups by category (source, config, docs, assets, tests)

3. **Folder Structure Analyzer** (`folderStructureAnalyzer.ts`)
   - Identifies common patterns:
     - MVC, Clean Architecture, Feature-based
     - Monorepo vs single project
   - Detects standard directories:
     - src/, lib/, components/, services/
     - tests/, docs/, config/
     - public/, assets/, static/

4. **Dependency Analyzer** (`dependencyAnalyzer.ts`)
   - Parses package managers:
     - package.json (npm/yarn/pnpm)
     - requirements.txt (Python)
     - pom.xml, build.gradle (Java)
     - Gemfile (Ruby)
     - go.mod (Go)
   - Categorizes dependencies:
     - Production vs development
     - Framework vs utility
     - Version analysis

5. **Framework Detector** (`frameworkDetector.ts`)
   - Frontend frameworks:
     - React, Vue, Angular, Svelte, Next.js, Nuxt, etc.
   - Backend frameworks:
     - Express, Fastify, NestJS, Django, Flask, Spring Boot, etc.
   - Mobile frameworks:
     - React Native, Flutter, Ionic
   - Confidence scoring for each detection

6. **Build Tool Detector** (`buildToolDetector.ts`)
   - Identifies build systems:
     - Webpack, Vite, Rollup, Parcel
     - Babel, TypeScript compiler
     - ESBuild, SWC
   - Task runners:
     - npm scripts, Gulp, Grunt
   - CI/CD configurations

### 2. Data Models

```typescript
// Project Type Analysis
interface ProjectTypeAnalysis {
  primary: ProjectType;
  secondary: ProjectType[];
  confidence: number;
  evidence: string[];
}

enum ProjectType {
  REACT_APP = 'react-app',
  REACT_NATIVE = 'react-native',
  NEXT_JS = 'next-js',
  VUE_APP = 'vue-app',
  NUXT_APP = 'nuxt-app',
  ANGULAR_APP = 'angular-app',
  NODE_API = 'node-api',
  EXPRESS_API = 'express-api',
  NEST_JS = 'nest-js',
  PYTHON_APP = 'python-app',
  DJANGO_APP = 'django-app',
  FLASK_APP = 'flask-app',
  JAVA_APP = 'java-app',
  SPRING_BOOT = 'spring-boot',
  MONOREPO = 'monorepo',
  STATIC_SITE = 'static-site',
  UNKNOWN = 'unknown'
}

// File Type Analysis
interface FileTypeAnalysis {
  summary: {
    totalFiles: number;
    totalSize: number;
    categories: CategoryStats[];
  };
  byExtension: ExtensionStats[];
  languages: LanguageStats[];
}

interface CategoryStats {
  category: FileCategory;
  count: number;
  size: number;
  percentage: number;
  extensions: string[];
}

enum FileCategory {
  SOURCE_CODE = 'source-code',
  CONFIGURATION = 'configuration',
  DOCUMENTATION = 'documentation',
  ASSETS = 'assets',
  TESTS = 'tests',
  BUILD_OUTPUT = 'build-output',
  DEPENDENCIES = 'dependencies',
  OTHER = 'other'
}

interface ExtensionStats {
  extension: string;
  count: number;
  size: number;
  category: FileCategory;
  language?: string;
}

interface LanguageStats {
  language: string;
  files: number;
  bytes: number;
  percentage: number;
}

// Folder Structure Analysis
interface FolderStructureAnalysis {
  pattern: ArchitecturePattern;
  depth: number;
  standardDirectories: StandardDirectory[];
  customDirectories: string[];
  organizationScore: number;
}

enum ArchitecturePattern {
  MVC = 'mvc',
  CLEAN_ARCHITECTURE = 'clean-architecture',
  FEATURE_BASED = 'feature-based',
  LAYERED = 'layered',
  MONOREPO = 'monorepo',
  FLAT = 'flat',
  MIXED = 'mixed',
  UNKNOWN = 'unknown'
}

interface StandardDirectory {
  name: string;
  path: string;
  purpose: string;
  isStandard: boolean;
}

// Dependency Analysis
interface DependencyAnalysis {
  packageManager: PackageManager;
  totalDependencies: number;
  production: DependencyInfo[];
  development: DependencyInfo[];
  frameworks: string[];
  libraries: string[];
  outdated?: OutdatedInfo[];
}

enum PackageManager {
  NPM = 'npm',
  YARN = 'yarn',
  PNPM = 'pnpm',
  PIP = 'pip',
  MAVEN = 'maven',
  GRADLE = 'gradle',
  BUNDLER = 'bundler',
  GO_MOD = 'go-mod',
  CARGO = 'cargo',
  UNKNOWN = 'unknown'
}

interface DependencyInfo {
  name: string;
  version: string;
  type: 'framework' | 'library' | 'utility' | 'tool';
  category?: string;
}

// Framework Analysis
interface FrameworkAnalysis {
  frontend?: FrameworkInfo;
  backend?: FrameworkInfo;
  mobile?: FrameworkInfo;
  testing?: FrameworkInfo[];
  styling?: StylingInfo;
}

interface FrameworkInfo {
  name: string;
  version?: string;
  confidence: number;
  evidence: string[];
  relatedTools: string[];
}

interface StylingInfo {
  approach: 'css' | 'scss' | 'less' | 'styled-components' | 'css-modules' | 'tailwind' | 'emotion' | 'mixed';
  frameworks: string[];
}

// Build Tool Analysis
interface BuildToolAnalysis {
  bundler?: string;
  compiler?: string;
  transpiler?: string;
  taskRunner?: string;
  cicd?: string[];
  scripts: ScriptInfo[];
}

interface ScriptInfo {
  name: string;
  command: string;
  purpose: 'build' | 'dev' | 'test' | 'deploy' | 'lint' | 'format' | 'other';
}

// Repository Metadata
interface RepositoryMetadata {
  hasReadme: boolean;
  hasLicense: boolean;
  hasGitignore: boolean;
  hasDocumentation: boolean;
  hasTests: boolean;
  hasCI: boolean;
  hasDocker: boolean;
  hasTypeScript: boolean;
  hasLinting: boolean;
  hasFormatting: boolean;
}

// Project Insights
interface ProjectInsights {
  complexity: 'low' | 'medium' | 'high';
  maturity: 'early' | 'developing' | 'mature';
  maintainability: number; // 0-100
  testCoverage: 'none' | 'low' | 'medium' | 'high';
  documentation: 'none' | 'minimal' | 'good' | 'excellent';
  recommendations: string[];
  warnings: string[];
}
```

### 3. Detection Logic

#### Project Type Detection Algorithm

```typescript
class ProjectTypeDetector {
  detect(tree: FileNode[]): ProjectTypeAnalysis {
    const evidence: Map<ProjectType, Evidence[]> = new Map();
    
    // 1. Check for package.json
    const packageJson = this.findFile(tree, 'package.json');
    if (packageJson) {
      this.analyzePackageJson(packageJson, evidence);
    }
    
    // 2. Check for framework-specific files
    this.checkFrameworkMarkers(tree, evidence);
    
    // 3. Check folder structure patterns
    this.analyzeFolderPatterns(tree, evidence);
    
    // 4. Check configuration files
    this.analyzeConfigFiles(tree, evidence);
    
    // 5. Calculate confidence scores
    const scores = this.calculateConfidenceScores(evidence);
    
    // 6. Determine primary and secondary types
    return this.determineProjectTypes(scores);
  }
  
  private analyzePackageJson(content: any, evidence: Map<ProjectType, Evidence[]>) {
    const deps = { ...content.dependencies, ...content.devDependencies };
    
    // React detection
    if (deps['react']) {
      if (deps['next']) {
        evidence.set(ProjectType.NEXT_JS, [
          { type: 'dependency', value: 'next', weight: 10 }
        ]);
      } else if (deps['react-native']) {
        evidence.set(ProjectType.REACT_NATIVE, [
          { type: 'dependency', value: 'react-native', weight: 10 }
        ]);
      } else {
        evidence.set(ProjectType.REACT_APP, [
          { type: 'dependency', value: 'react', weight: 8 }
        ]);
      }
    }
    
    // Vue detection
    if (deps['vue']) {
      if (deps['nuxt']) {
        evidence.set(ProjectType.NUXT_APP, [
          { type: 'dependency', value: 'nuxt', weight: 10 }
        ]);
      } else {
        evidence.set(ProjectType.VUE_APP, [
          { type: 'dependency', value: 'vue', weight: 8 }
        ]);
      }
    }
    
    // Backend frameworks
    if (deps['express']) {
      evidence.set(ProjectType.EXPRESS_API, [
        { type: 'dependency', value: 'express', weight: 8 }
      ]);
    }
    
    if (deps['@nestjs/core']) {
      evidence.set(ProjectType.NEST_JS, [
        { type: 'dependency', value: '@nestjs/core', weight: 10 }
      ]);
    }
  }
  
  private checkFrameworkMarkers(tree: FileNode[], evidence: Map<ProjectType, Evidence[]>) {
    const markers = {
      [ProjectType.NEXT_JS]: ['next.config.js', 'next.config.ts', 'pages/', 'app/'],
      [ProjectType.ANGULAR_APP]: ['angular.json', 'src/app/app.module.ts'],
      [ProjectType.DJANGO_APP]: ['manage.py', 'settings.py', 'wsgi.py'],
      [ProjectType.FLASK_APP]: ['app.py', 'wsgi.py', 'requirements.txt'],
      [ProjectType.SPRING_BOOT]: ['pom.xml', 'src/main/java/', 'application.properties'],
    };
    
    for (const [type, files] of Object.entries(markers)) {
      const found = files.filter(f => this.findFile(tree, f));
      if (found.length > 0) {
        const existing = evidence.get(type as ProjectType) || [];
        existing.push(...found.map(f => ({ 
          type: 'marker', 
          value: f, 
          weight: 5 
        })));
        evidence.set(type as ProjectType, existing);
      }
    }
  }
}
```

#### File Type Analysis Algorithm

```typescript
class FileTypeAnalyzer {
  analyze(tree: FileNode[]): FileTypeAnalysis {
    const stats = new Map<string, ExtensionStats>();
    const categories = new Map<FileCategory, CategoryStats>();
    
    this.traverseTree(tree, (node) => {
      if (node.type === 'file') {
        const ext = this.getExtension(node.name);
        const category = this.categorizeFile(node.name, ext);
        const language = this.detectLanguage(ext);
        
        // Update extension stats
        if (!stats.has(ext)) {
          stats.set(ext, {
            extension: ext,
            count: 0,
            size: 0,
            category,
            language
          });
        }
        const extStats = stats.get(ext)!;
        extStats.count++;
        extStats.size += node.size || 0;
        
        // Update category stats
        if (!categories.has(category)) {
          categories.set(category, {
            category,
            count: 0,
            size: 0,
            percentage: 0,
            extensions: []
          });
        }
        const catStats = categories.get(category)!;
        catStats.count++;
        catStats.size += node.size || 0;
        if (!catStats.extensions.includes(ext)) {
          catStats.extensions.push(ext);
        }
      }
    });
    
    return this.buildAnalysis(stats, categories);
  }
  
  private categorizeFile(name: string, ext: string): FileCategory {
    // Configuration files
    if (this.isConfigFile(name)) return FileCategory.CONFIGURATION;
    
    // Documentation
    if (this.isDocFile(name, ext)) return FileCategory.DOCUMENTATION;
    
    // Tests
    if (this.isTestFile(name)) return FileCategory.TESTS;
    
    // Assets
    if (this.isAssetFile(ext)) return FileCategory.ASSETS;
    
    // Source code
    if (this.isSourceCode(ext)) return FileCategory.SOURCE_CODE;
    
    // Build output
    if (this.isBuildOutput(name)) return FileCategory.BUILD_OUTPUT;
    
    return FileCategory.OTHER;
  }
}
```

### 4. API Integration

#### New Endpoint: `/api/repository/analyze-detailed`

```typescript
// backend/src/routes/repository.ts
repositoryRouter.post('/analyze-detailed', async (req, res) => {
  const { repositoryUrl, maxDepth = 3 } = req.body;
  
  // 1. Get repository structure (existing)
  const structure = await githubService.getRepositoryStructure(owner, repo, maxDepth);
  
  // 2. Run analysis engine
  const analysis = await analysisService.analyze(structure.tree);
  
  // 3. Return comprehensive result
  res.json({
    success: true,
    data: {
      repository: structure,
      analysis: analysis
    }
  });
});
```

### 5. Implementation Steps

1. **Phase 1: Core Infrastructure**
   - Create `analysisService.ts` main orchestrator
   - Define all TypeScript interfaces and types
   - Set up basic file tree traversal utilities

2. **Phase 2: Basic Analyzers**
   - Implement `fileTypeAnalyzer.ts`
   - Implement `folderStructureAnalyzer.ts`
   - Add basic statistics and categorization

3. **Phase 3: Advanced Detection**
   - Implement `projectTypeDetector.ts`
   - Implement `frameworkDetector.ts`
   - Add confidence scoring system

4. **Phase 4: Dependency Analysis**
   - Implement `dependencyAnalyzer.ts`
   - Add package.json parser
   - Support multiple package managers

5. **Phase 5: Build Tools & Insights**
   - Implement `buildToolDetector.ts`
   - Add insights generator
   - Create recommendation engine

6. **Phase 6: API & Testing**
   - Create new API endpoint
   - Add comprehensive tests
   - Document API responses

### 6. Example Output

```json
{
  "success": true,
  "data": {
    "repository": {
      "owner": "facebook",
      "repo": "react",
      "branch": "main",
      "tree": [...]
    },
    "analysis": {
      "projectType": {
        "primary": "react-app",
        "secondary": ["monorepo"],
        "confidence": 0.95,
        "evidence": [
          "package.json contains react dependency",
          "Found React component patterns",
          "Multiple packages in packages/ directory"
        ]
      },
      "fileTypes": {
        "summary": {
          "totalFiles": 1247,
          "totalSize": 15728640,
          "categories": [
            {
              "category": "source-code",
              "count": 856,
              "size": 12582912,
              "percentage": 68.7,
              "extensions": [".js", ".ts", ".tsx", ".jsx"]
            }
          ]
        },
        "byExtension": [
          {
            "extension": ".js",
            "count": 423,
            "size": 5242880,
            "category": "source-code",
            "language": "JavaScript"
          }
        ],
        "languages": [
          {
            "language": "JavaScript",
            "files": 423,
            "bytes": 5242880,
            "percentage": 33.3
          }
        ]
      },
      "folderStructure": {
        "pattern": "monorepo",
        "depth": 5,
        "standardDirectories": [
          {
            "name": "src",
            "path": "packages/react/src",
            "purpose": "Source code",
            "isStandard": true
          }
        ],
        "organizationScore": 85
      },
      "dependencies": {
        "packageManager": "yarn",
        "totalDependencies": 47,
        "production": [...],
        "development": [...],
        "frameworks": ["react", "react-dom"],
        "libraries": ["prop-types", "scheduler"]
      },
      "frameworks": {
        "frontend": {
          "name": "React",
          "version": "18.2.0",
          "confidence": 1.0,
          "evidence": ["package.json", "React components found"],
          "relatedTools": ["webpack", "babel"]
        },
        "styling": {
          "approach": "css-modules",
          "frameworks": ["postcss"]
        }
      },
      "buildTools": {
        "bundler": "webpack",
        "compiler": "babel",
        "taskRunner": "npm-scripts",
        "scripts": [
          {
            "name": "build",
            "command": "webpack --mode production",
            "purpose": "build"
          }
        ]
      },
      "metadata": {
        "hasReadme": true,
        "hasLicense": true,
        "hasGitignore": true,
        "hasDocumentation": true,
        "hasTests": true,
        "hasCI": true,
        "hasDocker": false,
        "hasTypeScript": true,
        "hasLinting": true,
        "hasFormatting": true
      },
      "insights": {
        "complexity": "high",
        "maturity": "mature",
        "maintainability": 92,
        "testCoverage": "high",
        "documentation": "excellent",
        "recommendations": [
          "Consider adding Docker support for easier deployment",
          "Well-structured monorepo with clear separation of concerns"
        ],
        "warnings": []
      }
    }
  }
}
```

### 7. Performance Considerations

- **Caching**: Cache analysis results by repository + commit SHA
- **Lazy Loading**: Analyze only requested depth levels
- **Parallel Processing**: Run independent analyzers concurrently
- **Streaming**: For large repositories, stream results as they're computed
- **Rate Limiting**: Respect GitHub API limits

### 8. Future Enhancements

- **Security Analysis**: Detect vulnerabilities in dependencies
- **Code Quality Metrics**: Complexity, duplication, code smells
- **Performance Analysis**: Bundle size, load time estimates
- **Accessibility Checks**: For frontend projects
- **SEO Analysis**: For web applications
- **Database Schema Detection**: For backend projects
- **API Documentation**: Auto-detect and parse API specs
- **ML-based Classification**: Use machine learning for better detection

## Summary

This analysis engine provides comprehensive insights into repository structure, technology stack, and project characteristics. It's designed to be:

- **Extensible**: Easy to add new analyzers and detection rules
- **Accurate**: Multiple evidence sources with confidence scoring
- **Fast**: Optimized for performance with caching
- **Detailed**: Rich metadata and actionable insights
- **Flexible**: Supports multiple languages and frameworks

The structured JSON output enables downstream features like:
- Intelligent code navigation
- Context-aware AI assistance
- Automated documentation generation
- Project health dashboards
- Technology stack recommendations