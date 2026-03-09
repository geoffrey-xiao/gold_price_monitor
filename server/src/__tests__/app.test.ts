import { EventEmitter } from 'node:events';
import { createRequest, createResponse } from 'node-mocks-http';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { ApiError } from '../errors.js';

async function callApp(app: { handle: (req: unknown, res: unknown, next: (error?: unknown) => void) => void }, url: string) {
  const req = createRequest({
    method: 'GET',
    url
  });
  const res = createResponse({
    eventEmitter: EventEmitter
  });

  await new Promise<void>((resolve, reject) => {
    res.on('end', resolve);
    app.handle(req, res, (error: unknown) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });

  return {
    status: res.statusCode,
    body: res._getJSONData()
  };
}

describe('createApp', () => {
  it('serves the spot endpoint', async () => {
    const app = createApp({
      getSpot: vi.fn().mockResolvedValue({
        timestamp: '2026-03-09T10:00:00.000Z',
        usdPerOunce: 2200,
        cnyPerOunce: 15800,
        changeUsd: 10,
        changeUsdPercent: 0.4,
        changeCny: 80,
        changeCnyPercent: 0.5,
        source: 'MetalpriceAPI',
        staleAt: '2026-03-09T10:05:00.000Z'
      }),
      getHistory: vi.fn()
    } as never);

    const response = await callApp(app as never, '/api/gold/spot');

    expect(response.status).toBe(200);
    expect(response.body.source).toBe('MetalpriceAPI');
  });

  it('validates history range input', async () => {
    const app = createApp({
      getSpot: vi.fn(),
      getHistory: vi.fn()
    } as never);

    const response = await callApp(app as never, '/api/gold/history?range=90d');

    expect(response.status).toBe(400);
  });

  it('returns provider errors cleanly', async () => {
    const app = createApp({
      getSpot: vi.fn().mockRejectedValue(new ApiError(502, 'Upstream unavailable')),
      getHistory: vi.fn()
    } as never);

    const response = await callApp(app as never, '/api/gold/spot');

    expect(response.status).toBe(502);
    expect(response.body.message).toContain('Upstream unavailable');
  });
});
