import OpenAI from 'openai';

// Helper function to flatten repository tree for AI context
function flattenRepoData(nodes: any[], maxItems: number = 200): any[] {
  const flattened: any[] = [];
  
  function traverse(items: any[], depth: number = 0) {
    if (flattened.length >= maxItems) return;
    
    for (const item of items) {
      if (flattened.length >= maxItems) break;
      
      flattened.push({
        name: item.name,
        path: item.path,
        type: item.type,
        size: item.size,
      });
      
      if (item.children && Array.isArray(item.children)) {
        traverse(item.children, depth + 1);
      }
    }
  }
  
  traverse(nodes);
  return flattened;
}

// Deep repository analysis with pattern detection
function analyzeRepoStructure(repoData: any[]) {
  const fileTypes = new Map<string, number>();
  const directories = new Map<string, any>();
  const files: any[] = [];
  const configFiles: any[] = [];
  const sourceFiles: any[] = [];
  
  const analysis = {
    // Configuration files
    hasPackageJson: false,
    hasTsConfig: false,
    hasNextConfig: false,
    hasViteConfig: false,
    hasWebpackConfig: false,
    hasEslintConfig: false,
    hasPrettierConfig: false,
    hasBabelConfig: false,
    
    // Documentation
    hasReadme: false,
    hasChangelog: false,
    hasLicense: false,
    hasContributing: false,
    
    // Build/Deploy
    hasDockerfile: false,
    hasDockerCompose: false,
    hasGithubActions: false,
    hasVercelConfig: false,
    hasNetlifyConfig: false,
    
    // Testing
    hasTests: false,
    hasJestConfig: false,
    hasCypressConfig: false,
    
    // Version Control
    hasGitignore: false,
    hasGitAttributes: false,
    
    // Language-specific
    hasPyFiles: false,
    hasGoFiles: false,
    hasJavaFiles: false,
    hasRustFiles: false,
    hasPhpFiles: false,
    hasRubyFiles: false,
    
    // Framework indicators
    hasReactFiles: false,
    hasVueFiles: false,
    hasAngularFiles: false,
    hasSvelteFiles: false,
    
    // Backend frameworks
    hasExpressIndicators: false,
    hasFastifyIndicators: false,
    hasDjangoIndicators: false,
    hasFlaskIndicators: false,
    
    // Database
    hasPrismaSchema: false,
    hasSequelizeConfig: false,
    hasMongooseModels: false,
    
    // Stats
    totalFiles: 0,
    totalDirs: 0,
    fileTypes: fileTypes,
    directories: directories,
    files: files,
    configFiles: configFiles,
    sourceFiles: sourceFiles,
    mainLanguage: 'Unknown',
    frameworks: [] as string[],
    technologies: [] as string[],
  };

  // Traverse and analyze
  function traverse(items: any[], parentPath: string = '') {
    items?.forEach(item => {
      const name = item.name?.toLowerCase() || '';
      const path = item.path?.toLowerCase() || '';
      const ext = name.split('.').pop();
      
      if (item.type === 'file') {
        analysis.totalFiles++;
        files.push(item);
        
        // Count file types
        if (ext) {
          fileTypes.set(ext, (fileTypes.get(ext) || 0) + 1);
        }
        
        // Configuration files
        if (name === 'package.json') {
          analysis.hasPackageJson = true;
          configFiles.push(item);
        }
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
        
        // Language detection
        if (ext === 'py') analysis.hasPyFiles = true;
        if (ext === 'go') analysis.hasGoFiles = true;
        if (ext === 'java') analysis.hasJavaFiles = true;
        if (ext === 'rs') analysis.hasRustFiles = true;
        if (ext === 'php') analysis.hasPhpFiles = true;
        if (ext === 'rb') analysis.hasRubyFiles = true;
        
        // Framework detection
        if (ext === 'jsx' || ext === 'tsx') {
          analysis.hasReactFiles = true;
          sourceFiles.push(item);
        }
        if (ext === 'vue') analysis.hasVueFiles = true;
        if (ext === 'svelte') analysis.hasSvelteFiles = true;
        
        // Backend framework indicators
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
        
        // Recurse into children
        if (item.children) {
          traverse(item.children, item.path);
        }
      }
    });
  }
  
  traverse(repoData);

  // Determine main language and frameworks
  const sortedTypes = Array.from(fileTypes.entries())
    .sort((a, b) => b[1] - a[1]);
  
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

// Generate dynamic mock response based on question
function generateMockResponse(question: string, repoData: any[]): string {
  console.log('🔄 Using intelligent mock response (AI not available)');
  
  const analysis = analyzeRepoStructure(repoData);
  const questionLower = question.toLowerCase();
  
  // Question-specific responses
  if (questionLower.includes('what') && (questionLower.includes('project') || questionLower.includes('repo'))) {
    return generateProjectTypeResponse(analysis);
  }
  
  if (questionLower.includes('technolog') || questionLower.includes('stack') || questionLower.includes('built')) {
    return generateTechnologyStackResponse(analysis);
  }
  
  if (questionLower.includes('structure') || questionLower.includes('organiz') || questionLower.includes('architect')) {
    return generateStructureResponse(analysis, repoData);
  }
  
  if (questionLower.includes('file') && questionLower.includes('do')) {
    return generateFileExplanationResponse(analysis);
  }
  
  if (questionLower.includes('how') && (questionLower.includes('work') || questionLower.includes('run'))) {
    return generateHowToRunResponse(analysis);
  }
  
  if (questionLower.includes('test')) {
    return generateTestingResponse(analysis);
  }
  
  if (questionLower.includes('deploy') || questionLower.includes('production')) {
    return generateDeploymentResponse(analysis);
  }
  
  if (questionLower.includes('improve') || questionLower.includes('better') || questionLower.includes('suggest')) {
    return generateImprovementResponse(analysis);
  }
  
  // Default: comprehensive overview
  return generateComprehensiveResponse(analysis);
}

function generateProjectTypeResponse(analysis: any): string {
  let response = `Based on the repository structure, this is a **${analysis.mainLanguage}** project.\n\n`;
  
  if (analysis.hasNextConfig) {
    response += '🎯 **Framework:** Next.js - A React framework for production with features like:\n';
    response += '- Server-side rendering (SSR)\n';
    response += '- Static site generation (SSG)\n';
    response += '- API routes\n';
    response += '- Automatic code splitting\n\n';
  }
  
  if (analysis.hasTsConfig) {
    response += '📘 **Language:** TypeScript provides static typing for better code quality and developer experience.\n\n';
  }
  
  response += `📊 **Repository Stats:**\n`;
  response += `- Files: ${analysis.totalFiles}\n`;
  response += `- Directories: ${analysis.totalDirs}\n`;
  response += `- File types: ${analysis.fileTypes.size}\n`;
  
  return response;
}

function generateTechnologyStackResponse(analysis: any): string {
  let response = `🛠️ **Technology Stack:**\n\n`;
  
  response += `**Primary Language:** ${analysis.mainLanguage}\n\n`;
  
  if (analysis.hasPackageJson) {
    response += '**Package Manager:** npm/yarn (Node.js ecosystem)\n';
  }
  
  if (analysis.hasTsConfig) {
    response += '**Type System:** TypeScript for static type checking\n';
  }
  
  if (analysis.hasNextConfig) {
    response += '**Framework:** Next.js (React-based)\n';
  }
  
  if (analysis.hasDockerfile) {
    response += '**Containerization:** Docker for deployment\n';
  }
  
  response += `\n**File Extensions Found:** ${Array.from(analysis.fileTypes).slice(0, 8).join(', ')}\n`;
  
  return response;
}

function generateStructureResponse(analysis: any, repoData: any[]): string {
  let response = `📁 **Project Structure Analysis:**\n\n`;
  
  response += `The repository contains ${analysis.totalFiles} files organized in ${analysis.totalDirs} directories.\n\n`;
  
  const topDirs = Array.from(analysis.directories).slice(0, 5);
  if (topDirs.length > 0) {
    response += `**Key Directories:**\n`;
    topDirs.forEach(dir => {
      response += `- \`${dir}/\`\n`;
    });
    response += '\n';
  }
  
  if (analysis.hasPackageJson) {
    response += '**Standard Node.js Structure:** Likely follows common patterns with src/, components/, or similar.\n';
  }
  
  return response;
}

function generateFileExplanationResponse(analysis: any): string {
  let response = `📄 **Key Files Explained:**\n\n`;
  
  if (analysis.hasPackageJson) {
    response += '**package.json** - Defines project dependencies and scripts\n';
  }
  
  if (analysis.hasTsConfig) {
    response += '**tsconfig.json** - TypeScript compiler configuration\n';
  }
  
  if (analysis.hasNextConfig) {
    response += '**next.config.js/ts** - Next.js framework configuration\n';
  }
  
  if (analysis.hasDockerfile) {
    response += '**Dockerfile** - Container image build instructions\n';
  }
  
  if (analysis.hasReadme) {
    response += '**README.md** - Project documentation and setup instructions\n';
  }
  
  if (analysis.hasGitignore) {
    response += '**.gitignore** - Specifies files to exclude from version control\n';
  }
  
  return response;
}

function generateHowToRunResponse(analysis: any): string {
  let response = `🚀 **How to Run This Project:**\n\n`;
  
  if (analysis.hasPackageJson) {
    response += '**For Node.js/JavaScript projects:**\n';
    response += '1. Install dependencies: `npm install` or `yarn install`\n';
    response += '2. Run development server: `npm run dev` or `yarn dev`\n';
    response += '3. Build for production: `npm run build`\n\n';
  }
  
  if (analysis.hasPyFiles) {
    response += '**For Python projects:**\n';
    response += '1. Create virtual environment: `python -m venv venv`\n';
    response += '2. Activate: `source venv/bin/activate` (Unix) or `venv\\Scripts\\activate` (Windows)\n';
    response += '3. Install dependencies: `pip install -r requirements.txt`\n\n';
  }
  
  if (analysis.hasDockerfile) {
    response += '**Using Docker:**\n';
    response += '1. Build image: `docker build -t app .`\n';
    response += '2. Run container: `docker run -p 3000:3000 app`\n';
  }
  
  return response;
}

function generateTestingResponse(analysis: any): string {
  if (analysis.hasTests) {
    return `✅ **Testing:**\n\nThis project includes test files. Common test commands:\n- \`npm test\` or \`yarn test\`\n- \`npm run test:watch\` for watch mode\n- \`npm run test:coverage\` for coverage reports\n`;
  }
  
  return `⚠️ **Testing:**\n\nNo obvious test files detected in the repository structure. Consider adding tests using frameworks like:\n- Jest (JavaScript/TypeScript)\n- Pytest (Python)\n- Go test (Go)\n`;
}

function generateDeploymentResponse(analysis: any): string {
  let response = `🌐 **Deployment Options:**\n\n`;
  
  if (analysis.hasNextConfig) {
    response += '**Recommended for Next.js:**\n';
    response += '- Vercel (optimal for Next.js)\n';
    response += '- Netlify\n';
    response += '- AWS Amplify\n\n';
  }
  
  if (analysis.hasDockerfile) {
    response += '**Container-based Deployment:**\n';
    response += '- Docker Hub\n';
    response += '- Kubernetes\n';
    response += '- AWS ECS/EKS\n';
    response += '- Google Cloud Run\n';
  }
  
  return response;
}

function generateImprovementResponse(analysis: any): string {
  let response = `💡 **Suggestions for Improvement:**\n\n`;
  
  if (!analysis.hasReadme) {
    response += '- Add a README.md with project documentation\n';
  }
  
  if (!analysis.hasTests) {
    response += '- Implement automated tests for better code quality\n';
  }
  
  if (!analysis.hasGitignore) {
    response += '- Add .gitignore to exclude unnecessary files\n';
  }
  
  if (!analysis.hasDockerfile && analysis.hasPackageJson) {
    response += '- Consider adding Docker for consistent deployments\n';
  }
  
  if (!analysis.hasTsConfig && analysis.hasPackageJson) {
    response += '- Consider migrating to TypeScript for type safety\n';
  }
  
  response += '\n✨ These are general suggestions. Actual needs depend on project requirements.';
  
  return response;
}

function generateComprehensiveResponse(analysis: any): string {
  let response = `Based on analyzing the repository structure:\n\n`;
  
  response += `**Project Type:** ${analysis.mainLanguage}\n`;
  response += `**Total Files:** ${analysis.totalFiles}\n`;
  response += `**Directories:** ${analysis.totalDirs}\n`;
  response += `**File Types:** ${analysis.fileTypes.size} different extensions\n\n`;
  
  if (analysis.hasPackageJson) {
    response += '✅ Node.js project with package management\n';
  }
  if (analysis.hasTsConfig) {
    response += '✅ Uses TypeScript for type safety\n';
  }
  if (analysis.hasTests) {
    response += '✅ Includes test files\n';
  }
  if (analysis.hasDockerfile) {
    response += '✅ Docker-ready for containerization\n';
  }
  
  response += '\n💬 Ask me specific questions about the project structure, technologies, or how to work with it!';
  
  return response;
}

// Main AI chat function
export async function generateAIResponse(question: string, repoData: any[]): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  
  // If no API key, use mock response
  if (!apiKey) {
    console.log('⚠️  No OpenAI API key found, using mock response');
    return generateMockResponse(question, repoData);
  }

  try {
    // Initialize OpenAI client
    const openai = new OpenAI({
      apiKey: apiKey,
    });

    // Flatten and limit repository data
    const flattenedData = flattenRepoData(repoData, 200);
    
    // Build the prompt
    const systemPrompt = `You are a senior software developer and code analyst. Your role is to help developers understand repository structures and answer questions about codebases.

Be concise but helpful. Use markdown formatting for better readability. Focus on practical insights.`;

    const userPrompt = `Analyze this repository structure:

${JSON.stringify(flattenedData.slice(0, 50), null, 2)}

${flattenedData.length > 50 ? `... and ${flattenedData.length - 50} more files` : ''}

Answer this question:
${question}

Provide a clear, helpful explanation based on the repository structure.`;

    console.log('🤖 Calling OpenAI API...');
    
    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    const aiResponse = completion.choices[0]?.message?.content;
    
    if (!aiResponse) {
      throw new Error('No response from AI');
    }

    console.log('✅ AI response generated successfully');
    return aiResponse;

  } catch (error: any) {
    console.error('❌ AI Error:', error.message);
    
    // Fallback to mock response on error
    console.log('🔄 Falling back to mock response');
    return generateMockResponse(question, repoData);
  }
}

// Made with Bob