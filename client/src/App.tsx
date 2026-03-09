import { startTransition, useDeferredValue, useState, type ReactNode } from 'react';
import styled from '@emotion/styled';
import useSWR from 'swr';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import type { GoldHistoryRange, GoldChartPoint } from '@shared/gold';
import { getHistory, getSpot } from './api';

const Shell = styled.main`
  padding: 24px;

  @media (min-width: 768px) {
    padding: 40px;
  }
`;

const Hero = styled.section`
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 20px;
  align-items: stretch;
  margin-bottom: 24px;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

const HeroPanel = styled.div`
  padding: 28px;
  border-radius: var(--radius-xl);
  background:
    linear-gradient(135deg, rgba(255, 248, 235, 0.98), rgba(242, 226, 188, 0.92)),
    var(--surface-strong);
  box-shadow: var(--shadow);
  border: 1px solid var(--border);
`;

const InsightsPanel = styled(HeroPanel)`
  background:
    linear-gradient(180deg, rgba(253, 249, 242, 0.94), rgba(250, 239, 216, 0.88)),
    var(--surface);
`;

const Eyebrow = styled.p`
  margin: 0 0 12px;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 0.75rem;
`;

const Headline = styled.h1`
  margin: 0;
  font-size: clamp(2.2rem, 5vw, 4.6rem);
  line-height: 0.95;
  max-width: 10ch;
`;

const HeroCopy = styled.p`
  max-width: 58ch;
  color: var(--muted);
  line-height: 1.6;
  margin: 16px 0 0;
`;

const PriceStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 28px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const PriceCard = styled.div`
  padding: 18px;
  border-radius: var(--radius-lg);
  background: rgba(255, 252, 246, 0.68);
  border: 1px solid rgba(111, 80, 24, 0.08);
`;

const PriceLabel = styled.div`
  color: var(--muted);
  font-size: 0.9rem;
`;

const PriceValue = styled.div`
  margin-top: 6px;
  font-size: clamp(1.7rem, 3vw, 2.4rem);
  font-weight: 700;
`;

const Delta = styled.div<{ positive: boolean }>`
  margin-top: 10px;
  color: ${({ positive }) => (positive ? 'var(--success)' : 'var(--danger)')};
  font-weight: 600;
`;

const MiniGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 20px;
`;

const MiniCard = styled.div`
  padding: 16px;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.58);
  border: 1px solid var(--border);
`;

const DashboardGrid = styled.section`
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 20px;
`;

const Panel = styled('article', {
  shouldForwardProp: (prop) => prop !== 'span'
})<{ span?: number }>`
  grid-column: span ${({ span = 6 }) => span};
  min-height: 340px;
  padding: 22px;
  border-radius: var(--radius-xl);
  background: var(--surface);
  border: 1px solid var(--border);
  box-shadow: var(--shadow);

  @media (max-width: 1200px) {
    grid-column: span 12;
  }
`;

const PanelHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
`;

const PanelTitle = styled.h2`
  margin: 0;
  font-size: 1.2rem;
`;

const PanelCopy = styled.p`
  margin: 6px 0 0;
  color: var(--muted);
`;

const RangeTabs = styled.div`
  display: inline-flex;
  background: rgba(164, 126, 53, 0.1);
  border-radius: 999px;
  padding: 4px;
  gap: 4px;
`;

const RangeButton = styled.button<{ active: boolean }>`
  border: 0;
  padding: 8px 14px;
  border-radius: 999px;
  cursor: pointer;
  background: ${({ active }) => (active ? 'var(--accent)' : 'transparent')};
  color: ${({ active }) => (active ? 'white' : 'var(--text)')};
  transition: background 160ms ease, color 160ms ease;
`;

const StatusBox = styled.div`
  padding: 18px;
  border-radius: var(--radius-lg);
  background: rgba(255, 250, 242, 0.9);
  border: 1px solid var(--border);
  color: var(--muted);
  min-height: 240px;
  display: grid;
  place-items: center;
  text-align: center;
`;

const Footer = styled.footer`
  margin-top: 24px;
  color: var(--muted);
  font-size: 0.9rem;
