import { describe, expect, it, vi } from 'vitest';
import { MetalPriceApiClient } from '../services/metalPriceApi.js';

describe('MetalPriceApiClient', () => {
  it('builds daily history from dated snapshot endpoints', async () => {
    const fetchImpl = vi.fn(async (input: URL | RequestInfo) => {
      const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url);
      const day = url.pathname.split('/').pop();

      return new Response(
        JSON.stringify({
          success: true,
          timestamp: Date.parse(`${day}T12:00:00.000Z`) / 1000,
          base: 'USD',
          rates: {
            XAU: 0.0005,
            CNY: 7.2
          }
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
    });

    const client = new MetalPriceApiClient('test-key', 'https://example.com/v1', fetchImpl as typeof fetch);

    const history = await client.getHistory('7d');

    expect(fetchImpl).toHaveBeenCalledTimes(7);
    expect(history).toHaveLength(7);
    expect(history[0]?.timestamp).toMatch(/T00:00:00.000Z$/);
    expect(history[0]?.usdPerOunce).toBe(2000);
    expect(history[0]?.cnyPerOunce).toBe(14400);
    expect(history[0]?.label).not.toMatch(/:/);
  });
});
