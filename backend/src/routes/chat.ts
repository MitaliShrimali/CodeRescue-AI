import { Router, Request, Response, NextFunction } from 'express';
import { createError } from '../middleware/errorHandler.js';
import { generateContextualResponse } from '../services/contextualChat.js';

export const chatRouter = Router();

// Chat with codebase endpoint
chatRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { question, repoData, analysisData } = req.body;

    // Validate question
    if (!question || typeof question !== 'string' || !question.trim()) {
      throw createError('Question is required and must be a non-empty string', 400);
    }

    // Validate repoData
    if (!repoData) {
      throw createError('Repository data (repoData) is required', 400);
    }

    if (!Array.isArray(repoData)) {
      throw createError('Repository data (repoData) must be an array', 400);
    }

    // Generate contextual response based on intent classification
    console.log('📝 Question:', question);
    console.log('📦 Analyzing', repoData?.length || 0, 'repository items...');
    if (analysisData) {
      console.log('📊 Using analysis data:', analysisData.projectType);
    }
    
    const answer = generateContextualResponse(question, repoData, analysisData);

    console.log('✅ Response generated');

    // Return response
    res.json({
      success: true,
      answer,
    });
  } catch (error) {
    next(error);
  }
});

// Get conversation history endpoint (kept for future use)
chatRouter.get('/history/:conversationId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { conversationId } = req.params;

    // TODO: Implement conversation history retrieval
    res.json({
      message: 'Conversation history endpoint',
      conversationId,
      history: [],
    });
  } catch (error) {
    next(error);
  }
});

// Made with Bob
