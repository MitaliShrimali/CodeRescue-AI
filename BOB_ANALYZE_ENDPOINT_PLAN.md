# /bob/analyze Endpoint - Architecture Plan

## Overview
A clean, scalable backend endpoint that accepts repository data and returns AI-powered analysis including project summary, architecture overview, and key modules.

## Architecture Design

### 1. Endpoint Structure
```
POST /api/bob/analyze
```

### 2. Request Flow
```
Client Request → Route Handler → BobAnalysisService → AI Service (IBM Bob/Fallback) → Response
```

### 3. Data Models

#### Request Interface
```typescript
interface BobAnalyzeRequest {
  fileTree: FileNode[];           // Repository file structure
  stats?: {                       // Optional pre-computed stats
    totalFiles: number;
    totalDirs: number;
    languages: string[];
    projectType?: string;
  };
  options?: {
    depth?: 'quick' | 'detailed'; // Analysis depth
    focus?: string[];             // Specific areas to focus on
  };
}
```

#### Response Interface
```typescript
interface BobAnalyzeResponse {
  summary: ProjectSummary;
  architecture: ArchitectureOverview;
  keyModules: KeyModule[];
  recommendations: string[];
  metadata: {
    analyzedAt: string;
    aiProvider: 'ibm-bob' | 'openai' | 'mock';
    processingTime: number;
  };
}

interface ProjectSummary {
  description: string;            // What the project does
  projectType: string;            // Next.js, React, Python, etc.
  primaryLanguages: string[];     // Main languages used
  complexity: 'simple' | 'moderate' | 'complex';
  estimatedSize: string;          // Small, Medium, Large
}

interface ArchitectureOverview {
  pattern: string;                // MVC, Microservices, Monolith, etc.
  layers: ArchitectureLayer[];    // Frontend, Backend, Database, etc.
  dataFlow: string;               // How data moves through the system
  keyTechnologies: Technology[];  // Main tech stack
}

interface ArchitectureLayer {
  name: string;                   // e.g., "Frontend", "API Layer"
  description: string;
  location: string[];             // Folder paths
  technologies: string[];
}

interface Technology {
  name: string;
  category: 'framework' | 'library' | 'tool' | 'database';
  purpose: string;
}

interface KeyModule {
  name: string;                   // Module/component name
  path: string;                   // File/folder path
  type: 'component' | 'service' | 'utility' | 'config' | 'route';
  purpose: string;                // What it does
  importance: 'critical' | 'important' | 'supporting';
  dependencies: string[];         // Related modules
}
```

## Implementation Plan

### Phase 1: Type Definitions
**File:** `backend/src/types/bobAnalysis.ts`
- Define all interfaces for request/response
- Export types for use across services

### Phase 2: Bob Analysis Service
**File:** `backend/src/services/bobAnalysisService.ts`

**Responsibilities:**
1. **Pre-process repository data**
   - Extract key files (package.json, config files, README)
   - Identify folder structure patterns
   - Count files by type and location
   - Detect frameworks and libraries

2. **Build structured prompt for AI**
   - Create context-rich prompt with repository insights
   - Include file tree summary (not full tree)
   - Add detected patterns and technologies
   - Format for optimal AI understanding

3. **Call AI service with fallback**
   - Primary: IBM Bob (watsonx.ai)
   - Fallback: OpenAI GPT-4
   - Last resort: Intelligent mock based on patterns

4. **Parse and structure AI response**
   - Extract summary, architecture, modules
   - Validate response structure
   - Add metadata and timestamps

**Key Methods:**
```typescript
class BobAnalysisService {
  async analyze(request: BobAnalyzeRequest): Promise<BobAnalyzeResponse>
  private preprocessRepository(fileTree: FileNode[]): RepositoryContext
  private buildAIPrompt(context: RepositoryContext): string
  private callAIService(prompt: string): Promise<string>
  private parseAIResponse(response: string): BobAnalyzeResponse
  private generateFallbackAnalysis(context: RepositoryContext): BobAnalyzeResponse
}
```

### Phase 3: AI Service Integration
**File:** `backend/src/services/ibmBobService.ts`

**IBM Bob Integration:**
```typescript
class IBMBobService {
  private apiKey: string;
  private endpoint: string;
  
  async analyze(prompt: string): Promise<string>
  private buildWatsonRequest(prompt: string): WatsonRequest
  private handleWatsonResponse(response: any): string
}
```

**Environment Variables:**
```env
IBM_WATSONX_API_KEY=your_key_here
IBM_WATSONX_ENDPOINT=https://us-south.ml.cloud.ibm.com
IBM_WATSONX_PROJECT_ID=your_project_id
OPENAI_API_KEY=fallback_key_here
```

### Phase 4: Route Handler
**File:** `backend/src/routes/bobAnalyze.ts`

```typescript
import { Router } from 'express';
import { BobAnalysisService } from '../services/bobAnalysisService.js';

export const bobAnalyzeRouter = Router();
const analysisService = new BobAnalysisService();

bobAnalyzeRouter.post('/', async (req, res) => {
  try {
    const request: BobAnalyzeRequest = req.body;
    
    // Validate request
    if (!request.fileTree || !Array.isArray(request.fileTree)) {
      return res.status(400).json({
        error: 'Invalid request: fileTree is required'
      });
    }
    
    // Perform analysis
    const startTime = Date.now();
    const result = await analysisService.analyze(request);
    const processingTime = Date.now() - startTime;
    
    // Add processing time to metadata
    result.metadata.processingTime = processingTime;
    
    // Return response
    res.json(result);
    
  } catch (error: any) {
    console.error('[Bob Analyze] Error:', error);
    res.status(500).json({
      error: error.message || 'Analysis failed'
    });
  }
});
```

