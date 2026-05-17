// Intelligent Repository Chat Assistant
// Analyzes repository structure and provides contextual answers

interface RepoAnalysis {
  // Configuration files
  hasPackageJson: boolean;
  hasTsConfig: boolean;
  hasNextConfig: boolean;
  hasViteConfig: boolean;
  hasWebpackConfig: boolean;
  hasEslintConfig: boolean;
  hasPrettierConfig: boolean;
  hasBabelConfig: boolean;
  
  // Documentation
  hasReadme: boolean;
  hasChangelog: boolean;
  hasLicense: boolean;
  hasContributing: boolean;
  
  // Build/Deploy
  hasDockerfile: boolean;
  hasDockerCompose: boolean;
  hasGithubActions: boolean;
  hasVercelConfig: boolean;
  hasNetlifyConfig: boolean;
  
  // Testing
  hasTests: boolean;
  hasJestConfig: boolean;
  hasCypressConfig: boolean;
  
  // Version Control
  hasGitignore: boolean;
  hasGitAttributes: boolean;
  
  // Language-specific
  hasPyFiles: boolean;
  hasGoFiles: boolean;
  hasJavaFiles: boolean;
  hasRustFiles: boolean;
  hasPhpFiles: boolean;
  hasRubyFiles: boolean;
  
  // Framework indicators
  hasReactFiles: boolean;
  hasVueFiles: boolean;
  hasAngularFiles: boolean;
  hasSvelteFiles: boolean;
  
  // Backend frameworks
  hasExpressIndicators: boolean;
  hasFastifyIndicators: boolean;
  hasDjangoIndicators: boolean;
  hasFlaskIndicators: boolean;
  
  // Database
  hasPrismaSchema: boolean;
  hasSequelizeConfig: boolean;
  hasMongooseModels: boolean;
  
  // Stats
  totalFiles: number;
  totalDirs: number;
  fileTypes: Map<string, number>;
  directories: Map<string, any>;
  files: any[];
  configFiles: any[];
  sourceFiles: any[];
  mainLanguage: string;
  frameworks: string[];
  technologies: string[];
}

