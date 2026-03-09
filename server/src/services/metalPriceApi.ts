import type { GoldChartPoint, GoldHistoryRange } from '../../../shared/gold.js';
import { ApiError } from '../errors.js';

type LatestResponse = {
  success: boolean;
  timestamp: number;
  base: string;
  rates: Record<string, number>;
};

type HourlyResponse = {
  success: boolean;
  base: string;
  rates: Array<{
    timestamp: number;
    rates: Record<string, number>;
  }>;
};

type Snapshot = {
  timestamp: string;
  usdPerOunce: number;
  cnyPerOunce: number;
};

const rangeDays: Record<Exclude<GoldHistoryRange, '1d'>, number> = {
  '7d': 7,
  '30d': 30
};

export class MetalPriceApiClient {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string,
    private readonly fetchImpl: typeof fetch = fetch
  ) {}

  async getLatestSnapshot(): Promise<Snapshot> {
    const data = await this.request<LatestResponse>('latest', {
      base: 'USD',
      currencies: 'XAU,CNY'
    });

    return this.toSnapshot(new Date(data.timestamp * 1000).toISOString(), data.rates);
  }

  async getPreviousCloseSnapshot(): Promise<Snapshot> {
    const target = this.formatDate(this.daysAgo(1));
    const data = await this.request<LatestResponse>(target, {
      base: 'USD',
      currencies: 'XAU,CNY'
    });

    return this.toSnapshot(new Date(data.timestamp * 1000).toISOString(), data.rates);
  }

  async getHistory(range: GoldHistoryRange): Promise<GoldChartPoint[]> {
    if (range === '1d') {
      return this.getHourlyHistory();
    }

    return this.getDailyHistory(rangeDays[range]);
  }

  private async getHourlyHistory(): Promise<GoldChartPoint[]> {
    const startDate = this.formatDate(this.daysAgo(1));
    const endDate = this.formatDate(new Date());

    const [xau, cny] = await Promise.all([
      this.request<HourlyResponse>('hourly', {
        base: 'USD',
        currency: 'XAU',
        start_date: startDate,
        end_date: endDate
      }),
      this.request<HourlyResponse>('hourly', {
        base: 'USD',
        currency: 'CNY',
        start_date: startDate,
        end_date: endDate
      })
    ]);

    const cnyByTimestamp = new Map(
      cny.rates.map((entry) => [entry.timestamp, entry.rates.CNY] as const)
    );

    return xau.rates
      .map((entry) => {
        const xauRate = entry.rates.XAU;
        const cnyRate = cnyByTimestamp.get(entry.timestamp);

        if (!xauRate || !cnyRate) {
          return null;
        }

        const date = new Date(entry.timestamp * 1000);
        return {
          timestamp: date.toISOString(),
          label: this.formatLabel(date),
          usdPerOunce: 1 / xauRate,
          cnyPerOunce: cnyRate / xauRate
        };
      })
      .filter((point): point is GoldChartPoint => point !== null);
  }

  private async getDailyHistory(days: number): Promise<GoldChartPoint[]> {
    const dates = Array.from({ length: days }, (_, index) => this.formatDate(this.daysAgo(days - index - 1)));
    const snapshots = await Promise.all(
      dates.map(async (date) => {
        const data = await this.request<LatestResponse>(date, {
          base: 'USD',
          currencies: 'XAU,CNY'
        });

        return this.toChartPoint(`${date}T00:00:00.000Z`, data.rates);
      })
    );

    return snapshots;
  }

  private async request<T>(endpoint: string, params: Record<string, string>): Promise<T> {
    const url = new URL(`${this.baseUrl.replace(/\/$/, '')}/${endpoint}`);
    url.searchParams.set('api_key', this.apiKey);
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });

    const response = await this.fetchImpl(url);

    if (!response.ok) {
      throw new ApiError(response.status, `Upstream request failed with status ${response.status}`);
    }

    const json = (await response.json()) as { success?: boolean; error?: { message?: string } };

    if (!json.success) {
      throw new ApiError(502, json.error?.message ?? 'Upstream provider returned an invalid payload');
    }

    return json as T;
  }

  private toSnapshot(timestamp: string, rates: Record<string, number>): Snapshot {
    const point = this.toChartPoint(timestamp, rates);

    return {
      timestamp: point.timestamp,
      usdPerOunce: point.usdPerOunce,
      cnyPerOunce: point.cnyPerOunce
    };
  }

  private toChartPoint(timestamp: string, rates: Record<string, number>): GoldChartPoint {
    const xauRate = rates.XAU;
    const cnyRate = rates.CNY;

    if (!xauRate || !cnyRate) {
      throw new ApiError(502, 'Provider payload is missing XAU or CNY rates');
    }

    const date = new Date(timestamp);

    return {
      timestamp: date.toISOString(),
      label: this.formatLabel(date),
      usdPerOunce: 1 / xauRate,
      cnyPerOunce: cnyRate / xauRate
    };
  }

  private daysAgo(days: number): Date {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - days);
    return date;
  }

  private formatDate(date: Date): string {
    return date.toISOString().slice(0, 10);
  }

  private formatLabel(date: Date): string {
    const sameDay = date.toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10);
    if (sameDay || date.getUTCHours() > 0) {
      return new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: false,
        timeZone: 'UTC'
      }).format(date);
    }

    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    }).format(date);
  }
}
