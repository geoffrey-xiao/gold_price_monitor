import type { GoldHistoryRange, GoldHistoryResponse, GoldSpotResponse } from '../../../shared/gold.js';
import { MemoryCache } from './cache.js';
import { MetalPriceApiClient } from './metalPriceApi.js';
import { createMockHistoryResponse, createMockSpotResponse } from './mockGoldData.js';

const TTL_BY_RANGE: Record<GoldHistoryRange | 'spot', number> = {
  spot: 5 * 60 * 1000,
  '1d': 15 * 60 * 1000,
  '7d': 60 * 60 * 1000,
  '30d': 60 * 60 * 1000
};

export class GoldService {
  constructor(
    private readonly provider: MetalPriceApiClient | null,
    private readonly cache = new MemoryCache(),
    private readonly options: { useMockData?: boolean } = {}
  ) {}

  async getSpot(): Promise<GoldSpotResponse> {
    return this.cache.getOrSet('spot', TTL_BY_RANGE.spot, async () => {
      if (this.options.useMockData || !this.provider) {
        return createMockSpotResponse();
      }

      try {
        const [latest, previous] = await Promise.all([
          this.provider.getLatestSnapshot(),
          this.provider.getPreviousCloseSnapshot()
        ]);

        const changeUsd = latest.usdPerOunce - previous.usdPerOunce;
        const changeCny = latest.cnyPerOunce - previous.cnyPerOunce;

        return {
          timestamp: latest.timestamp,
          usdPerOunce: latest.usdPerOunce,
          cnyPerOunce: latest.cnyPerOunce,
          changeUsd,
          changeUsdPercent: previous.usdPerOunce === 0 ? 0 : (changeUsd / previous.usdPerOunce) * 100,
          changeCny,
          changeCnyPercent: previous.cnyPerOunce === 0 ? 0 : (changeCny / previous.cnyPerOunce) * 100,
          source: 'MetalpriceAPI',
          staleAt: new Date(Date.now() + TTL_BY_RANGE.spot).toISOString()
        };
      } catch {
        return createMockSpotResponse();
      }
    });
  }

  async getHistory(range: GoldHistoryRange): Promise<GoldHistoryResponse> {
    return this.cache.getOrSet(`history:${range}`, TTL_BY_RANGE[range], async () => {
      if (this.options.useMockData || !this.provider) {
        return createMockHistoryResponse(range);
      }

      try {
        const points = await this.provider.getHistory(range);

        return {
          range,
          generatedAt: new Date().toISOString(),
          source: 'MetalpriceAPI',
          points
        };
      } catch {
        return createMockHistoryResponse(range);
      }
    });
  }
}