### Phase 5: Register Route
**File:** `backend/src/routes/index.ts`

```typescript
import { bobAnalyzeRouter } from './bobAnalyze.js';

// Add to router registration
router.use('/bob/analyze', bobAnalyzeRouter);
```

## AI Prompt Strategy

### Structured Prompt Template
```
You are Bob, an expert software architect and code analyst. Analyze this repository and provide insights.

REPOSITORY CONTEXT:
- Project Type: {detected_type}
- Total Files: {file_count}
- Languages: {languages}
- Key Technologies: {technologies}

FILE STRUCTURE SUMMARY:
{top_level_folders}
{key_files}

CONFIGURATION FILES:
{config_files_content}

YOUR TASK:
Provide a comprehensive analysis in the following JSON format:

{
  "summary": {
    "description": "Clear explanation of what this project does",
    "projectType": "Specific framework/type",
    "primaryLanguages": ["list", "of", "languages"],
    "complexity": "simple|moderate|complex",
    "estimatedSize": "Small|Medium|Large"
  },
  "architecture": {
    "pattern": "Architecture pattern used",
    "layers": [
      {
        "name": "Layer name",
        "description": "What this layer does",
        "location": ["folder/paths"],
        "technologies": ["tech", "used"]
      }
    ],
    "dataFlow": "How data flows through the system",
    "keyTechnologies": [
      {
        "name": "Technology name",
        "category": "framework|library|tool|database",
        "purpose": "Why it's used"
      }
    ]
  },
  "keyModules": [
    {
      "name": "Module name",
      "path": "file/path",
      "type": "component|service|utility|config|route",
      "purpose": "What it does",
      "importance": "critical|important|supporting",
      "dependencies": ["related", "modules"]
    }
  ],
  "recommendations": [
    "Actionable suggestions for improvement"
  ]
}

Be specific, accurate, and focus on practical insights.
```

## Scalability Considerations

### 1. Caching Strategy
- Cache analysis results by repository hash
- TTL: 1 hour for active repos
- Use Redis for distributed caching

### 2. Rate Limiting
- Limit: 10 requests per minute per IP
- Implement exponential backoff for AI calls

### 3. Async Processing
- For large repositories (>1000 files), use job queue
- Return job ID immediately, poll for results
- WebSocket support for real-time updates

### 4. Error Handling
- Graceful degradation to simpler analysis
- Detailed error logging
- User-friendly error messages

### 5. Monitoring
- Track AI provider usage and costs
- Monitor response times
- Log analysis quality metrics

## Testing Strategy

### Unit Tests
- Test repository preprocessing
- Test prompt generation
- Test response parsing
- Test fallback mechanisms

### Integration Tests
- Test full endpoint flow
- Test with various project types
- Test error scenarios
- Test AI provider fallbacks

### Sample Test Cases
```typescript
describe('Bob Analyze Endpoint', () => {
  it('should analyze a Next.js project', async () => {
    const response = await request(app)
      .post('/api/bob/analyze')
      .send({ fileTree: nextJsFileTree });
    
    expect(response.status).toBe(200);
    expect(response.body.summary.projectType).toContain('Next.js');
  });
  
  it('should handle missing fileTree', async () => {
    const response = await request(app)
      .post('/api/bob/analyze')
      .send({});
    
    expect(response.status).toBe(400);
  });
  
  it('should fallback when AI fails', async () => {
    // Mock AI failure
    const response = await request(app)
      .post('/api/bob/analyze')
      .send({ fileTree: sampleTree });
    
    expect(response.status).toBe(200);
    expect(response.body.metadata.aiProvider).toBe('mock');
  });
});
```

## API Documentation

### Endpoint
```
POST /api/bob/analyze
```

### Request Body
```json
{
  "fileTree": [
    {
      "name": "src",
      "path": "src",
      "type": "dir",
      "children": [...]
    }
  ],
  "stats": {
    "totalFiles": 150,
    "totalDirs": 25,
    "languages": ["TypeScript", "JavaScript"]
  },
  "options": {
    "depth": "detailed",
    "focus": ["architecture", "security"]
  }
}
```

### Response
```json
{
  "summary": {
    "description": "A modern Next.js application...",
    "projectType": "Next.js",
    "primaryLanguages": ["TypeScript", "JavaScript"],
    "complexity": "moderate",
    "estimatedSize": "Medium"
  },
  "architecture": {
    "pattern": "Component-based with API routes",
    "layers": [...],
    "dataFlow": "Client → API Routes → Services → Database",
    "keyTechnologies": [...]
  },
  "keyModules": [...],
  "recommendations": [
    "Consider adding error boundaries",
    "Implement API rate limiting"
  ],
  "metadata": {
    "analyzedAt": "2026-05-17T08:00:00Z",
    "aiProvider": "ibm-bob",
    "processingTime": 2500
  }
}
```

### Error Responses
```json
{
  "error": "Invalid request: fileTree is required"
}
```

## Implementation Timeline

1. **Day 1:** Type definitions and basic service structure
2. **Day 2:** IBM Bob integration and fallback logic
3. **Day 3:** Route handler and prompt engineering
4. **Day 4:** Testing and refinement
5. **Day 5:** Documentation and deployment

## Success Metrics

- Response time < 3 seconds for typical repos
- AI accuracy > 90% for project type detection
- Fallback success rate > 95%
- Zero downtime during AI provider switches
- User satisfaction > 4.5/5

---

**Made with Bob** 🤖