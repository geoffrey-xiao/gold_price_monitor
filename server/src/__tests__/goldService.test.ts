import { describe, expect, it, vi } from 'vitest';
import type { GoldChartPoint, GoldHistoryRange } from '../../../shared/gold.js';
import { MemoryCache } from '../services/cache.js';
import { GoldService } from '../services/goldService.js';

function createProvider() {
  return {
    getLatestSnapshot: vi.fn().mockResolvedValue({
      timestamp: '2026-03-09T10:00:00.000Z',
      usdPerOunce: 2195.5,
      cnyPerOunce: 15780.2
    }),
    getPreviousCloseSnapshot: vi.fn().mockResolvedValue({
      timestamp: '2026-03-08T10:00:00.000Z',
      usdPerOunce: 2180.5,
      cnyPerOunce: 15660.2
    }),
    getHistory: vi.fn().mockImplementation(async (range: GoldHistoryRange): Promise<GoldChartPoint[]> => [
      {
        timestamp: '2026-03-08T00:00:00.000Z',
        label: range,
        usdPerOunce: 2180.5,
        cnyPerOunce: 15660.2
      }
    ])
  };
}

describe('GoldService', () => {
  it('maps spot data with daily deltas', async () => {
    const provider = createProvider();
    const service = new GoldService(provider as never, new MemoryCache());

    const response = await service.getSpot();

    expect(response.usdPerOunce).toBe(2195.5);
    expect(response.changeUsd).toBe(15);
    expect(response.changeUsdPercent).toBeCloseTo(0.688, 2);
    expect(response.source).toBe('MetalpriceAPI');
  });

  it('caches spot responses inside the TTL window', async () => {
    const provider = createProvider();
    const service = new GoldService(provider as never, new MemoryCache());

    await service.getSpot();
    await service.getSpot();

    expect(provider.getLatestSnapshot).toHaveBeenCalledTimes(1);
    expect(provider.getPreviousCloseSnapshot).toHaveBeenCalledTimes(1);
  });

  it('returns normalized history data for the requested range', async () => {
    const provider = createProvider();
    const service = new GoldService(provider as never, new MemoryCache());

    const response = await service.getHistory('30d');

    expect(provider.getHistory).toHaveBeenCalledWith('30d');
    expect(response.range).toBe('30d');
    expect(response.points).toHaveLength(1);
  });

  it('falls back to mock spot data when no provider is configured', async () => {
    const service = new GoldService(null, new MemoryCache());

    const response = await service.getSpot();

    expect(response.source).toBe('Mock data');
    expect(response.usdPerOunce).toBeGreaterThan(0);
  });

  it('falls back to mock history data when the provider fails', async () => {
    const provider = {
      getLatestSnapshot: vi.fn(),
      getPreviousCloseSnapshot: vi.fn(),
      getHistory: vi.fn().mockRejectedValue(new Error('boom'))
    };
    const service = new GoldService(provider as never, new MemoryCache());

    const response = await service.getHistory('7d');

    expect(response.source).toBe('Mock data');
    expect(response.points).toHaveLength(7);
  });
});
