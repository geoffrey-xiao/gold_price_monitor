import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { startTransition, useDeferredValue, useState } from 'react';
import styled from '@emotion/styled';
import useSWR from 'swr';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getHistory, getSpot } from './api';
const Shell = styled.main `
  width: min(1440px, calc(100% - 32px));
  margin: 0 auto;
  padding: 24px 0 40px;

  @media (min-width: 768px) {
    width: min(1440px, calc(100% - 56px));
    padding: 34px 0 56px;
  }
`;
const Hero = styled.section `
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(320px, 0.9fr);
  gap: 22px;
  align-items: stretch;
  margin-bottom: 24px;

  @media (max-width: 1040px) {
    grid-template-columns: 1fr;
  }
`;
const HeroPanel = styled.div `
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
const InsightsPanel = styled(HeroPanel) `
  background:
    linear-gradient(180deg, rgba(255, 252, 246, 0.95), rgba(244, 235, 218, 0.92)),
    var(--surface);
  display: grid;
  gap: 14px;
`;
const Eyebrow = styled.p `
  margin: 0 0 12px;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.22em;
  font-size: 0.75rem;
`;
const Headline = styled.h1 `
  margin: 0;
  font-size: clamp(2.2rem, 4vw, 3.8rem);
  line-height: 0.94;
  max-width: 7ch;
`;
const HeroCopy = styled.p `
  max-width: 46ch;
  color: var(--muted);
  line-height: 1.65;
  margin: 14px 0 0;
  font-size: 1.02rem;
`;
const PriceStrip = styled.div `
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 24px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;
const PriceCard = styled.div `
  padding: 18px;
  border-radius: var(--radius-lg);
  background: rgba(255, 255, 255, 0.52);
  border: 1px solid rgba(111, 80, 24, 0.1);
  backdrop-filter: blur(8px);
  box-shadow: var(--shadow-soft);
`;
const PriceLabel = styled.div `
  color: var(--muted);
  font-size: 0.82rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;
const PriceValue = styled.div `
  margin-top: 6px;
  font-size: clamp(1.55rem, 2vw, 2.35rem);
  font-weight: 700;
  line-height: 1.05;
`;
const Delta = styled.div `
  margin-top: 10px;
  color: ${({ positive }) => (positive ? 'var(--success)' : 'var(--danger)')};
  font-weight: 600;
  font-size: 0.98rem;
`;
const MiniGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
`;
const MiniCard = styled.div `
  padding: 16px;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.56);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-soft);
`;
const DashboardGrid = styled.section `
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 20px;
`;
const Panel = styled('article', {
    shouldForwardProp: (prop) => prop !== 'span'
}) `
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
const PanelHeader = styled.div `
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
`;
const PanelTitle = styled.h2 `
  margin: 0;
  font-size: 1.15rem;
`;
const PanelCopy = styled.p `
  margin: 6px 0 0;
  color: var(--muted);
  max-width: 52ch;
`;
const RangeTabs = styled.div `
  display: inline-flex;
  background: var(--accent-soft);
  border-radius: 999px;
  padding: 4px;
  gap: 4px;
`;
const RangeButton = styled.button `
  border: 0;
  padding: 8px 14px;
  border-radius: 999px;
  cursor: pointer;
  background: ${({ active }) => (active ? 'var(--accent)' : 'transparent')};
  color: ${({ active }) => (active ? 'white' : 'var(--text)')};
  transition: background 160ms ease, color 160ms ease;
  font-weight: 600;
`;
const StatusBox = styled.div `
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
const Footer = styled.footer `
  margin-top: 24px;
  color: var(--muted);
  font-size: 0.9rem;
`;
const HeroTopRow = styled.div `
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
`;
const HeroBadge = styled.div `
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
const AccentDot = styled.span `
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${({ positive }) => (positive === undefined ? 'var(--accent-strong)' : positive ? 'var(--success)' : 'var(--danger)')};
  box-shadow: 0 0 0 4px ${({ positive }) => (positive === undefined ? 'rgba(207, 151, 54, 0.16)' : positive ? 'rgba(23, 114, 75, 0.16)' : 'rgba(188, 75, 43, 0.16)')};