// Deep repository analysis
export function analyzeRepository(repoData: any[]): RepoAnalysis {
  const fileTypes = new Map<string, number>();
  const directories = new Map<string, any>();
  const files: any[] = [];
  const configFiles: any[] = [];
  const sourceFiles: any[] = [];
  
  const analysis: RepoAnalysis = {
    hasPackageJson: false,
    hasTsConfig: false,
    hasNextConfig: false,
    hasViteConfig: false,
    hasWebpackConfig: false,
    hasEslintConfig: false,
    hasPrettierConfig: false,
    hasBabelConfig: false,
    hasReadme: false,
    hasChangelog: false,
    hasLicense: false,
    hasContributing: false,
    hasDockerfile: false,
    hasDockerCompose: false,
    hasGithubActions: false,
    hasVercelConfig: false,
    hasNetlifyConfig: false,
    hasTests: false,
    hasJestConfig: false,
    hasCypressConfig: false,
    hasGitignore: false,
    hasGitAttributes: false,
    hasPyFiles: false,
    hasGoFiles: false,
    hasJavaFiles: false,
    hasRustFiles: false,
    hasPhpFiles: false,
    hasRubyFiles: false,
    hasReactFiles: false,
    hasVueFiles: false,
    hasAngularFiles: false,
    hasSvelteFiles: false,
    hasExpressIndicators: false,
    hasFastifyIndicators: false,
    hasDjangoIndicators: false,
    hasFlaskIndicators: false,
    hasPrismaSchema: false,
    hasSequelizeConfig: false,
    hasMongooseModels: false,
    totalFiles: 0,
    totalDirs: 0,
    fileTypes,
    directories,
    files,
    configFiles,
    sourceFiles,
    mainLanguage: 'Unknown',
    frameworks: [],
    technologies: [],
  };

  // Traverse repository structure
  function traverse(items: any[]) {
    items?.forEach(item => {
      const name = item.name?.toLowerCase() || '';
      const path = item.path?.toLowerCase() || '';
      const ext = name.split('.').pop();
      
      if (item.type === 'file') {
        analysis.totalFiles++;
        files.push(item);
        
        if (ext) {
          fileTypes.set(ext, (fileTypes.get(ext) || 0) + 1);
        }
        
        // Detect configuration files
        if (name === 'package.json') { analysis.hasPackageJson = true; configFiles.push(item); }
        if (name === 'tsconfig.json') analysis.hasTsConfig = true;
        if (name.includes('next.config')) analysis.hasNextConfig = true;
        if (name.includes('vite.config')) analysis.hasViteConfig = true;
        if (name.includes('webpack.config')) analysis.hasWebpackConfig = true;
        if (name.includes('eslint')) analysis.hasEslintConfig = true;
        if (name.includes('prettier')) analysis.hasPrettierConfig = true;
        if (name.includes('babel')) analysis.hasBabelConfig = true;
        if (name.includes('jest.config')) analysis.hasJestConfig = true;
        if (name.includes('cypress')) analysis.hasCypressConfig = true;
        
        // Documentation
        if (name.includes('readme')) analysis.hasReadme = true;
        if (name.includes('changelog')) analysis.hasChangelog = true;
        if (name.includes('license')) analysis.hasLicense = true;
        if (name.includes('contributing')) analysis.hasContributing = true;
        
        // Build/Deploy
        if (name === 'dockerfile') analysis.hasDockerfile = true;
        if (name.includes('docker-compose')) analysis.hasDockerCompose = true;
        if (name.includes('vercel.json')) analysis.hasVercelConfig = true;
        if (name.includes('netlify')) analysis.hasNetlifyConfig = true;
        
        // Version Control
        if (name === '.gitignore') analysis.hasGitignore = true;
        if (name === '.gitattributes') analysis.hasGitAttributes = true;
        
        // Testing
        if (name.includes('test') || name.includes('spec') || name.includes('__tests__')) {
          analysis.hasTests = true;
        }
        
        // Languages
        if (ext === 'py') analysis.hasPyFiles = true;
        if (ext === 'go') analysis.hasGoFiles = true;
        if (ext === 'java') analysis.hasJavaFiles = true;
        if (ext === 'rs') analysis.hasRustFiles = true;
        if (ext === 'php') analysis.hasPhpFiles = true;
        if (ext === 'rb') analysis.hasRubyFiles = true;
        
        // Frameworks
        if (ext === 'jsx' || ext === 'tsx') { analysis.hasReactFiles = true; sourceFiles.push(item); }
        if (ext === 'vue') analysis.hasVueFiles = true;
        if (ext === 'svelte') analysis.hasSvelteFiles = true;
        
        // Backend frameworks
        if (path.includes('express') || name.includes('express')) analysis.hasExpressIndicators = true;
        if (path.includes('fastify')) analysis.hasFastifyIndicators = true;
        if (name.includes('manage.py') || name.includes('wsgi')) analysis.hasDjangoIndicators = true;
        if (name.includes('app.py') && analysis.hasPyFiles) analysis.hasFlaskIndicators = true;
        
        // Database
        if (name.includes('schema.prisma')) analysis.hasPrismaSchema = true;
        if (name.includes('sequelize')) analysis.hasSequelizeConfig = true;
        if (path.includes('models') && name.includes('mongoose')) analysis.hasMongooseModels = true;
        
        // Source files
        if (['ts', 'tsx', 'js', 'jsx', 'py', 'go', 'java', 'rs'].includes(ext || '')) {
          sourceFiles.push(item);
        }
      } else if (item.type === 'dir') {
        analysis.totalDirs++;
        directories.set(item.name, {
          path: item.path,
          children: item.children?.length || 0,
        });
        
        // Check for GitHub Actions
        if (name === '.github' && item.children) {
          const hasWorkflows = item.children.some((child: any) => 
            child.name?.toLowerCase() === 'workflows'
          );
          if (hasWorkflows) analysis.hasGithubActions = true;
        }
        
        // Recurse
        if (item.children) {
          traverse(item.children);
        }
      }
    });
  }
  
  traverse(repoData);

  // Determine main language and frameworks
  if (analysis.hasNextConfig) {
    analysis.mainLanguage = 'Next.js/React';
    analysis.frameworks.push('Next.js', 'React');
  } else if (analysis.hasViteConfig && analysis.hasReactFiles) {
    analysis.mainLanguage = 'React (Vite)';
    analysis.frameworks.push('React', 'Vite');
  } else if (analysis.hasReactFiles) {
    analysis.mainLanguage = 'React';
    analysis.frameworks.push('React');
  } else if (analysis.hasVueFiles) {
    analysis.mainLanguage = 'Vue.js';
    analysis.frameworks.push('Vue.js');
  } else if (analysis.hasSvelteFiles) {
    analysis.mainLanguage = 'Svelte';
    analysis.frameworks.push('Svelte');
  } else if (analysis.hasTsConfig && analysis.hasPackageJson) {
    analysis.mainLanguage = 'TypeScript';
  } else if (analysis.hasPackageJson) {
    analysis.mainLanguage = 'JavaScript/Node.js';
  } else if (analysis.hasPyFiles) {
    analysis.mainLanguage = 'Python';
    if (analysis.hasDjangoIndicators) analysis.frameworks.push('Django');
    if (analysis.hasFlaskIndicators) analysis.frameworks.push('Flask');
  } else if (analysis.hasGoFiles) {
    analysis.mainLanguage = 'Go';
  } else if (analysis.hasJavaFiles) {
    analysis.mainLanguage = 'Java';
  } else if (analysis.hasRustFiles) {
    analysis.mainLanguage = 'Rust';
  }
  
  // Detect technologies
  if (analysis.hasTsConfig) analysis.technologies.push('TypeScript');
  if (analysis.hasDockerfile) analysis.technologies.push('Docker');
  if (analysis.hasGithubActions) analysis.technologies.push('GitHub Actions');
  if (analysis.hasPrismaSchema) analysis.technologies.push('Prisma ORM');
  if (analysis.hasExpressIndicators) analysis.technologies.push('Express.js');
  if (analysis.hasEslintConfig) analysis.technologies.push('ESLint');
  if (analysis.hasPrettierConfig) analysis.technologies.push('Prettier');

  return analysis;
}