`;

const chartRanges: GoldHistoryRange[] = ['1d', '7d', '30d'];

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2
});

const cnyCurrency = new Intl.NumberFormat('zh-CN', {
  style: 'currency',
  currency: 'CNY',
  maximumFractionDigits: 2
});

function formatDelta(value: number, percent: number, formatter: Intl.NumberFormat) {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${formatter.format(value)} (${sign}${percent.toFixed(2)}%)`;
}

function getInsightCards(points: GoldChartPoint[] | undefined) {
  if (!points || points.length < 2) {
    return [];
  }

  const first = points[0];
  const last = points[points.length - 1];
  const spread = Math.max(...points.map((point) => point.usdPerOunce)) - Math.min(...points.map((point) => point.usdPerOunce));

  return [
    {
      label: 'Range move',
      value: `${((last.usdPerOunce - first.usdPerOunce) / first.usdPerOunce * 100).toFixed(2)}%`
    },
    {
      label: 'Price spread',
      value: currency.format(spread)
    }
  ];
}

function ChartState({
  loading,
  error,
  children
}: {
  loading: boolean;
  error: Error | undefined;
  children: ReactNode;
}) {
  if (loading) {
    return <StatusBox>Loading market data...</StatusBox>;
  }

  if (error) {
    return <StatusBox>{error.message}</StatusBox>;
  }

  return <>{children}</>;
}

