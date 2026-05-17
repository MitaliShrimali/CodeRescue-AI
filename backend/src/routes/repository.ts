import { Router, Request, Response, NextFunction } from 'express';
import { createError } from '../middleware/errorHandler.js';
import { GitHubService } from '../services/githubService.js';
import { AnalyzeRepoRequest, AnalyzeRepoResponse } from '../types/repository.js';

export const repositoryRouter = Router();

// Initialize GitHub service
const githubService = new GitHubService();

// Analyze repository endpoint
repositoryRouter.post('/analyze', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { repositoryUrl, maxDepth = 3 }: AnalyzeRepoRequest = req.body;

    if (!repositoryUrl) {
      throw createError('Repository URL is required', 400);
    }

    // Validate URL format
    if (!repositoryUrl.includes('github.com')) {
      throw createError('Only GitHub repositories are supported', 400);
    }

    // Parse repository URL
    const { owner, repo } = githubService.parseRepoUrl(repositoryUrl);

    // Get repository structure
    const structure = await githubService.getRepositoryStructure(owner, repo, maxDepth);

    // Get additional repository info
    const repoInfo = await githubService.getRepositoryInfo(owner, repo);

    const response: AnalyzeRepoResponse = {
      success: true,
      data: {
        ...structure,
        info: repoInfo,
      } as any,
    };

    res.json(response);
  } catch (error: any) {
    const response: AnalyzeRepoResponse = {
      success: false,
      error: error.message || 'Failed to analyze repository',
    };
    res.status(error.statusCode || 500).json(response);
  }
});

// Get repository structure endpoint
repositoryRouter.get('/:repoId/structure', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { repoId } = req.params;

    // TODO: Implement repository structure retrieval
    res.json({
      message: 'Repository structure endpoint',
      repoId,
      structure: [],
    });
  } catch (error) {
    next(error);
  }
});

// Get repository documentation endpoint
repositoryRouter.get('/:repoId/docs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { repoId } = req.params;

    // TODO: Implement documentation generation
    res.json({
      message: 'Repository documentation endpoint',
      repoId,
      documentation: null,
    });
  } catch (error) {
    next(error);
  }
});

// Made with Bob
