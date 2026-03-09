import type { GoldChartPoint, GoldHistoryRange, GoldHistoryResponse, GoldSpotResponse } from '../../../shared/gold.js';

const BASE_USD = 2198;
const BASE_CNY = 15820;

export function createMockSpotResponse(now = new Date()): GoldSpotResponse {
  const latestUsd = BASE_USD + wave(now.getTime(), 14, 0.9);
  const previousUsd = latestUsd - 11.4;
  const latestCny = BASE_CNY + wave(now.getTime(), 90, 1.1);
  const previousCny = latestCny - 83.5;
  const changeUsd = latestUsd - previousUsd;
  const changeCny = latestCny - previousCny;

  return {
    timestamp: now.toISOString(),
    usdPerOunce: round(latestUsd),
    cnyPerOunce: round(latestCny),
    changeUsd: round(changeUsd),
    changeUsdPercent: round((changeUsd / previousUsd) * 100),
    changeCny: round(changeCny),
    changeCnyPercent: round((changeCny / previousCny) * 100),
    source: 'Mock data',
    staleAt: new Date(now.getTime() + 5 * 60 * 1000).toISOString()
  };
}

export function createMockHistoryResponse(range: GoldHistoryRange, now = new Date()): GoldHistoryResponse {
  return {
    range,
    generatedAt: now.toISOString(),
    source: 'Mock data',
    points: createMockHistoryPoints(range, now)
  };
}

function createMockHistoryPoints(range: GoldHistoryRange, now: Date): GoldChartPoint[] {
  const count = range === '1d' ? 24 : range === '7d' ? 7 : 30;
  const stepMs = range === '1d' ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const startTime = now.getTime() - stepMs * (count - 1);

  return Array.from({ length: count }, (_, index) => {
    const timestamp = new Date(startTime + index * stepMs);
    const usdPerOunce = BASE_USD + wave(index, 18, 0.7) + index * 0.6;
    const cnyPerOunce = BASE_CNY + wave(index, 120, 0.8) + index * 4.8;

    return {
      timestamp: timestamp.toISOString(),
      label: formatLabel(timestamp, range),
      usdPerOunce: round(usdPerOunce),
      cnyPerOunce: round(cnyPerOunce)
    };
  });
}

function formatLabel(timestamp: Date, range: GoldHistoryRange) {
  if (range === '1d') {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: false,
      timeZone: 'UTC'
    }).format(timestamp);
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(timestamp);
}

function wave(input: number, amplitude: number, frequency: number) {
  return Math.sin(input * frequency) * amplitude;
}

function round(value: number) {
  return Number(value.toFixed(2));
}
