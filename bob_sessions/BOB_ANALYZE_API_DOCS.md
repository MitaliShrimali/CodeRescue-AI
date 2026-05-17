# Bob Analyze API Documentation

## Overview
The `/api/bob/analyze` endpoint provides AI-powered repository analysis using IBM Bob (watsonx.ai) or OpenAI as fallback. It returns structured insights including project summary, architecture overview, key modules, and recommendations.

## Endpoint

### POST /api/bob/analyze

Analyzes a repository structure and returns comprehensive insights.

**URL:** `http://localhost:5000/api/bob/analyze`

**Method:** `POST`

**Content-Type:** `application/json`

---

## Request Format

### Request Body

```typescript
{
  fileTree: FileNode[];           // Required: Repository file structure
  stats?: {                       // Optional: Pre-computed statistics
    totalFiles: number;
    totalDirs: number;
    languages: string[];
    projectType?: string;
  };
  options?: {                     // Optional: Analysis options
    depth?: 'quick' | 'detailed'; // Default: 'detailed'
    focus?: string[];             // Areas to focus on
  };
}
```

### FileNode Structure

```typescript
interface FileNode {
  name: string;        // File or directory name
  path: string;        // Full path
  type: 'file' | 'dir'; // Type
  size?: number;       // File size in bytes (optional)
  children?: FileNode[]; // Child nodes for directories
}
```

### Example Request

```json
{
  "fileTree": [
    {
      "name": "src",
      "path": "src",
      "type": "dir",
      "children": [
        {
          "name": "components",
          "path": "src/components",
          "type": "dir",
          "children": [
            {
              "name": "Header.tsx",
              "path": "src/components/Header.tsx",
              "type": "file",
              "size": 1024
            }
          ]
        }
      ]
    },
    {
      "name": "package.json",
      "path": "package.json",
      "type": "file",
      "size": 512
    }
  ],
  "options": {
    "depth": "detailed",
    "focus": ["architecture", "security"]
  }
}
```

---

## Response Format

### Success Response (200 OK)

```typescript
{
  summary: {
    description: string;           // What the project does
    projectType: string;           // Framework/type (e.g., "Next.js")
    primaryLanguages: string[];    // Main languages used
    complexity: 'simple' | 'moderate' | 'complex';
    estimatedSize: string;         // "Small", "Medium", "Large"
  };
  architecture: {
    pattern: string;               // Architecture pattern
    layers: Array<{
      name: string;                // Layer name (e.g., "Frontend")
      description: string;         // What this layer does
      location: string[];          // Folder paths
      technologies: string[];      // Technologies used
    }>;
    dataFlow: string;              // How data flows
    keyTechnologies: Array<{
      name: string;                // Technology name
      category: 'framework' | 'library' | 'tool' | 'database';
      purpose: string;             // Why it's used
    }>;
  };
  keyModules: Array<{
    name: string;                  // Module name
    path: string;                  // File/folder path
    type: 'component' | 'service' | 'utility' | 'config' | 'route';
    purpose: string;               // What it does
    importance: 'critical' | 'important' | 'supporting';
    dependencies: string[];        // Related modules
  }>;
  recommendations: string[];       // Actionable suggestions
  metadata: {
    analyzedAt: string;            // ISO timestamp
    aiProvider: 'ibm-bob' | 'openai' | 'mock';
    processingTime: number;        // Milliseconds
  };
}
```

### Example Response

```json
{
  "summary": {
    "description": "This is a Next.js project built with Next.js and React.",
    "projectType": "Next.js",
    "primaryLanguages": ["TypeScript", "JavaScript"],
    "complexity": "simple",
    "estimatedSize": "Small"
  },
  "architecture": {
    "pattern": "Full-stack with API Routes",
    "layers": [
      {
        "name": "Frontend",
        "description": "User interface and components",
        "location": ["components/", "pages/", "app/"],
        "technologies": ["React", "TypeScript"]
      },
      {
        "name": "API Layer",
        "description": "Backend API routes",
        "location": ["pages/api/", "app/api/"],
        "technologies": ["Next.js API Routes"]
      }
    ],
    "dataFlow": "Client → Components → API → Services → Data",
    "keyTechnologies": [
      {
        "name": "Next.js",
        "category": "framework",
        "purpose": "Full-stack React framework with SSR and API routes"
      },
      {
        "name": "TypeScript",
        "category": "tool",
        "purpose": "Static type checking for JavaScript"
      }
    ]
  },
  "keyModules": [
    {
      "name": "package.json",
      "path": "package.json",
      "type": "config",
      "purpose": "Project dependencies and scripts configuration",
      "importance": "critical",
      "dependencies": []
    }
  ],
  "recommendations": [
    "Add automated tests to improve code quality and reliability",
    "Consider adding Docker for consistent deployment environments",
    "Implement CI/CD pipeline for automated testing and deployment"
  ],
  "metadata": {
    "analyzedAt": "2026-05-17T08:32:16.820Z",
    "aiProvider": "mock",
    "processingTime": 2
  }
}
```