// Helper to match question intent
function matchesIntent(question: string, keywords: string[]): boolean {
  return keywords.some(keyword => question.includes(keyword));
}

// Find specific folder in repository
function findFolder(repoData: any[], folderName: string): any | null {
  function search(items: any[]): any | null {
    for (const item of items) {
      if (item.type === 'dir' && item.name.toLowerCase().includes(folderName.toLowerCase())) {
        return item;
      }
      if (item.children) {
        const found = search(item.children);
        if (found) return found;
      }
    }
    return null;
  }
  return search(repoData);
}

// Generate intelligent response based on question
export function generateIntelligentResponse(question: string, repoData: any[]): string {
  console.log('🧠 Generating intelligent response...');
  
  const analysis = analyzeRepository(repoData);
  const questionLower = question.toLowerCase();
  
  // Project purpose/description
  if (matchesIntent(questionLower, ['what', 'project', 'do', 'purpose', 'about'])) {
    return generateProjectPurposeResponse(analysis);
  }
  
  // Folder explanation
  if (matchesIntent(questionLower, ['folder', 'directory', 'explain'])) {
    return generateFolderExplanationResponse(analysis, repoData, question);
  }
  
  // Technology stack
  if (matchesIntent(questionLower, ['technolog', 'stack', 'built', 'framework', 'language'])) {
    return generateTechnologyStackResponse(analysis);
  }
  
  // How to run
  if (matchesIntent(questionLower, ['how', 'run', 'start', 'setup', 'install'])) {
    return generateHowToRunResponse(analysis);
  }
  
  // Testing
  if (matchesIntent(questionLower, ['test', 'testing'])) {
    return generateTestingResponse(analysis);
  }
  
  // Structure
  if (matchesIntent(questionLower, ['structure', 'organiz', 'architect'])) {
    return generateStructureResponse(analysis);
  }
  
  // Deployment
  if (matchesIntent(questionLower, ['deploy', 'production', 'hosting'])) {
    return generateDeploymentResponse(analysis);
  }
  
  // Improvements
  if (matchesIntent(questionLower, ['improve', 'better', 'suggest'])) {
    return generateImprovementResponse(analysis);
  }
  
  // Default: comprehensive overview
  return generateComprehensiveResponse(analysis);
}

