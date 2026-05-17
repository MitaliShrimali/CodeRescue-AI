import { Router, Request, Response } from 'express';
import { BobAnalysisService } from '../services/bobAnalysisService.js';
import { BobAnalyzeRequest, BobAnalyzeResponse } from '../types/bobAnalysis.js';

export const bobAnalyzeRouter = Router();

// Initialize Bob analysis service
const bobAnalysisService = new BobAnalysisService();

/**
 * POST /api/bob/analyze
 * Analyze repository with AI-powered insights
 * 
 * Request body:
 * {
 *   fileTree: FileNode[],
 *   stats?: { totalFiles, totalDirs, languages, projectType },
 *   options?: { depth: 'quick' | 'detailed', focus: string[] }
 * }
 * 
 * Response:
 * {
 *   summary: ProjectSummary,
 *   architecture: ArchitectureOverview,
 *   keyModules: KeyModule[],
 *   recommendations: string[],
 *   metadata: { analyzedAt, aiProvider, processingTime }
 * }
 */
bobAnalyzeRouter.post('/', async (req: Request, res: Response) => {
  const startTime = Date.now();
  
  try {
    console.log('\n============================================================');
    console.log('🤖 Bob Analysis Request Received');
    console.log('============================================================');
    
    const request: BobAnalyzeRequest = req.body;

    // Validate request
    if (!request.fileTree || !Array.isArray(request.fileTree)) {
      console.error('[Bob Analyze] ❌ Invalid request: fileTree is required');
      return res.status(400).json({
        error: 'Invalid request: fileTree array is required',
        details: 'The fileTree field must be a non-empty array of FileNode objects',
      });
    }

    if (request.fileTree.length === 0) {
      console.error('[Bob Analyze] ❌ Invalid request: fileTree is empty');
      return res.status(400).json({
        error: 'Invalid request: fileTree cannot be empty',
        details: 'Please provide at least one file or directory in the fileTree',
      });
    }

    // Log request details
    console.log(`📊 File tree items: ${request.fileTree.length}`);
    if (request.stats) {
      console.log(`📈 Stats provided: ${request.stats.totalFiles} files, ${request.stats.totalDirs} dirs`);
    }
    if (request.options) {
      console.log(`⚙️  Options: depth=${request.options.depth || 'detailed'}, focus=${request.options.focus?.join(', ') || 'none'}`);
    }

    // Perform analysis
    console.log('🔍 Starting Bob analysis...');
    const result: BobAnalyzeResponse = await bobAnalysisService.analyze(request);

    // Log success
    const totalTime = Date.now() - startTime;
    console.log('============================================================');
    console.log(`✅ Bob Analysis Complete`);
    console.log(`⏱️  Total time: ${totalTime}ms`);
    console.log(`🤖 AI Provider: ${result.metadata.aiProvider}`);
    console.log(`📝 Summary: ${result.summary.projectType}`);
    console.log(`🏗️  Architecture: ${result.architecture.pattern}`);
    console.log(`📦 Key Modules: ${result.keyModules.length}`);
    console.log(`💡 Recommendations: ${result.recommendations.length}`);
    console.log('============================================================\n');

    // Return results
    res.json(result);

  } catch (error: any) {
    const totalTime = Date.now() - startTime;
    console.error('============================================================');
    console.error('❌ Bob Analysis Error');
    console.error('============================================================');
    console.error(`Error: ${error.message}`);
    console.error(`Stack: ${error.stack}`);
    console.error(`Time elapsed: ${totalTime}ms`);
    console.error('============================================================\n');

    res.status(500).json({
      error: error.message || 'Failed to analyze repository',
      details: 'An error occurred during Bob analysis. Please check the logs for more information.',
      timestamp: new Date().toISOString(),
    });
  }
});

/**
 * GET /api/bob/analyze/health
 * Health check endpoint
 */
bobAnalyzeRouter.get('/health', (req: Request, res: Response) => {
  console.log('[Bob Analyze] Health check requested');
  
  const hasOpenAI = !!process.env.OPENAI_API_KEY;
  const hasIBMBob = !!process.env.IBM_WATSONX_API_KEY;
  
  res.json({
    status: 'healthy',
    service: 'Bob Analysis',
    aiProviders: {
      openai: hasOpenAI ? 'available' : 'not configured',
      ibmBob: hasIBMBob ? 'available' : 'not configured',
      mock: 'always available',
    },
    timestamp: new Date().toISOString(),
  });
});

// Made with Bob