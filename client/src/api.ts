import type { GoldHistoryRange, GoldHistoryResponse, GoldSpotResponse } from '@shared/gold';

async function request<T>(input: string): Promise<T> {
  const response = await fetch(input);

  if (!response.ok) {
    const message = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(message?.message ?? `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function getSpot() {
  return request<GoldSpotResponse>('/api/gold/spot');
}

export function getHistory(range: GoldHistoryRange) {
  return request<GoldHistoryResponse>(`/api/gold/history?range=${range}`);
}

