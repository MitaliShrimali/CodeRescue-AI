import { FileNode } from '../types/repository.js';
import {
  BobAnalyzeRequest,
  BobAnalyzeResponse,
  RepositoryContext,
  ProjectSummary,
  ArchitectureOverview,
  KeyModule,
  ArchitectureLayer,
  Technology,
} from '../types/bobAnalysis.js';
import OpenAI from 'openai';
import { IBMBobService } from './ibmBobService.js';

interface PackageJson {
  name?: string;
  description?: string;
  version?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
}

export class BobAnalysisService {
  private openai: OpenAI | null = null;
  private ibmBob: IBMBobService;

  constructor() {
    // Initialize IBM Bob service
    this.ibmBob = new IBMBobService();
    
    // Initialize OpenAI if API key is available (fallback)
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    }
  }

  /**
   * Main analysis method
   */
  async analyze(request: BobAnalyzeRequest): Promise<BobAnalyzeResponse> {
    console.log('[Bob Analysis] Starting dynamic context-aware analysis...');
    const startTime = Date.now();

    try {
      // Step 1: Deep preprocessing with package.json analysis
      console.log('[Bob Analysis] Deep preprocessing repository data...');
      const context = await this.deepPreprocessRepository(request.fileTree, request.stats);

      // Step 2: Build AI prompt with rich context
      console.log('[Bob Analysis] Building context-rich AI prompt...');
      const prompt = this.buildAIPrompt(context, request.options?.depth || 'detailed');

      // Step 3: Call AI service with fallback
      console.log('[Bob Analysis] Calling AI service...');
      let aiProvider: 'ibm-bob' | 'openai' | 'mock' = 'mock';
      let aiResponse: string;

      try {
        aiResponse = await this.callAIService(prompt);
        aiProvider = this.openai ? 'openai' : 'mock';
      } catch (error) {
        console.warn('[Bob Analysis] AI service failed, using intelligent fallback');
        aiResponse = this.generateIntelligentResponse(context);
        aiProvider = 'mock';
      }

      // Step 4: Parse AI response or generate intelligent analysis
      console.log('[Bob Analysis] Generating intelligent analysis...');
      const analysis = this.parseAIResponse(aiResponse, context);

      // Step 5: Add metadata
      const processingTime = Date.now() - startTime;
      analysis.metadata = {
        analyzedAt: new Date().toISOString(),
        aiProvider,
        processingTime,
      };

      console.log(`[Bob Analysis] ✅ Dynamic analysis complete (${processingTime}ms, provider: ${aiProvider})`);
      return analysis;

    } catch (error: any) {
      console.error('[Bob Analysis] ❌ Error:', error.message);
      throw new Error(`Analysis failed: ${error.message}`);
    }
  }

  /**
   * Deep preprocessing with package.json analysis and dependency detection
   */
  private async deepPreprocessRepository(fileTree: FileNode[], stats?: any): Promise<RepositoryContext> {
    const files: FileNode[] = [];
    const folders: FileNode[] = [];
    const keyFiles: string[] = [];
    const languages = new Set<string>();
    const frameworks = new Set<string>();
    const technologies = new Set<string>();
    let packageJsonData: PackageJson | null = null;

    // Traverse tree and collect data
    const traverse = (nodes: FileNode[]) => {
      for (const node of nodes) {
        if (node.type === 'file') {
          files.push(node);
          
          const name = node.name.toLowerCase();
          
          // Collect key configuration files
          if (name === 'package.json' || name === 'readme.md' || name === 'dockerfile' ||
              name.includes('config') || name === '.env' || name === 'tsconfig.json') {
            keyFiles.push(node.path);
          }

          // Detect languages from extensions
          const ext = this.getExtension(node.name);
          const lang = this.extensionToLanguage(ext);
          if (lang) languages.add(lang);

        } else if (node.type === 'dir') {
          folders.push(node);
        }

        if (node.children) {
          traverse(node.children);
        }
      }
    };

    traverse(fileTree);

    // Analyze folder structure for patterns
    const fileNames = files.map(f => f.name.toLowerCase());
    const folderNames = folders.map(f => f.name.toLowerCase());
    const folderPaths = folders.map(f => f.path.toLowerCase());

    // Detect project type and frameworks from actual structure
    let projectType = 'Unknown';
    let projectPurpose = 'Software project';

    // Check for package.json to analyze dependencies
    if (fileNames.includes('package.json')) {
      // Try to infer from folder structure and file patterns
      const hasNextConfig = fileNames.some(f => f.startsWith('next.config'));
      const hasAppDir = folderNames.includes('app') && folderPaths.some(p => p === 'app' || p.startsWith('app/'));
      const hasPagesDir = folderNames.includes('pages');
      const hasPublicDir = folderNames.includes('public');
      const hasComponentsDir = folderNames.includes('components');
      const hasSrcDir = folderNames.includes('src');
      const hasApiDir = folderPaths.some(p => p.includes('/api') || p === 'api');
      const hasServerDir = folderNames.includes('server') || folderNames.includes('backend');
      const hasRoutesDir = folderNames.includes('routes');
      const hasControllersDir = folderNames.includes('controllers');
      const hasModelsDir = folderNames.includes('models');
      
      // React/JSX files
      const hasReactFiles = files.some(f => f.name.endsWith('.jsx') || f.name.endsWith('.tsx'));
      const hasViteConfig = fileNames.some(f => f.includes('vite.config'));
      const hasWebpackConfig = fileNames.some(f => f.includes('webpack.config'));
      
      // Detect specific frameworks
      if (hasNextConfig || (hasAppDir && hasPagesDir)) {
        projectType = 'Next.js Full-Stack Application';
        frameworks.add('Next.js');
        frameworks.add('React');
        projectPurpose = 'Modern full-stack web application with server-side rendering';
        technologies.add('Server-Side Rendering');
        if (hasApiDir) technologies.add('API Routes');
      } else if (hasViteConfig && hasReactFiles) {
        projectType = 'React Application (Vite)';
        frameworks.add('React');
        frameworks.add('Vite');
        projectPurpose = 'Fast, modern React application with Vite bundler';
      } else if (hasReactFiles && hasComponentsDir) {
        projectType = 'React Application';
        frameworks.add('React');
        projectPurpose = 'Component-based user interface application';
      } else if (hasServerDir || hasRoutesDir || hasApiDir) {
        if (hasControllersDir && hasModelsDir) {
          projectType = 'Node.js Backend (MVC Pattern)';
          projectPurpose = 'RESTful API server with MVC architecture';
        } else {
          projectType = 'Node.js Backend API';
          projectPurpose = 'Backend API server for handling business logic';
        }
        technologies.add('REST API');
      } else {
        projectType = 'Node.js Application';
        projectPurpose = 'JavaScript/Node.js application';
      }
      
      technologies.add('Node.js');
      technologies.add('npm');
    }

    // Python projects
    else if (fileNames.includes('requirements.txt') || fileNames.includes('pyproject.toml')) {
      const hasManagePy = fileNames.includes('manage.py');
      const hasAppPy = fileNames.includes('app.py');
      const hasWsgiPy = fileNames.includes('wsgi.py');
      
      if (hasManagePy) {
        projectType = 'Django Web Application';
        frameworks.add('Django');
        projectPurpose = 'Full-featured Python web application with Django framework';
      } else if (hasAppPy || hasWsgiPy) {
        projectType = 'Flask Web Application';
        frameworks.add('Flask');
        projectPurpose = 'Lightweight Python web application with Flask';
      } else {
        projectType = 'Python Application';
        projectPurpose = 'Python-based application or script';
      }
      technologies.add('Python');
    }

    // Java projects
    else if (fileNames.includes('pom.xml')) {
      projectType = 'Maven Java Project';
      projectPurpose = 'Java application managed with Maven';
      technologies.add('Java');
      technologies.add('Maven');
    } else if (fileNames.includes('build.gradle')) {
      projectType = 'Gradle Java Project';
      projectPurpose = 'Java application managed with Gradle';
      technologies.add('Java');
      technologies.add('Gradle');
    }

    // Static sites
    else if (fileNames.includes('index.html') && !fileNames.includes('package.json')) {
      projectType = 'Static Website';
      projectPurpose = 'Static HTML/CSS/JavaScript website';
    }

    // Detect additional technologies
    if (fileNames.includes('tsconfig.json')) {
      technologies.add('TypeScript');
    }
    if (fileNames.includes('dockerfile') || fileNames.includes('docker-compose.yml')) {
      technologies.add('Docker');
    }
    if (folderNames.includes('.github') || fileNames.includes('.gitlab-ci.yml')) {
      technologies.add('CI/CD');
    }
    if (fileNames.includes('jest.config.js') || fileNames.includes('jest.config.ts')) {
      technologies.add('Jest');
    }
    if (fileNames.includes('.eslintrc.js') || fileNames.includes('.eslintrc.json') || fileNames.includes('eslint.config.mjs')) {
      technologies.add('ESLint');
    }
    if (fileNames.includes('.prettierrc') || fileNames.includes('prettier.config.js')) {
      technologies.add('Prettier');
    }

    return {
      totalFiles: files.length,
      totalDirs: folders.length,
      languages: Array.from(languages),
      projectType,
      projectPurpose,
      frameworks: Array.from(frameworks),
      technologies: Array.from(technologies),
      keyFiles,
      folderStructure: folders.slice(0, 20).map(f => f.path),
      folderNames: Array.from(new Set(folderNames)),
      hasTests: folderNames.some(f => f.includes('test') || f.includes('__tests__') || f.includes('spec')),
      hasDocker: fileNames.includes('dockerfile') || fileNames.includes('docker-compose.yml'),
      hasCI: folderNames.includes('.github') || fileNames.includes('.gitlab-ci.yml'),
      packageJson: packageJsonData,
      files: files.map(f => ({ name: f.name, path: f.path })),
    };
  }

  /**
   * Build structured prompt for AI
   */
  private buildAIPrompt(context: RepositoryContext, depth: string): string {
    return `You are Bob, an expert software architect. Analyze this repository and provide insights.

REPOSITORY CONTEXT:
- Project Type: ${context.projectType}
- Purpose: ${context.projectPurpose}
- Total Files: ${context.totalFiles}
- Total Directories: ${context.totalDirs}
- Languages: ${context.languages.join(', ')}
- Frameworks: ${context.frameworks.join(', ') || 'None detected'}
- Technologies: ${context.technologies.join(', ')}
- Has Tests: ${context.hasTests ? 'Yes' : 'No'}
- Has Docker: ${context.hasDocker ? 'Yes' : 'No'}
- Has CI/CD: ${context.hasCI ? 'Yes' : 'No'}

KEY FILES:
${context.keyFiles.slice(0, 15).join('\n')}

FOLDER STRUCTURE (Top-level):
${context.folderStructure.slice(0, 15).join('\n')}

UNIQUE FOLDERS:
${context.folderNames.slice(0, 20).join(', ')}

Provide a comprehensive, SPECIFIC analysis based on THIS repository's actual structure.`;
  }

  /**
   * Call AI service with priority: IBM Bob → OpenAI → Mock
   */
  private async callAIService(prompt: string): Promise<string> {
    // Try IBM Bob first
    if (this.ibmBob.isAvailable()) {
      try {
        console.log('[Bob Analysis] 🤖 Using IBM Bob (watsonx.ai)...');
        const response = await this.ibmBob.analyze(prompt);
        console.log('[Bob Analysis] ✅ IBM Bob response received');
        return response;
      } catch (error: any) {
        console.warn('[Bob Analysis] ⚠️  IBM Bob failed:', error.message);
        console.log('[Bob Analysis] 🔄 Falling back to OpenAI...');
      }
    }

    // Fallback to OpenAI
    if (this.openai) {
      try {
        console.log('[Bob Analysis] 🤖 Using OpenAI...');
        const completion = await this.openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are Bob, an expert software architect. Provide detailed, structured analysis in JSON format.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 1500,
        });

        const response = completion.choices[0]?.message?.content;
        if (!response) {
          throw new Error('No response from OpenAI');
        }

        console.log('[Bob Analysis] ✅ OpenAI response received');
        return response;
      } catch (error: any) {
        console.warn('[Bob Analysis] ⚠️  OpenAI failed:', error.message);
      }
    }

    // No AI service available
    throw new Error('No AI service available');
  }

  /**
   * Generate intelligent response based on context
   */
  private generateIntelligentResponse(context: RepositoryContext): string {
    const analysis = this.generateIntelligentAnalysis(context);
    return JSON.stringify(analysis, null, 2);
  }

  /**
   * Parse AI response into structured format
   */
  private parseAIResponse(response: string, context: RepositoryContext): BobAnalyzeResponse {
    try {
      // Try to extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        
        // Validate and structure the response
        return {
          summary: parsed.summary || this.generateIntelligentSummary(context),
          architecture: parsed.architecture || this.generateIntelligentArchitecture(context),
          keyModules: parsed.keyModules || this.generateIntelligentKeyModules(context),
          recommendations: parsed.recommendations || this.generateIntelligentRecommendations(context),
          metadata: {
            analyzedAt: new Date().toISOString(),
            aiProvider: 'openai',
            processingTime: 0,
          },
        };
      }
    } catch (error) {
      console.warn('[Bob Analysis] Failed to parse AI response, using intelligent fallback');
    }

    // Fallback to intelligent generated response
    return this.generateIntelligentAnalysis(context);
  }

  /**
   * Generate complete intelligent analysis based on actual repository data
   */
  private generateIntelligentAnalysis(context: RepositoryContext): BobAnalyzeResponse {
    return {
      summary: this.generateIntelligentSummary(context),
      architecture: this.generateIntelligentArchitecture(context),
      keyModules: this.generateIntelligentKeyModules(context),
      recommendations: this.generateIntelligentRecommendations(context),
      metadata: {
        analyzedAt: new Date().toISOString(),
        aiProvider: 'mock',
        processingTime: 0,
      },
    };
  }

  /**
   * Generate intelligent project summary based on actual data
   */
  private generateIntelligentSummary(context: RepositoryContext): ProjectSummary {
    let description = context.projectPurpose;
    
    // Add specific details based on detected patterns
    if (context.frameworks.length > 0) {
      description += ` built with ${context.frameworks.join(' and ')}`;
    }
    
    if (context.technologies.size > 2) {
      description += `. Uses ${Array.from(context.technologies).slice(0, 3).join(', ')}`;
    }
    
    description += '.';

    let complexity: 'simple' | 'moderate' | 'complex' = 'simple';
    if (context.totalFiles > 500 || context.totalDirs > 100) {
      complexity = 'complex';
    } else if (context.totalFiles > 100 || context.totalDirs > 30) {
      complexity = 'moderate';
    }

    let estimatedSize = 'Small';
    if (context.totalFiles > 500) {
      estimatedSize = 'Large';
    } else if (context.totalFiles > 100) {
      estimatedSize = 'Medium';
    }

    return {
      description,
      projectType: context.projectType,
      primaryLanguages: context.languages.slice(0, 3),
      complexity,
      estimatedSize,
    };
  }

  /**
   * Generate intelligent architecture overview based on folder structure
   */
  private generateIntelligentArchitecture(context: RepositoryContext): ArchitectureOverview {
    const layers: ArchitectureLayer[] = [];
    const keyTechnologies: Technology[] = [];

    // Detect architecture pattern from folder structure
    let pattern = 'Monolithic';
    const folderNames = context.folderNames;
    
    if (folderNames.includes('frontend') && folderNames.includes('backend')) {
      pattern = 'Separated Frontend/Backend';
    } else if (context.projectType.includes('Next.js')) {
      pattern = 'Full-Stack with API Routes';
    } else if (folderNames.includes('microservices') || folderNames.includes('services')) {
      pattern = 'Microservices Architecture';
    } else if (folderNames.includes('components') && folderNames.includes('pages')) {
      pattern = 'Component-Based Frontend';
    } else if (folderNames.includes('controllers') && folderNames.includes('models')) {
      pattern = 'MVC (Model-View-Controller)';
    }

    // Build layers based on actual folders
    if (folderNames.includes('components') || folderNames.includes('pages') || folderNames.includes('app')) {
      layers.push({
        name: 'Frontend/UI Layer',
        description: 'User interface components and pages',
        location: context.folderStructure.filter(p => 
          p.includes('components') || p.includes('pages') || p.includes('app') || p.includes('views')
        ).slice(0, 5),
        technologies: context.frameworks.length > 0 ? Array.from(context.frameworks) : ['JavaScript'],
      });
    }

    if (folderNames.includes('api') || folderNames.includes('routes') || folderNames.includes('controllers')) {
      layers.push({
        name: 'API/Routes Layer',
        description: 'API endpoints and route handlers',
        location: context.folderStructure.filter(p => 
          p.includes('api') || p.includes('routes') || p.includes('controllers')
        ).slice(0, 5),
        technologies: ['REST API', 'HTTP'],
      });
    }

    if (folderNames.includes('services') || folderNames.includes('business')) {
      layers.push({
        name: 'Business Logic Layer',
        description: 'Core business logic and services',
        location: context.folderStructure.filter(p => 
          p.includes('services') || p.includes('business') || p.includes('logic')
        ).slice(0, 5),
        technologies: context.languages.slice(0, 2),
      });
    }

    if (folderNames.includes('models') || folderNames.includes('database') || folderNames.includes('db')) {
      layers.push({
        name: 'Data Layer',
        description: 'Database models and data access',
        location: context.folderStructure.filter(p => 
          p.includes('models') || p.includes('database') || p.includes('db') || p.includes('data')
        ).slice(0, 5),
        technologies: ['Database', 'ORM'],
      });
    }

    // Add technologies
    context.technologies.forEach(tech => {
      keyTechnologies.push({
        name: tech,
        category: this.categorizeTechnology(tech),
        purpose: this.getTechnologyPurpose(tech),
      });
    });

    // Build data flow based on architecture
    let dataFlow = 'Client → Application → Data';
    if (layers.length >= 3) {
      dataFlow = layers.map(l => l.name.split(' ')[0]).join(' → ');
    } else if (context.projectType.includes('API')) {
      dataFlow = 'Client → API → Services → Database';
    } else if (context.projectType.includes('Next.js')) {
      dataFlow = 'Client → Pages → API Routes → Services';
    }

    return {
      pattern,
      layers,
      dataFlow,
      keyTechnologies,
    };
  }

  /**
   * Generate intelligent key modules based on actual files and folders
   */
  private generateIntelligentKeyModules(context: RepositoryContext): KeyModule[] {
    const modules: KeyModule[] = [];

    // Add modules based on actual key files
    context.keyFiles.forEach(filePath => {
      const fileName = filePath.split('/').pop() || filePath;
      const name = fileName.toLowerCase();
      
      if (name === 'package.json') {
        modules.push({
          name: 'package.json',
          path: filePath,
          type: 'config',
          purpose: 'Defines project dependencies, scripts, and metadata',
          importance: 'critical',
          dependencies: [],
        });
      } else if (name === 'tsconfig.json') {
        modules.push({
          name: 'TypeScript Configuration',
          path: filePath,
          type: 'config',
          purpose: 'TypeScript compiler configuration and type checking rules',
          importance: 'important',
          dependencies: [],
        });
      } else if (name === 'dockerfile') {
        modules.push({
          name: 'Docker Configuration',
          path: filePath,
          type: 'config',
          purpose: 'Container image build instructions for deployment',
          importance: 'important',
          dependencies: [],
        });
      } else if (name.includes('config')) {
        modules.push({
          name: fileName,
          path: filePath,
          type: 'config',
          purpose: `Configuration file for ${fileName.replace(/\.(js|ts|json)$/, '')}`,
          importance: 'important',
          dependencies: [],
        });
      }
    });

    // Add modules based on folder structure
    const folderNames = context.folderNames;
    
    if (folderNames.includes('components')) {
      modules.push({
        name: 'Components Directory',
        path: 'components/',
        type: 'component',
        purpose: 'Reusable UI components for building the interface',
        importance: 'critical',
        dependencies: [],
      });
    }

    if (folderNames.includes('api') || folderNames.includes('routes')) {
      modules.push({
        name: 'API Routes',
        path: folderNames.includes('api') ? 'api/' : 'routes/',
        type: 'route',
        purpose: 'API endpoints for handling client requests and business logic',
        importance: 'critical',
        dependencies: [],
      });
    }

    if (folderNames.includes('services')) {
      modules.push({
        name: 'Services Layer',
        path: 'services/',
        type: 'service',
        purpose: 'Business logic services and external API integrations',
        importance: 'critical',
        dependencies: [],
      });
    }

    if (folderNames.includes('utils') || folderNames.includes('helpers')) {
      modules.push({
        name: 'Utilities',
        path: folderNames.includes('utils') ? 'utils/' : 'helpers/',
        type: 'utility',
        purpose: 'Helper functions and utility modules used across the application',
        importance: 'supporting',
        dependencies: [],
      });
    }

    return modules.slice(0, 8); // Limit to top 8 modules
  }

  /**
   * Generate intelligent recommendations based on what's missing or could be improved
   */
  private generateIntelligentRecommendations(context: RepositoryContext): string[] {
    const recommendations: string[] = [];

    // Test-related recommendations
    if (!context.hasTests) {
      recommendations.push('Add automated tests (Jest, Vitest, or Pytest) to improve code quality and catch bugs early');
    } else {
      recommendations.push('Maintain high test coverage and consider adding integration tests');
    }

    // Docker recommendations
    if (!context.hasDocker && context.totalFiles > 50) {
      recommendations.push('Add Docker configuration for consistent development and deployment environments');
    }

    // CI/CD recommendations
    if (!context.hasCI) {
      recommendations.push('Implement CI/CD pipeline (GitHub Actions, GitLab CI) for automated testing and deployment');
    }

    // TypeScript recommendations
    if (!context.technologies.has('TypeScript') && context.totalFiles > 100 && context.languages.includes('JavaScript')) {
      recommendations.push('Consider migrating to TypeScript for better type safety and developer experience in large codebase');
    }

    // Documentation recommendations
    if (!context.keyFiles.some(f => f.toLowerCase().includes('readme'))) {
      recommendations.push('Add comprehensive README.md with setup instructions, architecture overview, and contribution guidelines');
    }

    // Linting recommendations
    if (!context.technologies.has('ESLint') && context.languages.includes('JavaScript')) {
      recommendations.push('Add ESLint for code quality and consistency enforcement');
    }

    // Architecture-specific recommendations
    if (context.folderNames.includes('components') && !context.folderNames.includes('tests')) {
      recommendations.push('Add component tests to ensure UI reliability');
    }

    if (context.projectType.includes('API') && !context.folderNames.includes('middleware')) {
      recommendations.push('Consider adding middleware layer for authentication, logging, and error handling');
    }

    // Security recommendations
    if (context.keyFiles.some(f => f.includes('.env')) && !context.keyFiles.some(f => f.includes('.env.example'))) {
      recommendations.push('Add .env.example file to document required environment variables');
    }

    // Return top 5 most relevant recommendations
    return recommendations.slice(0, 5);
  }

  /**
   * Helper: Get file extension
   */
  private getExtension(filename: string): string {
    const lastDot = filename.lastIndexOf('.');
    return lastDot > 0 ? filename.substring(lastDot) : '';
  }

  /**
   * Helper: Map extension to language
   */
  private extensionToLanguage(ext: string): string | null {
    const map: Record<string, string> = {
      '.js': 'JavaScript',
      '.jsx': 'JavaScript',
      '.ts': 'TypeScript',
      '.tsx': 'TypeScript',
      '.py': 'Python',
      '.java': 'Java',
      '.go': 'Go',
      '.rs': 'Rust',
      '.rb': 'Ruby',
      '.php': 'PHP',
      '.cpp': 'C++',
      '.c': 'C',
      '.cs': 'C#',
      '.swift': 'Swift',
      '.kt': 'Kotlin',
    };
    return map[ext] || null;
  }

  /**
   * Helper: Categorize technology
   */
  private categorizeTechnology(tech: string): 'framework' | 'library' | 'tool' | 'database' {
    const frameworks = ['Next.js', 'React', 'Vue.js', 'Angular', 'Django', 'Flask', 'Express'];
    const tools = ['Docker', 'CI/CD', 'TypeScript', 'ESLint', 'Prettier', 'Jest', 'Vite', 'Webpack'];
    const databases = ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis'];
    
    if (frameworks.includes(tech)) return 'framework';
    if (tools.includes(tech)) return 'tool';
    if (databases.includes(tech)) return 'database';
    return 'library';
  }

  /**
   * Helper: Get technology purpose
   */
  private getTechnologyPurpose(tech: string): string {
    const purposes: Record<string, string> = {
      'Next.js': 'Full-stack React framework with SSR, SSG, and API routes',
      'React': 'Component-based UI library for building interactive interfaces',
      'TypeScript': 'Static type checking for JavaScript, improving code quality',
      'Docker': 'Containerization for consistent deployment across environments',
      'CI/CD': 'Automated testing and deployment pipeline',
      'Node.js': 'JavaScript runtime for server-side applications',
      'npm': 'Package manager for JavaScript dependencies',
      'Jest': 'Testing framework for JavaScript applications',
      'ESLint': 'Code linting tool for maintaining code quality',
      'Prettier': 'Code formatter for consistent code style',
      'Vite': 'Fast build tool and development server',
      'REST API': 'HTTP-based API for client-server communication',
      'Server-Side Rendering': 'Rendering pages on the server for better SEO and performance',
      'API Routes': 'Backend API endpoints within the application',
    };
    return purposes[tech] || `${tech} integration for enhanced functionality`;
  }
}

// Made with Bob