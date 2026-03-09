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
  width: min(1440px, calc(100% - 32px));
  margin: 0 auto;
  padding: 24px 0 40px;

  @media (min-width: 768px) {
    width: min(1440px, calc(100% - 56px));
    padding: 34px 0 56px;
  }
`;

const Hero = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(320px, 0.9fr);
  gap: 22px;
  align-items: stretch;
  margin-bottom: 24px;

  @media (max-width: 1040px) {
    grid-template-columns: 1fr;
  }
`;

const HeroPanel = styled.div`
  position: relative;
  overflow: hidden;
  padding: 28px;
  border-radius: var(--radius-xl);
  background:
    linear-gradient(145deg, rgba(255, 252, 247, 0.96), rgba(247, 238, 219, 0.9)),
    var(--surface-strong);
  box-shadow: var(--shadow);
  border: 1px solid var(--border-strong);

  &::after {
    content: '';
    position: absolute;
    inset: auto -10% -35% 38%;
    height: 240px;
    background: radial-gradient(circle, rgba(207, 151, 54, 0.14), transparent 65%);
    pointer-events: none;
  }
`;

const InsightsPanel = styled(HeroPanel)`
  background:
    linear-gradient(180deg, rgba(255, 252, 246, 0.95), rgba(244, 235, 218, 0.92)),
    var(--surface);
  display: grid;
  gap: 14px;
`;

const Eyebrow = styled.p`
  margin: 0 0 12px;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.22em;
  font-size: 0.75rem;
`;

const Headline = styled.h1`
  margin: 0;
  font-size: clamp(2.2rem, 4vw, 3.8rem);
  line-height: 0.94;
  max-width: 7ch;
`;

const HeroCopy = styled.p`
  max-width: 46ch;
  color: var(--muted);
  line-height: 1.65;
  margin: 14px 0 0;
  font-size: 1.02rem;
`;

const PriceStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 24px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const PriceCard = styled.div`
  padding: 18px;
  border-radius: var(--radius-lg);
  background: rgba(255, 255, 255, 0.52);
  border: 1px solid rgba(111, 80, 24, 0.1);
  backdrop-filter: blur(8px);
  box-shadow: var(--shadow-soft);
`;

const PriceLabel = styled.div`
  color: var(--muted);
  font-size: 0.82rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

const PriceValue = styled.div`
  margin-top: 6px;
  font-size: clamp(1.55rem, 2vw, 2.35rem);
  font-weight: 700;
  line-height: 1.05;
`;

const Delta = styled.div<{ positive: boolean }>`
  margin-top: 10px;
  color: ${({ positive }) => (positive ? 'var(--success)' : 'var(--danger)')};
  font-weight: 600;
  font-size: 0.98rem;
`;

const MiniGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
`;

const MiniCard = styled.div`
  padding: 16px;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.56);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-soft);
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
  background: linear-gradient(180deg, rgba(255, 252, 247, 0.9), rgba(252, 247, 239, 0.82));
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
  font-size: 1.15rem;
`;

const PanelCopy = styled.p`
  margin: 6px 0 0;
  color: var(--muted);
  max-width: 52ch;
`;

const RangeTabs = styled.div`
  display: inline-flex;
  background: var(--accent-soft);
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
  font-weight: 600;
`;

const StatusBox = styled.div`
  padding: 18px;
  border-radius: var(--radius-lg);
  background: rgba(255, 250, 242, 0.92);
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

const HeroTopRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
`;

const HeroBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.68);
  border: 1px solid rgba(111, 80, 24, 0.12);
  color: var(--muted);
  font-size: 0.86rem;
  font-weight: 600;
`;

const AccentDot = styled.span<{ positive?: boolean }>`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${({ positive }) => (positive === undefined ? 'var(--accent-strong)' : positive ? 'var(--success)' : 'var(--danger)')};
  box-shadow: 0 0 0 4px ${({ positive }) => (positive === undefined ? 'rgba(207, 151, 54, 0.16)' : positive ? 'rgba(23, 114, 75, 0.16)' : 'rgba(188, 75, 43, 0.16)')};
`;

const HeroMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
`;

const MetaPill = styled.div`
  padding: 9px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.54);
  border: 1px solid rgba(111, 80, 24, 0.08);
  color: var(--muted);
  font-size: 0.88rem;
`;

const RailHeader = styled.div`
  display: grid;
  gap: 6px;
`;

const RailTitle = styled.h2`
  margin: 0;
  font-size: 1.15rem;
`;

const RailCopy = styled.p`
  margin: 0;
  color: var(--muted);
  line-height: 1.55;
`;

const RailSection = styled.div`
  padding: 16px;
  border-radius: var(--radius-lg);
  background: rgba(255, 255, 255, 0.52);
  border: 1px solid rgba(111, 80, 24, 0.1);
`;

const RailGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const RailStat = styled.div`
  padding: 14px;
  border-radius: var(--radius-md);
  background: rgba(255, 253, 249, 0.7);
  border: 1px solid rgba(111, 80, 24, 0.08);
`;

const RailLabel = styled.div`
  color: var(--muted);
  font-size: 0.77rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;

const RailValue = styled.div`
  margin-top: 6px;
  font-size: 1.08rem;
  font-weight: 700;
  line-height: 1.2;