// Response generators
function generateProjectPurposeResponse(analysis: RepoAnalysis): string {
  let response = `## 🎯 Project Analysis\n\n`;
  
  response += `This is a **${analysis.mainLanguage}** project`;
  
  if (analysis.frameworks.length > 0) {
    response += ` built with **${analysis.frameworks.join(' and ')}**`;
  }
  
  response += `.\n\n`;
  
  // Infer purpose from structure
  if (analysis.hasNextConfig) {
    response += `### Purpose\nThis appears to be a **web application** using Next.js, which suggests it's likely:\n`;
    response += `- A full-stack web app with both frontend and backend\n`;
    response += `- Optimized for SEO with server-side rendering\n`;
    response += `- Production-ready with built-in optimizations\n\n`;
  } else if (analysis.hasReactFiles && !analysis.hasNextConfig) {
    response += `### Purpose\nThis is a **React application**, likely:\n`;
    response += `- A single-page application (SPA)\n`;
    response += `- A component library or UI toolkit\n`;
    response += `- A frontend for a larger system\n\n`;
  } else if (analysis.hasExpressIndicators) {
    response += `### Purpose\nThis appears to be a **backend API** using Express.js:\n`;
    response += `- RESTful API server\n`;
    response += `- Microservice architecture\n`;
    response += `- Backend for a web/mobile app\n\n`;
  } else if (analysis.hasPyFiles) {
    if (analysis.hasDjangoIndicators) {
      response += `### Purpose\nThis is a **Django web application**:\n`;
      response += `- Full-featured web framework\n`;
      response += `- Database-driven application\n`;
      response += `- Admin interface included\n\n`;
    } else if (analysis.hasFlaskIndicators) {
      response += `### Purpose\nThis is a **Flask application**:\n`;
      response += `- Lightweight web framework\n`;
      response += `- API or microservice\n`;
      response += `- Flexible and minimal\n\n`;
    } else {
      response += `### Purpose\nThis is a **Python project**, possibly:\n`;
      response += `- Data science/ML project\n`;
      response += `- Automation scripts\n`;
      response += `- CLI tool\n\n`;
    }
  }
  
  response += `### Repository Stats\n`;
  response += `- **Files:** ${analysis.totalFiles}\n`;
  response += `- **Directories:** ${analysis.totalDirs}\n`;
  response += `- **File Types:** ${analysis.fileTypes.size} different extensions\n`;
  
  return response;
}

function generateFolderExplanationResponse(analysis: RepoAnalysis, repoData: any[], question: string): string {
  // Extract folder name from question
  const words = question.toLowerCase().split(' ');
  const folderKeywords = ['src', 'components', 'pages', 'app', 'lib', 'utils', 'public', 'api', 'models', 'views', 'controllers'];
  const mentionedFolder = words.find(word => folderKeywords.includes(word));
  
  let response = `## 📁 Folder Structure\n\n`;
  
  if (mentionedFolder) {
    const folder = findFolder(repoData, mentionedFolder);
    if (folder) {
      response += `### \`${folder.name}/\` Directory\n\n`;
      response += `This folder contains ${folder.children?.length || 0} items.\n\n`;
      
      // Explain based on common patterns
      if (mentionedFolder === 'src') {
        response += `**Purpose:** Main source code directory\n`;
        response += `- Contains the core application logic\n`;
        response += `- Organized by feature or component type\n`;
      } else if (mentionedFolder === 'components') {
        response += `**Purpose:** Reusable UI components\n`;
        response += `- React/Vue/Svelte components\n`;
        response += `- Building blocks of the UI\n`;
      } else if (mentionedFolder === 'pages' || mentionedFolder === 'app') {
        response += `**Purpose:** Application routes/pages\n`;
        response += `- Each file represents a route\n`;
        response += `- File-based routing system\n`;
      } else if (mentionedFolder === 'api') {
        response += `**Purpose:** API endpoints\n`;
        response += `- Backend routes and handlers\n`;
        response += `- RESTful API implementation\n`;
      } else if (mentionedFolder === 'lib' || mentionedFolder === 'utils') {
        response += `**Purpose:** Utility functions and helpers\n`;
        response += `- Shared code across the app\n`;
        response += `- Helper functions and utilities\n`;
      } else if (mentionedFolder === 'public') {
        response += `**Purpose:** Static assets\n`;
        response += `- Images, fonts, icons\n`;
        response += `- Publicly accessible files\n`;
      }
      
      return response;
    }
  }
  
  // General folder explanation
  response += `### Key Directories\n\n`;
  const topDirs = Array.from(analysis.directories.keys()).slice(0, 8);
  topDirs.forEach(dir => {
    response += `- **\`${dir}/\`**`;
    
    // Add context based on common names
    if (dir.includes('src')) response += ` - Source code`;
    else if (dir.includes('test')) response += ` - Test files`;
    else if (dir.includes('doc')) response += ` - Documentation`;
    else if (dir.includes('public') || dir.includes('static')) response += ` - Static assets`;
    else if (dir.includes('component')) response += ` - UI components`;
    else if (dir.includes('page')) response += ` - Application pages`;
    else if (dir.includes('api')) response += ` - API routes`;
    else if (dir.includes('lib') || dir.includes('util')) response += ` - Utilities`;
    else if (dir.includes('config')) response += ` - Configuration`;
    else if (dir.includes('model')) response += ` - Data models`;
    
    response += `\n`;
  });
  
  return response;
}

