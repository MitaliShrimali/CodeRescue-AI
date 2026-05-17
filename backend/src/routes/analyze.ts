import { Router, Request, Response } from 'express';
import { AnalysisService } from '../services/analysisService.js';
import { AnalyzeRequest, AnalyzeResponse } from '../types/analysis.js';

export const analyzeRouter = Router();

// Initialize analysis service
const analysisService = new AnalysisService();

/**
 * POST /api/analyze
 * Analyze file tree and return structured insights
 */
analyzeRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { fileTree }: AnalyzeRequest = req.body;

    // Validate input
    if (!fileTree || !Array.isArray(fileTree)) {
      return res.status(400).json({
        error: 'Invalid request: fileTree array is required',
      });
    }

    if (fileTree.length === 0) {
      return res.status(400).json({
        error: 'Invalid request: fileTree cannot be empty',
      });
    }

    // Perform analysis
    const result: AnalyzeResponse = analysisService.analyze(fileTree);

    // Return results
    res.json(result);
  } catch (error: any) {
    console.error('[Analyze API] Error:', error);
    res.status(500).json({
      error: error.message || 'Failed to analyze file tree',
    });
  }
});

// Made with Bob