// Strict Intent-Based Repository Chat Assistant
// NEVER returns generic project overview unless explicitly asked

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'dir';
  size?: number;
  children?: FileNode[];
}

interface AnalysisData {
  projectType: string;
  languages: string[];
  totalFiles: number;
  fileTypeCounts: { [key: string]: number };
  folders: string[];
  insights: string[];
}

// Strict intent types - each has dedicated handler
enum Intent {
  PROJECT_OVERVIEW = 'project_overview',
  FOLDER_QUERY = 'folder_query',
  FILE_QUERY = 'file_query',
  TECH_QUERY = 'tech_query',
  RUN_QUERY = 'run_query',
  SEARCH_QUERY = 'search_query',
  STATS_QUERY = 'stats_query',
  BACKEND_LOGIC = 'backend_logic',
  FRONTEND_LOGIC = 'frontend_logic',
  STRUCTURE_QUERY = 'structure_query',
  UNKNOWN = 'unknown',
}

// Detect intent with strict pattern matching
function detectIntent(question: string): Intent {
  const q = question.toLowerCase().trim();
  
  console.log('🔍 Analyzing question:', question);
  
  // PROJECT OVERVIEW - expanded patterns
  if (
    (q.includes('what') && q.includes('this') && (q.includes('repo') || q.includes('project'))) ||
    (q.includes('about this') && (q.includes('repo') || q.includes('project'))) ||
    q.includes('what does this project do') ||
    q.includes('what is this repo') ||
    q.includes('project purpose') ||
    q.includes('purpose of this') ||
    q === 'what is this?' ||
    q === 'what is this repository?' ||
    q === 'what is this project?'
  ) {
    console.log('✅ Intent detected: PROJECT_OVERVIEW');
    return Intent.PROJECT_OVERVIEW;
  }
  
  // STATS QUERY - counting questions
  if (
    q.includes('how many') ||
    q.includes('count') ||
    q.includes('number of')
  ) {
    console.log('✅ Intent detected: STATS_QUERY');
    return Intent.STATS_QUERY;
  }
  
  // BACKEND LOGIC - check before SEARCH_QUERY
  if (
    q.includes('backend') ||
    q.includes('server logic') ||
    q.includes('api logic') ||
    (q.includes('business logic') && !q.includes('frontend'))
  ) {
    console.log('✅ Intent detected: BACKEND_LOGIC');
    return Intent.BACKEND_LOGIC;
  }
  
  // FRONTEND LOGIC - check before SEARCH_QUERY
  if (
    q.includes('frontend') ||
    q.includes('ui code') ||
    q.includes('client code') ||
    (q.includes('components') && !q.includes('where'))
  ) {
    console.log('✅ Intent detected: FRONTEND_LOGIC');
    return Intent.FRONTEND_LOGIC;
  }
  
  // SEARCH QUERY - location questions (after specific logic checks)
  if (
    q.includes('where is') ||
    q.includes('where are') ||
    q.includes('find') ||
    q.includes('locate') ||
    q.includes('location of')
  ) {
    console.log('✅ Intent detected: SEARCH_QUERY');
    return Intent.SEARCH_QUERY;
  }
  
  // FOLDER QUERY - folder/directory questions
  if (
    q.includes('folder') ||
    q.includes('directory') ||
    q.includes('dir') ||
    (q.includes('what') && q.includes('in the') && !q.includes('file'))
  ) {
    console.log('✅ Intent detected: FOLDER_QUERY');
    return Intent.FOLDER_QUERY;
  }
  
  // FILE QUERY - specific file questions
  if (
    (q.includes('file') && (q.includes('what') || q.includes('explain'))) ||
    q.includes('.json') ||
    q.includes('.ts') ||
    q.includes('.js') ||
    q.includes('.tsx') ||
    q.includes('.jsx')
  ) {
    console.log('✅ Intent detected: FILE_QUERY');
    return Intent.FILE_QUERY;
  }
  
  // TECH QUERY
  if (
    q.includes('technolog') ||
    q.includes('stack') ||
    q.includes('framework') ||
    q.includes('built with') ||
    q.includes('using')
  ) {
    console.log('✅ Intent detected: TECH_QUERY');
    return Intent.TECH_QUERY;
  }
  
  // RUN QUERY
  if (
    (q.includes('how') && (q.includes('run') || q.includes('start'))) ||
    q.includes('setup') ||
    q.includes('install')
  ) {
    console.log('✅ Intent detected: RUN_QUERY');
    return Intent.RUN_QUERY;
  }
  
  // STRUCTURE QUERY
  if (
    q.includes('structure') ||
    q.includes('organiz') ||
    q.includes('architect') ||
    q.includes('folders')
  ) {
    console.log('✅ Intent detected: STRUCTURE_QUERY');
    return Intent.STRUCTURE_QUERY;
  }
  
  console.log('⚠️  Intent detected: UNKNOWN');
  return Intent.UNKNOWN;
}