function generateTechnologyStackResponse(analysis: RepoAnalysis): string {
  let response = `## 🛠️ Technology Stack\n\n`;
  
  response += `### Primary Language\n**${analysis.mainLanguage}**\n\n`;
  
  if (analysis.frameworks.length > 0) {
    response += `### Frameworks\n`;
    analysis.frameworks.forEach(fw => response += `- ${fw}\n`);
    response += `\n`;
  }
  
  if (analysis.technologies.length > 0) {
    response += `### Technologies & Tools\n`;
    analysis.technologies.forEach(tech => response += `- ${tech}\n`);
    response += `\n`;
  }
  
  // Build tools
  response += `### Build & Development\n`;
  if (analysis.hasPackageJson) response += `- npm/yarn (Package management)\n`;
  if (analysis.hasWebpackConfig) response += `- Webpack (Module bundler)\n`;
  if (analysis.hasViteConfig) response += `- Vite (Build tool)\n`;
  if (analysis.hasBabelConfig) response += `- Babel (JavaScript compiler)\n`;
  
  // Quality tools
  if (analysis.hasEslintConfig || analysis.hasPrettierConfig) {
    response += `\n### Code Quality\n`;
    if (analysis.hasEslintConfig) response += `- ESLint (Linting)\n`;
    if (analysis.hasPrettierConfig) response += `- Prettier (Formatting)\n`;
  }
  
  // Testing
  if (analysis.hasTests) {
    response += `\n### Testing\n`;
    if (analysis.hasJestConfig) response += `- Jest (Unit testing)\n`;
    if (analysis.hasCypressConfig) response += `- Cypress (E2E testing)\n`;
    if (!analysis.hasJestConfig && !analysis.hasCypressConfig) response += `- Test framework detected\n`;
  }
  
  return response;
}

function generateHowToRunResponse(analysis: RepoAnalysis): string {
  let response = `## 🚀 How to Run This Project\n\n`;
  
  if (analysis.hasPackageJson) {
    response += `### Node.js Project\n\n`;
    response += `**1. Install Dependencies**\n\`\`\`bash\nnpm install\n# or\nyarn install\n\`\`\`\n\n`;
    response += `**2. Run Development Server**\n\`\`\`bash\nnpm run dev\n# or\nyarn dev\n\`\`\`\n\n`;
    response += `**3. Build for Production**\n\`\`\`bash\nnpm run build\n# or\nyarn build\n\`\`\`\n\n`;
    
    if (analysis.hasNextConfig) {
      response += `**4. Start Production Server**\n\`\`\`bash\nnpm start\n# or\nyarn start\n\`\`\`\n\n`;
    }
  }
  
  if (analysis.hasPyFiles) {
    response += `### Python Project\n\n`;
    response += `**1. Create Virtual Environment**\n\`\`\`bash\npython -m venv venv\n\`\`\`\n\n`;
    response += `**2. Activate Environment**\n\`\`\`bash\n# Unix/Mac\nsource venv/bin/activate\n\n# Windows\nvenv\\Scripts\\activate\n\`\`\`\n\n`;
    response += `**3. Install Dependencies**\n\`\`\`bash\npip install -r requirements.txt\n\`\`\`\n\n`;
    
    if (analysis.hasDjangoIndicators) {
      response += `**4. Run Django Server**\n\`\`\`bash\npython manage.py runserver\n\`\`\`\n\n`;
    } else if (analysis.hasFlaskIndicators) {
      response += `**4. Run Flask App**\n\`\`\`bash\nflask run\n# or\npython app.py\n\`\`\`\n\n`;
    }
  }
  
  if (analysis.hasDockerfile) {
    response += `### Using Docker\n\n`;
    response += `**1. Build Image**\n\`\`\`bash\ndocker build -t app .\n\`\`\`\n\n`;
    response += `**2. Run Container**\n\`\`\`bash\ndocker run -p 3000:3000 app\n\`\`\`\n\n`;
    
    if (analysis.hasDockerCompose) {
      response += `**Or use Docker Compose**\n\`\`\`bash\ndocker-compose up\n\`\`\`\n\n`;
    }
  }
  
  return response;
}

