import cors from 'cors';
import express from 'express';
import { ZodError } from 'zod';
import { ApiError } from './errors.js';
import { createGoldRouter } from './routes/goldRoutes.js';
import { GoldService } from './services/goldService.js';

export function createApp(goldService: GoldService) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_request, response) => {
    response.json({ ok: true });
  });

  app.use('/api/gold', createGoldRouter(goldService));

  app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
    if (error instanceof ZodError) {
      response.status(400).json({ message: error.issues[0]?.message ?? 'Invalid request' });
      return;
    }

    if (error instanceof ApiError) {
      response.status(error.statusCode).json({ message: error.message });
      return;
    }

    console.error(error);
    response.status(500).json({ message: 'Unexpected server error' });
  });

  return app;
}

