export type GoldHistoryRange = '1d' | '7d' | '30d';

export type GoldChartPoint = {
  timestamp: string;
  label: string;
  usdPerOunce: number;
  cnyPerOunce: number;
};

export type GoldSpotResponse = {
  timestamp: string;
  usdPerOunce: number;
  cnyPerOunce: number;
  changeUsd: number;
  changeUsdPercent: number;
  changeCny: number;
  changeCnyPercent: number;
  source: string;
  staleAt: string;
};

export type GoldHistoryResponse = {
  range: GoldHistoryRange;
  generatedAt: string;
  source: string;
  points: GoldChartPoint[];
};
