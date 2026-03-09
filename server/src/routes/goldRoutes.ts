import { Router } from 'express';
import { z } from 'zod';
import { GoldService } from '../services/goldService.js';

const querySchema = z.object({
  range: z.enum(['1d', '7d', '30d']).default('7d')
});

export function createGoldRouter(goldService: GoldService) {
  const router = Router();

  router.get('/spot', async (_request, response, next) => {
    try {
      response.json(await goldService.getSpot());
    } catch (error) {
      next(error);
    }
  });

  router.get('/history', async (request, response, next) => {
    try {
      const query = querySchema.parse(request.query);
      response.json(await goldService.getHistory(query.range));
    } catch (error) {
      next(error);
    }
  });

  return router;
}