function generateTestingResponse(analysis: RepoAnalysis): string {
  let response = `## ✅ Testing\n\n`;
  
  if (analysis.hasTests) {
    response += `This project includes test files.\n\n`;
    response += `### Run Tests\n`;
    
    if (analysis.hasJestConfig) {
      response += `\`\`\`bash\nnpm test\n# or\nyarn test\n\`\`\`\n\n`;
      response += `**Watch Mode:**\n\`\`\`bash\nnpm test -- --watch\n\`\`\`\n\n`;
      response += `**Coverage:**\n\`\`\`bash\nnpm test -- --coverage\n\`\`\`\n\n`;
    } else if (analysis.hasCypressConfig) {
      response += `\`\`\`bash\nnpx cypress open\n# or\nnpx cypress run\n\`\`\`\n\n`;
    } else {
      response += `\`\`\`bash\nnpm test\n\`\`\`\n\n`;
    }
  } else {
    response += `⚠️ No test files detected in the repository.\n\n`;
    response += `### Recommendations\n`;
    response += `Consider adding tests using:\n`;
    if (analysis.hasPackageJson) {
      response += `- **Jest** - Popular testing framework for JavaScript\n`;
      response += `- **React Testing Library** - For React components\n`;
      response += `- **Cypress** - For end-to-end testing\n`;
    } else if (analysis.hasPyFiles) {
      response += `- **pytest** - Modern Python testing framework\n`;
      response += `- **unittest** - Built-in Python testing\n`;
    }
  }
  
  return response;
}