// Extract search term from question
function extractSearchTerm(question: string): string | null {
  const q = question.toLowerCase();
  
  // Try to extract from "where is X"
  let match = q.match(/where\s+is\s+(?:the\s+)?(.+?)(?:\s+file|\s+folder|$)/);
  if (match) return match[1].trim();
  
  // Try "find X"
  match = q.match(/find\s+(?:the\s+)?(.+?)(?:\s+file|\s+folder|$)/);
  if (match) return match[1].trim();
  
  // Try "locate X"
  match = q.match(/locate\s+(?:the\s+)?(.+?)(?:\s+file|\s+folder|$)/);
  if (match) return match[1].trim();
  
  return null;
}

// Extract folder name from question
function extractFolderName(question: string): string | null {
  const q = question.toLowerCase();
  
  // Common folder names
  const folders = [
    'src', 'source', 'app', 'pages', 'components', 'lib', 'utils', 'helpers',
    'api', 'routes', 'controllers', 'models', 'views', 'services', 'middleware',
    'public', 'static', 'assets', 'images', 'styles', 'css', 'tests', '__tests__',
    'config', 'dist', 'build', 'backend', 'frontend', 'client', 'server'
  ];
  
  for (const folder of folders) {
    if (q.includes(folder)) {
      return folder;
    }
  }
  
  // Try to extract from quotes
  const match = q.match(/["'`]([^"'`]+)["'`]/);
  if (match) return match[1];
  
  return null;
}

// Extract file name from question
function extractFileName(question: string): string | null {
  const q = question.toLowerCase();
  
  // Common files
  const files = [
    'package.json', 'tsconfig.json', 'next.config', 'vite.config',
    'readme', 'license', 'dockerfile', '.gitignore', '.env', 'index'
  ];
  
  for (const file of files) {
    if (q.includes(file)) {
      return file;
    }
  }
  
  // Try to extract from quotes
  const match = q.match(/["'`]([^"'`]+)["'`]/);
  if (match) return match[1];
  
  return null;
}

// Search for item in repository
function searchInRepo(repoData: FileNode[], searchTerm: string): FileNode[] {
  const results: FileNode[] = [];
  const term = searchTerm.toLowerCase();
  
  function search(items: FileNode[]) {
    for (const item of items) {
      if (item.name.toLowerCase().includes(term) || item.path.toLowerCase().includes(term)) {
        results.push(item);
      }
      if (item.children) {
        search(item.children);
      }
    }
  }
  
  search(repoData);
  return results;
}

// Find folder in repository
function findFolder(repoData: FileNode[], folderName: string): FileNode | null {
  function search(items: FileNode[]): FileNode | null {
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

// Find file in repository
function findFile(repoData: FileNode[], fileName: string): FileNode | null {
  function search(items: FileNode[]): FileNode | null {
    for (const item of items) {
      if (item.type === 'file' && item.name.toLowerCase().includes(fileName.toLowerCase())) {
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

// Count files and folders
function countItems(repoData: FileNode[]): { files: number; folders: number } {
  let files = 0;
  let folders = 0;
  
  function count(items: FileNode[]) {
    for (const item of items) {
      if (item.type === 'file') files++;
      else folders++;
      if (item.children) count(item.children);
    }
  }
  
  count(repoData);
  return { files, folders };
}

// Get all folders
function getAllFolders(repoData: FileNode[]): FileNode[] {
  const folders: FileNode[] = [];
  function traverse(items: FileNode[]) {
    items.forEach(item => {
      if (item.type === 'dir') {
        folders.push(item);
        if (item.children) traverse(item.children);
      }
    });
  }
  traverse(repoData);
  return folders;
}

// Analyze file extensions
function analyzeExtensions(repoData: FileNode[]): Map<string, number> {
  const extensions = new Map<string, number>();
  
  function traverse(items: FileNode[]) {
    items.forEach(item => {
      if (item.type === 'file') {
        const ext = item.name.split('.').pop()?.toLowerCase();
        if (ext && ext !== item.name.toLowerCase()) {
          extensions.set(ext, (extensions.get(ext) || 0) + 1);
        }
      }
      if (item.children) traverse(item.children);
    });
  }
  
  traverse(repoData);
  return extensions;
}

// HANDLER: Project Overview
function handleProjectOverview(repoData: FileNode[], analysisData?: AnalysisData | null): string {
  console.log('📊 Generating project overview');
  
  let response = `## 🎯 Project Overview\n\n`;
  
  // Use analysis data if available
  if (analysisData) {
    response += `**Type:** ${analysisData.projectType}\n`;
    response += `**Files:** ${analysisData.totalFiles}\n`;
    response += `**Languages:** ${analysisData.languages.join(', ')}\n\n`;
    
    if (analysisData.insights.length > 0) {
      response += `**Key Insights:**\n`;
      analysisData.insights.forEach(insight => response += `- ${insight}\n`);
      response += `\n`;
    }
    
    // File type breakdown
    const sortedTypes = Object.entries(analysisData.fileTypeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    
    if (sortedTypes.length > 0) {
      response += `**Top File Types:**\n`;
      sortedTypes.forEach(([ext, count]) => {
        response += `- ${ext}: ${count} file${count > 1 ? 's' : ''}\n`;
      });
    }
    
    return response;
  }
  
  // Fallback to old logic if no analysis data
  const extensions = analyzeExtensions(repoData);
  const { files, folders } = countItems(repoData);
  
  // Detect project type with more intelligence
  const hasPackageJson = findFile(repoData, 'package.json') !== null;
  const hasNextConfig = findFile(repoData, 'next.config') !== null;
  const hasTsConfig = findFile(repoData, 'tsconfig.json') !== null;
  const hasViteConfig = findFile(repoData, 'vite.config') !== null;
  const hasReactFiles = extensions.has('jsx') || extensions.has('tsx');
  const hasDockerfile = findFile(repoData, 'dockerfile') !== null;
  
  // Determine project type and purpose
  let projectType = '';
  let projectPurpose = '';
  
  if (hasNextConfig) {
    projectType = 'Next.js Application';
    projectPurpose = 'Full-stack React framework with server-side rendering, API routes, and optimized production builds.';
  } else if (hasViteConfig && hasReactFiles) {
    projectType = 'React + Vite Application';
    projectPurpose = 'Modern React application with fast development server and optimized builds.';
  } else if (hasReactFiles) {
    projectType = 'React Application';
    projectPurpose = 'Component-based user interface application.';
  } else if (hasPackageJson && hasTsConfig) {
    projectType = 'TypeScript/JavaScript Project';
    projectPurpose = 'Type-safe JavaScript application with modern tooling.';
  } else if (hasPackageJson) {
    projectType = 'Node.js Project';
    projectPurpose = 'JavaScript runtime application or library.';
  } else {
    projectType = 'Software Project';
    projectPurpose = 'Code repository with organized file structure.';
  }
  
  response += `**Type:** ${projectType}\n`;
  response += `**Purpose:** ${projectPurpose}\n\n`;
  response += `**Files:** ${files}\n`;
  response += `**Folders:** ${folders}\n\n`;
  
  // Detect key features
  const features: string[] = [];
  if (hasDockerfile) features.push('Docker containerization');
  if (findFolder(repoData, 'api')) features.push('API endpoints');
  if (findFolder(repoData, 'components')) features.push('Component-based UI');
  if (findFolder(repoData, 'test') || findFolder(repoData, '__tests__')) features.push('Automated testing');
  if (extensions.has('ts') || extensions.has('tsx')) features.push('TypeScript');
  
  if (features.length > 0) {
    response += `**Key Features:**\n`;
    features.forEach(f => response += `- ${f}\n`);
    response += `\n`;
  }
  
  // Top file types
  const sortedExts = Array.from(extensions.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  
  if (sortedExts.length > 0) {
    response += `**Primary File Types:**\n`;
    sortedExts.forEach(([ext, count]) => {
      response += `- .${ext} (${count} files)\n`;
    });
  }
  
  return response;
}

// HANDLER: Folder Query
function handleFolderQuery(question: string, repoData: FileNode[]): string {
  console.log('📁 Handling folder query');
  
  const folderName = extractFolderName(question);
  
  if (!folderName) {
    const folders = getAllFolders(repoData);
    let response = `## 📁 Repository Folders\n\n`;
    response += `Found ${folders.length} folders:\n\n`;
    folders.slice(0, 20).forEach(f => {
      const itemCount = f.children?.length || 0;
      response += `- **${f.name}/** (${itemCount} items) - \`${f.path}\`\n`;
    });
    if (folders.length > 20) {
      response += `\n... and ${folders.length - 20} more folders\n`;
    }
    return response;
  }
  
  const folder = findFolder(repoData, folderName);
  
  if (!folder) {
    // Smart fallback - suggest similar folders
    const allFolders = getAllFolders(repoData);
    const similar = allFolders.filter(f =>
      f.name.toLowerCase().includes(folderName.toLowerCase()) ||
      folderName.toLowerCase().includes(f.name.toLowerCase())
    );
    
    let response = `## 📁 Folder Search\n\n`;
    response += `I couldn't find an exact match for "${folderName}", but based on the repository structure:\n\n`;
    
    if (similar.length > 0) {
      response += `### Similar Folders Found:\n`;
      similar.slice(0, 5).forEach(f => {
        response += `- **${f.name}/** - \`${f.path}\` (${f.children?.length || 0} items)\n`;
      });
    } else {
      response += `### Available Folders:\n`;
      allFolders.slice(0, 10).forEach(f => {
        response += `- **${f.name}/** - \`${f.path}\`\n`;
      });
    }
    
    return response;
  }
  
  const children = folder.children || [];
  const files = children.filter(c => c.type === 'file');
  const dirs = children.filter(c => c.type === 'dir');
  
  let response = `## 📁 Folder: \`${folder.name}/\`\n\n`;
  response += `**Path:** \`${folder.path}\`\n`;
  response += `**Contains:** ${files.length} files, ${dirs.length} subdirectories\n\n`;
  
  // Infer purpose from folder name
  const name = folder.name.toLowerCase();
  if (name === 'components') {
    response += `**Purpose:** UI components for the frontend - reusable building blocks\n\n`;
  } else if (name === 'pages' || name === 'app') {
    response += `**Purpose:** Application pages/routes - each file represents a page\n\n`;
  } else if (name === 'api') {
    response += `**Purpose:** API endpoints - backend logic and data operations\n\n`;
  } else if (name === 'lib' || name === 'utils') {
    response += `**Purpose:** Utility functions and helpers - shared code\n\n`;
  } else if (name === 'src' || name === 'source') {
    response += `**Purpose:** Main source code directory - core application logic\n\n`;
  } else if (name === 'public' || name === 'static') {
    response += `**Purpose:** Static assets - images, fonts, and public files\n\n`;
  } else if (name.includes('test')) {
    response += `**Purpose:** Test files - automated testing code\n\n`;
  }
  
  // Handle empty folders intelligently
  if (files.length === 0 && dirs.length === 0) {
    response += `This folder appears to be empty, but it may be used for:\n`;
    if (name === 'components') {
      response += `- Storing UI components (to be added)\n`;
    } else if (name === 'api') {
      response += `- API route handlers (to be added)\n`;
    } else {
      response += `- Future code organization\n`;
    }
    response += `\n`;
  } else {
    if (files.length > 0) {
      response += `### Files (${files.length})\n`;
      files.slice(0, 15).forEach(f => response += `- ${f.name}\n`);
      if (files.length > 15) {
        response += `- ... and ${files.length - 15} more files\n`;
      }
      response += `\n`;
    }
    
    if (dirs.length > 0) {
      response += `### Subdirectories (${dirs.length})\n`;
      dirs.slice(0, 10).forEach(d => response += `- ${d.name}/\n`);
      if (dirs.length > 10) {
        response += `- ... and ${dirs.length - 10} more directories\n`;
      }
    }
  }
  
  return response;
}

// HANDLER: File Query
function handleFileQuery(question: string, repoData: FileNode[]): string {
  console.log('📄 Handling file query');
  
  const fileName = extractFileName(question);
  
  if (!fileName) {
    return `## 📄 File Query\n\nPlease specify which file you'd like to know about.\n\nExample: "What is package.json?"`;
  }
  
  const file = findFile(repoData, fileName);
  
  if (!file) {
    return `## ❌ File Not Found\n\nCouldn't find file "${fileName}" in this repository.`;
  }
  
  let response = `## 📄 File: \`${file.name}\`\n\n`;
  response += `**Path:** \`${file.path}\`\n`;
  if (file.size) {
    response += `**Size:** ${(file.size / 1024).toFixed(1)} KB\n`;
  }
  response += `\n`;
  
  // Explain based on file name
  const name = file.name.toLowerCase();
  if (name === 'package.json') {
    response += `**Purpose:** Node.js package manifest defining dependencies and scripts\n`;
  } else if (name === 'tsconfig.json') {
    response += `**Purpose:** TypeScript compiler configuration\n`;
  } else if (name.includes('next.config')) {
    response += `**Purpose:** Next.js framework configuration\n`;
  } else if (name.includes('readme')) {
    response += `**Purpose:** Project documentation and setup instructions\n`;
  } else if (name === '.env') {
    response += `**Purpose:** Environment variables (should not be committed)\n`;
  } else if (name === '.gitignore') {
    response += `**Purpose:** Specifies files Git should ignore\n`;
  } else {
    const ext = name.split('.').pop();
    response += `**Type:** ${ext?.toUpperCase()} file\n`;
  }
  
  return response;
}

// HANDLER: Tech Query
function handleTechQuery(repoData: FileNode[], analysisData?: AnalysisData | null): string {
  if (analysisData) {
    let response = `## 💻 Technologies Used\n\n`;
    response += `**Project Type:** ${analysisData.projectType}\n\n`;
    response += `**Languages:**\n`;
    analysisData.languages.forEach(lang => response += `- ${lang}\n`);
    return response;
  }
  console.log('🛠️  Handling tech query');
  
  const extensions = analyzeExtensions(repoData);
  
  let response = `## 🛠️ Technology Stack\n\n`;
  
  // Detect languages
  const languages: string[] = [];
  if (extensions.has('ts') || extensions.has('tsx')) languages.push('TypeScript');
  if (extensions.has('js') || extensions.has('jsx')) languages.push('JavaScript');
  if (extensions.has('py')) languages.push('Python');
  if (extensions.has('go')) languages.push('Go');
  if (extensions.has('java')) languages.push('Java');
  
  if (languages.length > 0) {
    response += `### Languages\n`;
    languages.forEach(lang => {
      const ext = lang.toLowerCase().includes('typescript') ? 'ts' : 
                  lang.toLowerCase().includes('javascript') ? 'js' :
                  lang.toLowerCase().substring(0, 2);
      const count = extensions.get(ext) || 0;
      response += `- **${lang}** (${count} files)\n`;
    });
    response += `\n`;
  }
  
  // Detect frameworks
  const frameworks: string[] = [];
  if (findFile(repoData, 'next.config')) frameworks.push('Next.js');
  if (findFile(repoData, 'vite.config')) frameworks.push('Vite');
  if (extensions.has('vue')) frameworks.push('Vue.js');
  
  if (frameworks.length > 0) {
    response += `### Frameworks\n`;
    frameworks.forEach(fw => response += `- ${fw}\n`);
    response += `\n`;
  }
  
  // File type breakdown
  response += `### File Types\n`;
  const sortedExts = Array.from(extensions.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  sortedExts.forEach(([ext, count]) => response += `- .${ext}: ${count} files\n`);
  
  return response;
}

// HANDLER: Run Query
function handleRunQuery(repoData: FileNode[]): string {
  console.log('🚀 Handling run query');
  
  const hasPackageJson = findFile(repoData, 'package.json') !== null;
  const hasRequirements = findFile(repoData, 'requirements.txt') !== null;
  
  let response = `## 🚀 How to Run\n\n`;
  
  if (hasPackageJson) {
    response += `### Node.js Project\n\n`;
    response += `**1. Install dependencies:**\n\`\`\`bash\nnpm install\n\`\`\`\n\n`;
    response += `**2. Run development server:**\n\`\`\`bash\nnpm run dev\n\`\`\`\n\n`;
    response += `**3. Build for production:**\n\`\`\`bash\nnpm run build\n\`\`\`\n`;
  } else if (hasRequirements) {
    response += `### Python Project\n\n`;
    response += `**1. Install dependencies:**\n\`\`\`bash\npip install -r requirements.txt\n\`\`\`\n\n`;
    response += `**2. Run application:**\n\`\`\`bash\npython app.py\n\`\`\`\n`;
  } else {
    response += `No standard setup files detected. Check README for instructions.\n`;
  }
  
  return response;
}

// HANDLER: Search Query
function handleSearchQuery(question: string, repoData: FileNode[]): string {
  console.log('🔍 Handling search query');
  
  const searchTerm = extractSearchTerm(question);
  
  if (!searchTerm) {
    return `## 🔍 Search\n\nPlease specify what you're looking for.\n\nExample: "Where is the .env file?"`;
  }
  
  const results = searchInRepo(repoData, searchTerm);
  
  if (results.length === 0) {
    return `## ❌ Not Found\n\nCouldn't find "${searchTerm}" in this repository.`;
  }
  
  let response = `## 🔍 Search Results for "${searchTerm}"\n\n`;
  response += `Found ${results.length} match${results.length > 1 ? 'es' : ''}:\n\n`;
  
  results.slice(0, 20).forEach(item => {
    const icon = item.type === 'dir' ? '📁' : '📄';
    response += `${icon} **${item.name}** - \`${item.path}\`\n`;
  });
  
  if (results.length > 20) {
    response += `\n... and ${results.length - 20} more results\n`;
  }
  
  return response;
}

// HANDLER: Stats Query
function handleStatsQuery(question: string, repoData: FileNode[], analysisData?: AnalysisData | null): string {
  if (analysisData) {
    return `## 📊 Repository Statistics\n\n**Total Files:** ${analysisData.totalFiles}\n**Languages:** ${analysisData.languages.join(', ')}\n**Project Type:** ${analysisData.projectType}`;
  }
  console.log('📊 Handling stats query');
  
  const q = question.toLowerCase();
  const { files, folders } = countItems(repoData);
  
  if (q.includes('file')) {
    return `## 📊 File Count\n\n**${files}** files in this repository.`;
  }
  
  if (q.includes('folder') || q.includes('director')) {
    return `## 📊 Folder Count\n\n**${folders}** folders in this repository.`;
  }
  
  return `## 📊 Repository Stats\n\n**Files:** ${files}\n**Folders:** ${folders}`;
}

// HANDLER: Backend Logic
function handleBackendLogic(repoData: FileNode[]): string {
  console.log('⚙️  Handling backend logic query');
  
  // Search with partial matching
  const allFolders = getAllFolders(repoData);
  const backendKeywords = ['api', 'server', 'backend', 'routes', 'controllers', 'services', 'endpoints', 'handlers'];
  
  const found = allFolders.filter(folder => {
    const name = folder.name.toLowerCase();
    return backendKeywords.some(keyword => name.includes(keyword));
  });
  
  if (found.length === 0) {
    // Smart fallback
    const srcFolder = findFolder(repoData, 'src');
    let response = `## ⚙️ Backend Logic\n\n`;
    response += `I couldn't find obvious backend folders, but based on the repository structure:\n\n`;
    
    if (srcFolder) {
      response += `The **src/** folder likely contains backend logic. Check subdirectories for:\n`;
      response += `- API routes\n- Controllers\n- Services\n\n`;
      response += `Path: \`${srcFolder.path}\`\n`;
    } else {
      response += `This might be:\n- A frontend-only project\n- Backend in separate repository\n- Using serverless functions\n`;
    }
    
    return response;
  }
  
  let response = `## ⚙️ Backend Logic\n\n`;
  response += `Found ${found.length} backend-related folder${found.length > 1 ? 's' : ''}:\n\n`;
  
  found.forEach(folder => {
    const fileCount = folder.children?.filter(c => c.type === 'file').length || 0;
    const dirCount = folder.children?.filter(c => c.type === 'dir').length || 0;
    
    response += `### ${folder.name}/\n`;
    response += `- **Path:** \`${folder.path}\`\n`;
    response += `- **Files:** ${fileCount}\n`;
    if (dirCount > 0) response += `- **Subdirectories:** ${dirCount}\n`;
    
    // Add purpose
    const name = folder.name.toLowerCase();
    if (name.includes('api')) response += `- **Purpose:** API endpoints\n`;
    else if (name.includes('controller')) response += `- **Purpose:** Business logic controllers\n`;
    else if (name.includes('service')) response += `- **Purpose:** Service layer\n`;
    else if (name.includes('route')) response += `- **Purpose:** Route handlers\n`;
    
    response += `\n`;
  });
  
  return response;
}

// HANDLER: Frontend Logic
function handleFrontendLogic(repoData: FileNode[]): string {
  console.log('🎨 Handling frontend logic query');
  
  // Search with partial matching
  const allFolders = getAllFolders(repoData);
  const frontendKeywords = ['components', 'pages', 'app', 'views', 'frontend', 'client', 'ui', 'src'];
  
  const found = allFolders.filter(folder => {
    const name = folder.name.toLowerCase();
    return frontendKeywords.some(keyword => name.includes(keyword));
  });
  
  if (found.length === 0) {
    // Smart fallback
    let response = `## 🎨 Frontend Logic\n\n`;
    response += `I couldn't find obvious frontend folders, but based on the repository structure:\n\n`;
    response += `This might be:\n- A backend-only project\n- Frontend in separate repository\n- Using a different structure\n`;
    return response;
  }
  
  let response = `## 🎨 Frontend Logic\n\n`;
  response += `Found ${found.length} frontend-related folder${found.length > 1 ? 's' : ''}:\n\n`;
  
  found.forEach(folder => {
    const fileCount = folder.children?.filter(c => c.type === 'file').length || 0;
    const dirCount = folder.children?.filter(c => c.type === 'dir').length || 0;
    
    response += `### ${folder.name}/\n`;
    response += `- **Path:** \`${folder.path}\`\n`;
    response += `- **Files:** ${fileCount}\n`;
    if (dirCount > 0) response += `- **Subdirectories:** ${dirCount}\n`;
    
    // Add purpose
    const name = folder.name.toLowerCase();
    if (name.includes('component')) response += `- **Purpose:** UI components\n`;
    else if (name.includes('page')) response += `- **Purpose:** Application pages\n`;
    else if (name.includes('view')) response += `- **Purpose:** View templates\n`;
    else if (name.includes('ui')) response += `- **Purpose:** User interface code\n`;
    
    response += `\n`;
  });
  
  return response;
}

// HANDLER: Structure Query
function handleStructureQuery(repoData: FileNode[], analysisData?: AnalysisData | null): string {
  if (analysisData && analysisData.folders.length > 0) {
    let response = `## 🏗️  Project Structure\n\n`;
    response += `**Project Type:** ${analysisData.projectType}\n\n`;
    response += `**Key Folders:**\n`;
    analysisData.folders.slice(0, 10).forEach(folder => response += `- ${folder}\n`);
    return response;
  }
  console.log('🏗️  Handling structure query');
  
  const folders = getAllFolders(repoData);
  const topLevel = repoData.filter(item => item.type === 'dir');
  
  let response = `## 🏗️ Project Structure\n\n`;
  response += `**Total Folders:** ${folders.length}\n\n`;
  response += `### Top-Level Folders\n`;
  
  topLevel.forEach(folder => {
    const itemCount = folder.children?.length || 0;
    response += `- **${folder.name}/** (${itemCount} items)\n`;
  });
  
  return response;
}

// Main function - routes to appropriate handler
export function generateContextualResponse(
  question: string,
  repoData: FileNode[],
  analysisData?: AnalysisData | null
): string {
  console.log('\n' + '='.repeat(60));
  console.log('💬 New question received');
  console.log('='.repeat(60));
  
  const intent = detectIntent(question);
  
  try {
    switch (intent) {
      case Intent.PROJECT_OVERVIEW:
        return handleProjectOverview(repoData, analysisData);
      
      case Intent.FOLDER_QUERY:
        return handleFolderQuery(question, repoData);
      
      case Intent.FILE_QUERY:
        return handleFileQuery(question, repoData);
      
      case Intent.TECH_QUERY:
        return handleTechQuery(repoData, analysisData);
      
      case Intent.RUN_QUERY:
        return handleRunQuery(repoData);
      
      case Intent.SEARCH_QUERY:
        return handleSearchQuery(question, repoData);
      
      case Intent.STATS_QUERY:
        return handleStatsQuery(question, repoData, analysisData);
      
      case Intent.BACKEND_LOGIC:
        return handleBackendLogic(repoData);
      
      case Intent.FRONTEND_LOGIC:
        return handleFrontendLogic(repoData);
      
      case Intent.STRUCTURE_QUERY:
        return handleStructureQuery(repoData, analysisData);
      
      case Intent.UNKNOWN:
        return `## ❓ Question Not Understood\n\nI couldn't understand your question. Try asking:\n- "What is in the [folder] folder?"\n- "Where is [filename]?"\n- "What technologies are used?"\n- "How do I run this?"\n- "How many files are there?"`;
      
      default:
        return `## ❓ Question Not Understood\n\nPlease rephrase your question.`;
    }
  } catch (error) {
    console.error('❌ Error generating response:', error);
    return `## ❌ Error\n\nAn error occurred while processing your question.`;
  }
}

// Made with Bob