---

## Error Responses

### 400 Bad Request

**Missing fileTree:**
```json
{
  "error": "Invalid request: fileTree array is required",
  "details": "The fileTree field must be a non-empty array of FileNode objects"
}
```

**Empty fileTree:**
```json
{
  "error": "Invalid request: fileTree cannot be empty",
  "details": "Please provide at least one file or directory in the fileTree"
}
```

### 500 Internal Server Error

```json
{
  "error": "Failed to analyze repository",
  "details": "An error occurred during Bob analysis. Please check the logs for more information.",
  "timestamp": "2026-05-17T08:32:16.820Z"
}
```

---

## Health Check Endpoint

### GET /api/bob/analyze/health

Check the status of the Bob Analysis service and available AI providers.

**Response:**
```json
{
  "status": "healthy",
  "service": "Bob Analysis",
  "aiProviders": {
    "openai": "available" | "not configured",
    "ibmBob": "available" | "not configured",
    "mock": "always available"
  },
  "timestamp": "2026-05-17T08:32:16.747Z"
}
```

---

## AI Provider Priority

The service uses AI providers in the following order:

1. **IBM Bob (watsonx.ai)** - Primary provider
   - Requires: `IBM_WATSONX_API_KEY`, `IBM_WATSONX_PROJECT_ID`
   - Model: `ibm/granite-13b-chat-v2` (configurable)

2. **OpenAI** - Fallback provider
   - Requires: `OPENAI_API_KEY`
   - Model: `gpt-3.5-turbo`

3. **Mock** - Always available
   - Pattern-based analysis
   - No API key required

---

## Environment Variables

Configure AI providers using these environment variables:

```bash
# IBM Bob (watsonx.ai) - Primary
IBM_WATSONX_API_KEY=your_api_key_here
IBM_WATSONX_PROJECT_ID=your_project_id_here
IBM_WATSONX_ENDPOINT=https://us-south.ml.cloud.ibm.com
IBM_WATSONX_MODEL_ID=ibm/granite-13b-chat-v2

# OpenAI - Fallback
OPENAI_API_KEY=your_openai_key_here
```

---

## Usage Examples

### cURL

```bash
curl -X POST http://localhost:5000/api/bob/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "fileTree": [
      {
        "name": "src",
        "path": "src",
        "type": "dir",
        "children": []
      }
    ],
    "options": {
      "depth": "detailed"
    }
  }'
```

### JavaScript/Node.js

```javascript
const response = await fetch('http://localhost:5000/api/bob/analyze', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    fileTree: [
      {
        name: 'src',
        path: 'src',
        type: 'dir',
        children: [],
      },
    ],
    options: {
      depth: 'detailed',
      focus: ['architecture', 'security'],
    },
  }),
});

const analysis = await response.json();
console.log(analysis.summary.projectType);
```

### Python

```python
import requests

response = requests.post(
    'http://localhost:5000/api/bob/analyze',
    json={
        'fileTree': [
            {
                'name': 'src',
                'path': 'src',
                'type': 'dir',
                'children': []
            }
        ],
        'options': {
            'depth': 'detailed'
        }
    }
)

analysis = response.json()
print(analysis['summary']['projectType'])
```

---

## Performance

- **Average Response Time:** 1-3 seconds (mock), 3-5 seconds (AI)
- **Rate Limit:** 10 requests per minute per IP (recommended)
- **Max File Tree Size:** 1000 nodes (recommended)
- **Timeout:** 30 seconds

---

## Best Practices

1. **Optimize File Tree:**
   - Send only necessary files and directories
   - Exclude `node_modules`, `.git`, build artifacts
   - Limit depth to 5-6 levels

2. **Use Stats Parameter:**
   - Pre-compute statistics when available
   - Reduces processing time

3. **Choose Appropriate Depth:**
   - Use `quick` for fast overviews
   - Use `detailed` for comprehensive analysis

4. **Handle Errors Gracefully:**
   - Implement retry logic for 500 errors
   - Validate fileTree before sending

5. **Cache Results:**
   - Cache analysis results by repository hash
   - TTL: 1 hour for active development

---

## Troubleshooting

### Issue: "No AI service available"
**Solution:** Configure at least one AI provider (IBM Bob or OpenAI) via environment variables.

### Issue: Slow response times
**Solution:** 
- Reduce file tree size
- Use `quick` depth option
- Pre-compute stats

### Issue: Inaccurate analysis
**Solution:**
- Ensure file tree includes key files (package.json, config files)
- Use `detailed` depth option
- Provide stats parameter

---

## Changelog

### v1.0.0 (2026-05-17)
- Initial release
- IBM Bob integration
- OpenAI fallback
- Mock provider
- Comprehensive analysis structure

---

**Made with Bob** 🤖