`;

const RailStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px;
  border-radius: var(--radius-lg);
  background: var(--surface-dark);
  color: white;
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

function formatTimestamp(value: string | undefined) {
  if (!value) {
    return '--';
  }

  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

function getInsightCards(points: GoldChartPoint[] | undefined) {
  if (!points || points.length < 2) {
    return [];
  }

  const first = points[0];
  const last = points[points.length - 1];
  let min = points[0].usdPerOunce;
  let max = points[0].usdPerOunce;

  for (const point of points) {
    if (point.usdPerOunce < min) {
      min = point.usdPerOunce;
    }

    if (point.usdPerOunce > max) {
      max = point.usdPerOunce;
    }
  }

  const spread = max - min;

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
  const statusLabel = spotLoading || historyLoading ? 'Syncing' : spotError || historyError ? 'Error' : 'Live';
  const sourceLabel = spot?.source ?? history?.source ?? 'Server proxy';
  const updateLabel = spot ? formatTimestamp(spot.timestamp) : '--';
  const refreshLabel = spot ? formatTimestamp(spot.staleAt) : '--';
  const historyGeneratedLabel = history ? formatTimestamp(history.generatedAt) : '--';
  const spotTrendPositive = (spot?.changeUsd ?? 0) >= 0;

  return (
    <Shell>
      <Hero>
        <HeroPanel>
          <Eyebrow>Live Market Dashboard</Eyebrow>
          <HeroTopRow>
            <Headline>Gold market monitor</Headline>
            <HeroBadge>
              <AccentDot positive={spotTrendPositive} />
              {statusLabel}
            </HeroBadge>
          </HeroTopRow>
          <HeroCopy>
            Live ounce pricing, short-term momentum, and cross-currency reads in a tighter dashboard that keeps the useful numbers visible first.
          </HeroCopy>
          <HeroMeta>
            <MetaPill>Source: {sourceLabel}</MetaPill>
            <MetaPill>Range: {selectedRange}</MetaPill>
            <MetaPill>Updated: {updateLabel}</MetaPill>
          </HeroMeta>
          <PriceStrip>
            <PriceCard>
              <PriceLabel>Spot price USD/oz</PriceLabel>
              <PriceValue>{spot ? currency.format(spot.usdPerOunce) : '--'}</PriceValue>
              <Delta positive={spotTrendPositive}>
                {spot ? formatDelta(spot.changeUsd, spot.changeUsdPercent, currency) : 'Waiting for upstream data'}
              </Delta>
            </PriceCard>
            <PriceCard>
              <PriceLabel>Converted CNY/oz</PriceLabel>
              <PriceValue>{spot ? cnyCurrency.format(spot.cnyPerOunce) : '--'}</PriceValue>
              <Delta positive={(spot?.changeCny ?? 0) >= 0}>
                {spot ? formatDelta(spot.changeCny, spot.changeCnyPercent, cnyCurrency) : 'Server sync pending'}
              </Delta>
            </PriceCard>
          </PriceStrip>
        </HeroPanel>

        <InsightsPanel>
          <RailHeader>
            <Eyebrow>Market Rail</Eyebrow>
            <RailTitle>Session snapshot</RailTitle>
            <RailCopy>Compact stats for movement, freshness, and feed health without pushing charts below the fold.</RailCopy>
          </RailHeader>
          <RailGrid>
            <RailStat>
              <RailLabel>Daily USD move</RailLabel>
              <RailValue>{spot ? formatDelta(spot.changeUsd, spot.changeUsdPercent, currency) : '--'}</RailValue>
            </RailStat>
            <RailStat>
              <RailLabel>Daily CNY move</RailLabel>
              <RailValue>{spot ? formatDelta(spot.changeCny, spot.changeCnyPercent, cnyCurrency) : '--'}</RailValue>
            </RailStat>
            <RailStat>
              <RailLabel>Last update</RailLabel>
              <RailValue>{updateLabel}</RailValue>
            </RailStat>
            <RailStat>
              <RailLabel>Next refresh</RailLabel>
              <RailValue>{refreshLabel}</RailValue>
            </RailStat>
            <RailStat>
              <RailLabel>Latest point</RailLabel>
              <RailValue>{latestPoint ? currency.format(latestPoint.usdPerOunce) : '--'}</RailValue>
            </RailStat>
            <RailStat>
              <RailLabel>History synced</RailLabel>
              <RailValue>{historyGeneratedLabel}</RailValue>
            </RailStat>
          </RailGrid>
          <RailSection>
            <MiniGrid>
              <MiniCard>
                <PriceLabel>Data source</PriceLabel>
                <PriceValue>{sourceLabel}</PriceValue>
              </MiniCard>
              <MiniCard>
                <PriceLabel>Chart focus</PriceLabel>
                <PriceValue>{selectedRange}</PriceValue>
              </MiniCard>
            </MiniGrid>
          </RailSection>
          <RailStatus>
            <AccentDot positive={statusLabel !== 'Error'} />
            <div>
              <RailLabel style={{ color: 'rgba(255,255,255,0.68)' }}>System state</RailLabel>
              <RailValue style={{ marginTop: 4 }}>{statusLabel}</RailValue>
            </div>
          </RailStatus>
        </InsightsPanel>
      </Hero>

      <DashboardGrid>
        <Panel span={7}>
          <PanelHeader>
            <div>
              <PanelTitle>Trend line</PanelTitle>
              <PanelCopy>Primary price view for the active window, placed directly after the top summary to keep the dashboard market-first.</PanelCopy>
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
              <PanelCopy>Short-window area emphasis to make acceleration and hesitation easier to read at a glance.</PanelCopy>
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
              <PanelCopy>Parallel currency views normalized by the backend so the price relationship stays readable across the same timeline.</PanelCopy>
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
              <PanelCopy>Fast readouts for the selected history window and current refresh cycle.</PanelCopy>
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
                <PriceValue>{refreshLabel}</PriceValue>
              </MiniCard>
              <MiniCard>
                <PriceLabel>State</PriceLabel>
                <PriceValue>{statusLabel}</PriceValue>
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