`;
const HeroMeta = styled.div `
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
`;
const MetaPill = styled.div `
  padding: 9px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.54);
  border: 1px solid rgba(111, 80, 24, 0.08);
  color: var(--muted);
  font-size: 0.88rem;
`;
const RailHeader = styled.div `
  display: grid;
  gap: 6px;
`;
const RailTitle = styled.h2 `
  margin: 0;
  font-size: 1.15rem;
`;
const RailCopy = styled.p `
  margin: 0;
  color: var(--muted);
  line-height: 1.55;
`;
const RailSection = styled.div `
  padding: 16px;
  border-radius: var(--radius-lg);
  background: rgba(255, 255, 255, 0.52);
  border: 1px solid rgba(111, 80, 24, 0.1);
`;
const RailGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;
const RailStat = styled.div `
  padding: 14px;
  border-radius: var(--radius-md);
  background: rgba(255, 253, 249, 0.7);
  border: 1px solid rgba(111, 80, 24, 0.08);
`;
const RailLabel = styled.div `
  color: var(--muted);
  font-size: 0.77rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;
const RailValue = styled.div `
  margin-top: 6px;
  font-size: 1.08rem;
  font-weight: 700;
  line-height: 1.2;
`;
const RailStatus = styled.div `
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px;
  border-radius: var(--radius-lg);
  background: var(--surface-dark);
  color: white;
`;
const chartRanges = ['1d', '7d', '30d'];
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
function formatDelta(value, percent, formatter) {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${formatter.format(value)} (${sign}${percent.toFixed(2)}%)`;
}
function formatTimestamp(value) {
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
function getInsightCards(points) {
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
function ChartState({ loading, error, children }) {
    if (loading) {
        return _jsx(StatusBox, { children: "Loading market data..." });
    }
    if (error) {
        return _jsx(StatusBox, { children: error.message });
    }
    return _jsx(_Fragment, { children: children });
}
export default function App() {
    const [selectedRange, setSelectedRange] = useState('7d');
    const deferredRange = useDeferredValue(selectedRange);
    const { data: spot, error: spotError, isLoading: spotLoading } = useSWR('/api/gold/spot', getSpot, {
        refreshInterval: 5 * 60 * 1000,
        dedupingInterval: 60 * 1000
    });
    const { data: history, error: historyError, isLoading: historyLoading } = useSWR(['/api/gold/history', deferredRange], () => getHistory(deferredRange), {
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
    return (_jsxs(Shell, { children: [_jsxs(Hero, { children: [_jsxs(HeroPanel, { children: [_jsx(Eyebrow, { children: "Live Market Dashboard" }), _jsxs(HeroTopRow, { children: [_jsx(Headline, { children: "Gold market monitor" }), _jsxs(HeroBadge, { children: [_jsx(AccentDot, { positive: spotTrendPositive }), statusLabel] })] }), _jsx(HeroCopy, { children: "Live ounce pricing, short-term momentum, and cross-currency reads in a tighter dashboard that keeps the useful numbers visible first." }), _jsxs(HeroMeta, { children: [_jsxs(MetaPill, { children: ["Source: ", sourceLabel] }), _jsxs(MetaPill, { children: ["Range: ", selectedRange] }), _jsxs(MetaPill, { children: ["Updated: ", updateLabel] })] }), _jsxs(PriceStrip, { children: [_jsxs(PriceCard, { children: [_jsx(PriceLabel, { children: "Spot price USD/oz" }), _jsx(PriceValue, { children: spot ? currency.format(spot.usdPerOunce) : '--' }), _jsx(Delta, { positive: spotTrendPositive, children: spot ? formatDelta(spot.changeUsd, spot.changeUsdPercent, currency) : 'Waiting for upstream data' })] }), _jsxs(PriceCard, { children: [_jsx(PriceLabel, { children: "Converted CNY/oz" }), _jsx(PriceValue, { children: spot ? cnyCurrency.format(spot.cnyPerOunce) : '--' }), _jsx(Delta, { positive: (spot?.changeCny ?? 0) >= 0, children: spot ? formatDelta(spot.changeCny, spot.changeCnyPercent, cnyCurrency) : 'Server sync pending' })] })] })] }), _jsxs(InsightsPanel, { children: [_jsxs(RailHeader, { children: [_jsx(Eyebrow, { children: "Market Rail" }), _jsx(RailTitle, { children: "Session snapshot" }), _jsx(RailCopy, { children: "Compact stats for movement, freshness, and feed health without pushing charts below the fold." })] }), _jsxs(RailGrid, { children: [_jsxs(RailStat, { children: [_jsx(RailLabel, { children: "Daily USD move" }), _jsx(RailValue, { children: spot ? formatDelta(spot.changeUsd, spot.changeUsdPercent, currency) : '--' })] }), _jsxs(RailStat, { children: [_jsx(RailLabel, { children: "Daily CNY move" }), _jsx(RailValue, { children: spot ? formatDelta(spot.changeCny, spot.changeCnyPercent, cnyCurrency) : '--' })] }), _jsxs(RailStat, { children: [_jsx(RailLabel, { children: "Last update" }), _jsx(RailValue, { children: updateLabel })] }), _jsxs(RailStat, { children: [_jsx(RailLabel, { children: "Next refresh" }), _jsx(RailValue, { children: refreshLabel })] }), _jsxs(RailStat, { children: [_jsx(RailLabel, { children: "Latest point" }), _jsx(RailValue, { children: latestPoint ? currency.format(latestPoint.usdPerOunce) : '--' })] }), _jsxs(RailStat, { children: [_jsx(RailLabel, { children: "History synced" }), _jsx(RailValue, { children: historyGeneratedLabel })] })] }), _jsx(RailSection, { children: _jsxs(MiniGrid, { children: [_jsxs(MiniCard, { children: [_jsx(PriceLabel, { children: "Data source" }), _jsx(PriceValue, { children: sourceLabel })] }), _jsxs(MiniCard, { children: [_jsx(PriceLabel, { children: "Chart focus" }), _jsx(PriceValue, { children: selectedRange })] })] }) }), _jsxs(RailStatus, { children: [_jsx(AccentDot, { positive: statusLabel !== 'Error' }), _jsxs("div", { children: [_jsx(RailLabel, { style: { color: 'rgba(255,255,255,0.68)' }, children: "System state" }), _jsx(RailValue, { style: { marginTop: 4 }, children: statusLabel })] })] })] })] }), _jsxs(DashboardGrid, { children: [_jsxs(Panel, { span: 7, children: [_jsxs(PanelHeader, { children: [_jsxs("div", { children: [_jsx(PanelTitle, { children: "Trend line" }), _jsx(PanelCopy, { children: "Primary price view for the active window, placed directly after the top summary to keep the dashboard market-first." })] }), _jsx(RangeTabs, { role: "tablist", "aria-label": "History range", children: chartRanges.map((range) => (_jsx(RangeButton, { active: selectedRange === range, onClick: () => {
                                                startTransition(() => setSelectedRange(range));
                                            }, children: range }, range))) })] }), _jsx(ChartState, { loading: historyLoading, error: historyError, children: _jsx(ResponsiveContainer, { width: "100%", height: 280, children: _jsxs(LineChart, { data: history?.points, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "rgba(84, 58, 24, 0.12)" }), _jsx(XAxis, { dataKey: "label", tick: { fill: '#6f5d47', fontSize: 12 }, minTickGap: 24 }), _jsx(YAxis, { tick: { fill: '#6f5d47', fontSize: 12 }, domain: ['auto', 'auto'] }), _jsx(Tooltip, {}), _jsx(Line, { type: "monotone", dataKey: "usdPerOunce", stroke: "#9b6b20", strokeWidth: 3, dot: false })] }) }) })] }), _jsxs(Panel, { span: 5, children: [_jsx(PanelHeader, { children: _jsxs("div", { children: [_jsx(PanelTitle, { children: "Momentum pulse" }), _jsx(PanelCopy, { children: "Short-window area emphasis to make acceleration and hesitation easier to read at a glance." })] }) }), _jsx(ChartState, { loading: historyLoading, error: historyError, children: _jsx(ResponsiveContainer, { width: "100%", height: 280, children: _jsxs(AreaChart, { data: history?.points, children: [_jsx("defs", { children: _jsxs("linearGradient", { id: "goldArea", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "5%", stopColor: "#c48b2f", stopOpacity: 0.55 }), _jsx("stop", { offset: "95%", stopColor: "#c48b2f", stopOpacity: 0.05 })] }) }), _jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "rgba(84, 58, 24, 0.12)" }), _jsx(XAxis, { dataKey: "label", tick: { fill: '#6f5d47', fontSize: 12 }, minTickGap: 24 }), _jsx(YAxis, { tick: { fill: '#6f5d47', fontSize: 12 }, domain: ['auto', 'auto'] }), _jsx(Tooltip, {}), _jsx(Area, { type: "monotone", dataKey: "usdPerOunce", stroke: "#c48b2f", fill: "url(#goldArea)", strokeWidth: 2.5 })] }) }) })] }), _jsxs(Panel, { span: 7, children: [_jsx(PanelHeader, { children: _jsxs("div", { children: [_jsx(PanelTitle, { children: "USD vs CNY comparison" }), _jsx(PanelCopy, { children: "Parallel currency views normalized by the backend so the price relationship stays readable across the same timeline." })] }) }), _jsx(ChartState, { loading: historyLoading, error: historyError, children: _jsx(ResponsiveContainer, { width: "100%", height: 300, children: _jsxs(BarChart, { data: history?.points, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "rgba(84, 58, 24, 0.12)" }), _jsx(XAxis, { dataKey: "label", tick: { fill: '#6f5d47', fontSize: 12 }, minTickGap: 24 }), _jsx(YAxis, { yAxisId: "left", tick: { fill: '#6f5d47', fontSize: 12 }, orientation: "left" }), _jsx(YAxis, { yAxisId: "right", tick: { fill: '#6f5d47', fontSize: 12 }, orientation: "right" }), _jsx(Tooltip, {}), _jsx(Legend, {}), _jsx(Bar, { yAxisId: "left", dataKey: "usdPerOunce", name: "USD/oz", fill: "#9b6b20", radius: [6, 6, 0, 0] }), _jsx(Bar, { yAxisId: "right", dataKey: "cnyPerOunce", name: "CNY/oz", fill: "#3e7c67", radius: [6, 6, 0, 0] })] }) }) })] }), _jsxs(Panel, { span: 5, children: [_jsx(PanelHeader, { children: _jsxs("div", { children: [_jsx(PanelTitle, { children: "Range insights" }), _jsx(PanelCopy, { children: "Fast readouts for the selected history window and current refresh cycle." })] }) }), _jsx(ChartState, { loading: historyLoading, error: historyError, children: _jsxs(MiniGrid, { children: [insights.map((insight) => (_jsxs(MiniCard, { children: [_jsx(PriceLabel, { children: insight.label }), _jsx(PriceValue, { children: insight.value })] }, insight.label))), _jsxs(MiniCard, { children: [_jsx(PriceLabel, { children: "Next refresh" }), _jsx(PriceValue, { children: refreshLabel })] }), _jsxs(MiniCard, { children: [_jsx(PriceLabel, { children: "State" }), _jsx(PriceValue, { children: statusLabel })] })] }) })] })] }), _jsx(Footer, { children: "Data is fetched through the local Express proxy to keep the upstream provider key off the client." })] }));
}
