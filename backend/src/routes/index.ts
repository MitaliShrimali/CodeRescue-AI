import { Router } from 'express';
import { healthRouter } from './health.js';
import { repositoryRouter } from './repository.js';
import { chatRouter } from './chat.js';
import { analyzeRouter } from './analyze.js';
import { bobAnalyzeRouter } from './bobAnalyze.js';

export const apiRouter = Router();

// Mount routes directly without version prefix
apiRouter.use('/health', healthRouter);
apiRouter.use('/repository', repositoryRouter);
apiRouter.use('/chat', chatRouter);
apiRouter.use('/analyze', analyzeRouter);
apiRouter.use('/bob/analyze', bobAnalyzeRouter);

// API root endpoint
apiRouter.get('/', (req, res) => {
  res.json({
    message: 'CodeRescue AI API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      repository: '/api/repository',
      chat: '/api/chat',
      analyze: '/api/analyze',
      bobAnalyze: '/api/bob/analyze',
    },
  });
});

// Made with Bob