export default function App() {
  const [selectedRange, setSelectedRange] = useState<GoldHistoryRange>('7d');
  const deferredRange = useDeferredValue(selectedRange);

  const {
    data: spot,
    error: spotError,
    isLoading: spotLoading
  } = useSWR('/api/gold/spot', getSpot, {
    refreshInterval: 5 * 60 * 1000,
    dedupingInterval: 60 * 1000
  });

  const {
    data: history,
    error: historyError,
    isLoading: historyLoading
  } = useSWR(['/api/gold/history', deferredRange], () => getHistory(deferredRange), {
    dedupingInterval: 60 * 1000
  });

  const insights = getInsightCards(history?.points);
  const latestPoint = history?.points.at(-1);

  return (
    <Shell>
      <Hero>
        <HeroPanel>
          <Eyebrow>Live Market Dashboard</Eyebrow>
          <Headline>Gold price motion with a clean USD and CNY read.</Headline>
          <HeroCopy>
            Track the live ounce price, short-term momentum, and recent range behavior without exposing your API key in the browser.
          </HeroCopy>
          <PriceStrip>
            <PriceCard>
              <PriceLabel>Spot price</PriceLabel>
              <PriceValue>{spot ? currency.format(spot.usdPerOunce) : '--'}</PriceValue>
              <Delta positive={(spot?.changeUsd ?? 0) >= 0}>
                {spot ? formatDelta(spot.changeUsd, spot.changeUsdPercent, currency) : 'Waiting for upstream data'}
              </Delta>
            </PriceCard>
            <PriceCard>
              <PriceLabel>Converted to CNY</PriceLabel>
              <PriceValue>{spot ? cnyCurrency.format(spot.cnyPerOunce) : '--'}</PriceValue>
              <Delta positive={(spot?.changeCny ?? 0) >= 0}>
                {spot ? formatDelta(spot.changeCny, spot.changeCnyPercent, cnyCurrency) : 'Server sync pending'}
              </Delta>
            </PriceCard>
          </PriceStrip>
        </HeroPanel>

        <InsightsPanel>
          <Eyebrow>Session Notes</Eyebrow>
          <PanelTitle>Responsive summary</PanelTitle>
          <PanelCopy>
            The dashboard keeps pricing above the fold on phones and expands into chart-heavy panels on larger screens.
          </PanelCopy>
          <MiniGrid>
            <MiniCard>
              <PriceLabel>Data source</PriceLabel>
              <PriceValue>{spot?.source ?? 'Server proxy'}</PriceValue>
            </MiniCard>
            <MiniCard>
              <PriceLabel>Last update</PriceLabel>
              <PriceValue>{spot ? new Date(spot.timestamp).toLocaleTimeString() : '--'}</PriceValue>
            </MiniCard>
            <MiniCard>
              <PriceLabel>Chart focus</PriceLabel>
              <PriceValue>{selectedRange}</PriceValue>
            </MiniCard>
            <MiniCard>
              <PriceLabel>Latest range point</PriceLabel>
              <PriceValue>{latestPoint ? currency.format(latestPoint.usdPerOunce) : '--'}</PriceValue>
            </MiniCard>
          </MiniGrid>
        </InsightsPanel>
      </Hero>

      <DashboardGrid>
        <Panel span={7}>
          <PanelHeader>
            <div>
              <PanelTitle>Trend line</PanelTitle>
              <PanelCopy>Overall gold price direction in the selected range.</PanelCopy>
            </div>
            <RangeTabs role="tablist" aria-label="History range">
              {chartRanges.map((range) => (
                <RangeButton
                  key={range}
                  active={selectedRange === range}
                  onClick={() => {
                    startTransition(() => setSelectedRange(range));
                  }}
                >
                  {range}
                </RangeButton>
              ))}
            </RangeTabs>
          </PanelHeader>
          <ChartState loading={historyLoading} error={historyError}>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={history?.points}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(84, 58, 24, 0.12)" />
                <XAxis dataKey="label" tick={{ fill: '#6f5d47', fontSize: 12 }} minTickGap={24} />
                <YAxis tick={{ fill: '#6f5d47', fontSize: 12 }} domain={['auto', 'auto']} />
                <Tooltip />
                <Line type="monotone" dataKey="usdPerOunce" stroke="#9b6b20" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartState>
        </Panel>

        <Panel span={5}>
          <PanelHeader>
            <div>
              <PanelTitle>Momentum pulse</PanelTitle>
              <PanelCopy>Area view for the most recent movement inside the selected window.</PanelCopy>
            </div>
          </PanelHeader>
          <ChartState loading={historyLoading} error={historyError}>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={history?.points}>
                <defs>
                  <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c48b2f" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#c48b2f" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(84, 58, 24, 0.12)" />
                <XAxis dataKey="label" tick={{ fill: '#6f5d47', fontSize: 12 }} minTickGap={24} />
                <YAxis tick={{ fill: '#6f5d47', fontSize: 12 }} domain={['auto', 'auto']} />
                <Tooltip />
                <Area type="monotone" dataKey="usdPerOunce" stroke="#c48b2f" fill="url(#goldArea)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartState>
        </Panel>

        <Panel span={7}>
          <PanelHeader>
            <div>
              <PanelTitle>USD vs CNY comparison</PanelTitle>
              <PanelCopy>Same gold movement, two currency views, normalized through the backend.</PanelCopy>
            </div>
          </PanelHeader>
          <ChartState loading={historyLoading} error={historyError}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={history?.points}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(84, 58, 24, 0.12)" />
                <XAxis dataKey="label" tick={{ fill: '#6f5d47', fontSize: 12 }} minTickGap={24} />
                <YAxis yAxisId="left" tick={{ fill: '#6f5d47', fontSize: 12 }} orientation="left" />
                <YAxis yAxisId="right" tick={{ fill: '#6f5d47', fontSize: 12 }} orientation="right" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="usdPerOunce" name="USD/oz" fill="#9b6b20" radius={[6, 6, 0, 0]} />
                <Bar yAxisId="right" dataKey="cnyPerOunce" name="CNY/oz" fill="#3e7c67" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartState>
        </Panel>

        <Panel span={5}>
          <PanelHeader>
            <div>
              <PanelTitle>Range insights</PanelTitle>
              <PanelCopy>Fast readouts for the selected history window.</PanelCopy>
            </div>
          </PanelHeader>
          <ChartState loading={historyLoading} error={historyError}>
            <MiniGrid>
              {insights.map((insight) => (
                <MiniCard key={insight.label}>
                  <PriceLabel>{insight.label}</PriceLabel>
                  <PriceValue>{insight.value}</PriceValue>
                </MiniCard>
              ))}
              <MiniCard>
                <PriceLabel>Next refresh</PriceLabel>
                <PriceValue>{spot ? new Date(spot.staleAt).toLocaleTimeString() : '--'}</PriceValue>
              </MiniCard>
              <MiniCard>
                <PriceLabel>State</PriceLabel>
                <PriceValue>{spotLoading || historyLoading ? 'Syncing' : spotError || historyError ? 'Error' : 'Live'}</PriceValue>
              </MiniCard>
            </MiniGrid>
          </ChartState>
        </Panel>
      </DashboardGrid>

      <Footer>
        Data is fetched through the local Express proxy to keep the upstream provider key off the client.
      </Footer>
    </Shell>
  );
}