function generateStructureResponse(analysis: RepoAnalysis): string {
  let response = `## 📊 Project Structure\n\n`;
  
  response += `### Overview\n`;
  response += `- **Total Files:** ${analysis.totalFiles}\n`;
  response += `- **Directories:** ${analysis.totalDirs}\n`;
  response += `- **File Types:** ${analysis.fileTypes.size}\n\n`;
  
  response += `### Top Directories\n`;
  const topDirs = Array.from(analysis.directories.entries())
    .sort((a, b) => b[1].children - a[1].children)
    .slice(0, 10);
  
  topDirs.forEach(([name, info]) => {
    response += `- **\`${name}/\`** (${info.children} items)\n`;
  });
  
  response += `\n### File Distribution\n`;
  const topTypes = Array.from(analysis.fileTypes.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  
  topTypes.forEach(([ext, count]) => {
    response += `- **.${ext}** - ${count} files\n`;
  });
  
  return response;
}

function generateDeploymentResponse(analysis: RepoAnalysis): string {
  let response = `## 🌐 Deployment Options\n\n`;
  
  if (analysis.hasNextConfig) {
    response += `### Recommended for Next.js\n`;
    response += `- **Vercel** (Optimal - made by Next.js creators)\n`;
    response += `- **Netlify**\n`;
    response += `- **AWS Amplify**\n`;
    response += `- **Railway**\n\n`;
  } else if (analysis.hasReactFiles) {
    response += `### Recommended for React\n`;
    response += `- **Vercel**\n`;
    response += `- **Netlify**\n`;
    response += `- **GitHub Pages** (for static sites)\n`;
    response += `- **Cloudflare Pages**\n\n`;
  } else if (analysis.hasExpressIndicators) {
    response += `### Recommended for Node.js Backend\n`;
    response += `- **Railway**\n`;
    response += `- **Render**\n`;
    response += `- **Heroku**\n`;
    response += `- **AWS EC2/ECS**\n\n`;
  }
  
  if (analysis.hasDockerfile) {
    response += `### Container-Based Deployment\n`;
    response += `This project is Docker-ready:\n`;
    response += `- **Docker Hub**\n`;
    response += `- **AWS ECS/EKS**\n`;
    response += `- **Google Cloud Run**\n`;
    response += `- **Azure Container Instances**\n`;
    response += `- **Kubernetes**\n\n`;
  }
  
  if (analysis.hasGithubActions) {
    response += `### CI/CD\n`;
    response += `✅ GitHub Actions workflows detected\n`;
    response += `Automated deployment is likely configured.\n`;
  }
  
  return response;
}

function generateImprovementResponse(analysis: RepoAnalysis): string {
  let response = `## 💡 Suggestions for Improvement\n\n`;
  
  const suggestions: string[] = [];
  
  if (!analysis.hasReadme) {
    suggestions.push(`📝 **Add README.md** - Document your project with setup instructions and usage examples`);
  }
  
  if (!analysis.hasTests) {
    suggestions.push(`✅ **Add Tests** - Implement automated testing for better code quality and confidence`);
  }
  
  if (!analysis.hasGitignore) {
    suggestions.push(`🚫 **Add .gitignore** - Exclude unnecessary files from version control`);
  }
  
  if (!analysis.hasLicense) {
    suggestions.push(`⚖️ **Add LICENSE** - Specify how others can use your code`);
  }
  
  if (!analysis.hasDockerfile && analysis.hasPackageJson) {
    suggestions.push(`🐳 **Add Docker** - Containerize for consistent deployments across environments`);
  }
  
  if (!analysis.hasTsConfig && analysis.hasPackageJson && !analysis.hasPyFiles) {
    suggestions.push(`🔷 **Consider TypeScript** - Add type safety to catch errors early`);
  }
  
  if (!analysis.hasEslintConfig && analysis.hasPackageJson) {
    suggestions.push(`🔍 **Add ESLint** - Enforce code quality and consistency`);
  }
  
  if (!analysis.hasPrettierConfig && analysis.hasPackageJson) {
    suggestions.push(`✨ **Add Prettier** - Automatic code formatting`);
  }
  
  if (!analysis.hasGithubActions) {
    suggestions.push(`🔄 **Add CI/CD** - Automate testing and deployment with GitHub Actions`);
  }
  
  if (suggestions.length === 0) {
    response += `✨ This project looks well-structured!\n\n`;
    response += `The repository includes most best practices:\n`;
    response += `- Documentation ✅\n`;
    response += `- Testing ✅\n`;
    response += `- Configuration ✅\n`;
    response += `- Version Control ✅\n`;
  } else {
    suggestions.forEach((suggestion, index) => {
      response += `${index + 1}. ${suggestion}\n\n`;
    });
    
    response += `\n💬 These are general suggestions. Actual needs depend on your project requirements.`;
  }
  
  return response;
}

function generateComprehensiveResponse(analysis: RepoAnalysis): string {
  let response = `## 📋 Repository Overview\n\n`;
  
  response += `### Project Type\n`;
  response += `**${analysis.mainLanguage}**`;
  if (analysis.frameworks.length > 0) {
    response += ` with ${analysis.frameworks.join(', ')}`;
  }
  response += `\n\n`;
  
  response += `### Statistics\n`;
  response += `- Files: ${analysis.totalFiles}\n`;
  response += `- Directories: ${analysis.totalDirs}\n`;
  response += `- File Types: ${analysis.fileTypes.size}\n\n`;
  
  response += `### Key Features\n`;
  const features: string[] = [];
  
  if (analysis.hasPackageJson) features.push('✅ Node.js project');
  if (analysis.hasTsConfig) features.push('✅ TypeScript');
  if (analysis.hasTests) features.push('✅ Tests included');
  if (analysis.hasDockerfile) features.push('✅ Docker-ready');
  if (analysis.hasGithubActions) features.push('✅ CI/CD configured');
  if (analysis.hasReadme) features.push('✅ Documented');
  
  features.forEach(feature => response += `${feature}\n`);
  
  response += `\n💬 **Ask me specific questions** about:\n`;
  response += `- "What does this project do?"\n`;
  response += `- "What technologies are used?"\n`;
  response += `- "How do I run this?"\n`;
  response += `- "Explain the folder structure"\n`;
  response += `- "How can I improve this project?"\n`;
  
  return response;
}

// Made with Bob