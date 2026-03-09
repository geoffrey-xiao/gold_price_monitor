import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { startTransition, useDeferredValue, useState } from 'react';
import styled from '@emotion/styled';
import useSWR from 'swr';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getHistory, getSpot } from './api';
const Shell = styled.main `
  padding: 24px;

  @media (min-width: 768px) {
    padding: 40px;
  }
`;
const Hero = styled.section `
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 20px;
  align-items: stretch;
  margin-bottom: 24px;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;
const HeroPanel = styled.div `
  padding: 28px;
  border-radius: var(--radius-xl);
  background:
    linear-gradient(135deg, rgba(255, 248, 235, 0.98), rgba(242, 226, 188, 0.92)),
    var(--surface-strong);
  box-shadow: var(--shadow);
  border: 1px solid var(--border);
`;
const InsightsPanel = styled(HeroPanel) `
  background:
    linear-gradient(180deg, rgba(253, 249, 242, 0.94), rgba(250, 239, 216, 0.88)),
    var(--surface);
`;
const Eyebrow = styled.p `
  margin: 0 0 12px;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 0.75rem;
`;
const Headline = styled.h1 `
  margin: 0;
  font-size: clamp(2.2rem, 5vw, 4.6rem);
  line-height: 0.95;
  max-width: 10ch;
`;
const HeroCopy = styled.p `
  max-width: 58ch;
  color: var(--muted);
  line-height: 1.6;
  margin: 16px 0 0;
`;
const PriceStrip = styled.div `
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 28px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;
const PriceCard = styled.div `
  padding: 18px;
  border-radius: var(--radius-lg);
  background: rgba(255, 252, 246, 0.68);
  border: 1px solid rgba(111, 80, 24, 0.08);
`;
const PriceLabel = styled.div `
  color: var(--muted);
  font-size: 0.9rem;
`;
const PriceValue = styled.div `
  margin-top: 6px;
  font-size: clamp(1.7rem, 3vw, 2.4rem);
  font-weight: 700;
`;
const Delta = styled.div `
  margin-top: 10px;
  color: ${({ positive }) => (positive ? 'var(--success)' : 'var(--danger)')};
  font-weight: 600;
`;
const MiniGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 20px;
`;
const MiniCard = styled.div `
  padding: 16px;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.58);
  border: 1px solid var(--border);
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
  background: var(--surface);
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
  font-size: 1.2rem;
`;
const PanelCopy = styled.p `
  margin: 6px 0 0;
  color: var(--muted);
`;
const RangeTabs = styled.div `
  display: inline-flex;
  background: rgba(164, 126, 53, 0.1);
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
`;
const StatusBox = styled.div `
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
const Footer = styled.footer `
  margin-top: 24px;
  color: var(--muted);
  font-size: 0.9rem;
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
function getInsightCards(points) {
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
    return (_jsxs(Shell, { children: [_jsxs(Hero, { children: [_jsxs(HeroPanel, { children: [_jsx(Eyebrow, { children: "Live Market Dashboard" }), _jsx(Headline, { children: "Gold price motion with a clean USD and CNY read." }), _jsx(HeroCopy, { children: "Track the live ounce price, short-term momentum, and recent range behavior without exposing your API key in the browser." }), _jsxs(PriceStrip, { children: [_jsxs(PriceCard, { children: [_jsx(PriceLabel, { children: "Spot price" }), _jsx(PriceValue, { children: spot ? currency.format(spot.usdPerOunce) : '--' }), _jsx(Delta, { positive: (spot?.changeUsd ?? 0) >= 0, children: spot ? formatDelta(spot.changeUsd, spot.changeUsdPercent, currency) : 'Waiting for upstream data' })] }), _jsxs(PriceCard, { children: [_jsx(PriceLabel, { children: "Converted to CNY" }), _jsx(PriceValue, { children: spot ? cnyCurrency.format(spot.cnyPerOunce) : '--' }), _jsx(Delta, { positive: (spot?.changeCny ?? 0) >= 0, children: spot ? formatDelta(spot.changeCny, spot.changeCnyPercent, cnyCurrency) : 'Server sync pending' })] })] })] }), _jsxs(InsightsPanel, { children: [_jsx(Eyebrow, { children: "Session Notes" }), _jsx(PanelTitle, { children: "Responsive summary" }), _jsx(PanelCopy, { children: "The dashboard keeps pricing above the fold on phones and expands into chart-heavy panels on larger screens." }), _jsxs(MiniGrid, { children: [_jsxs(MiniCard, { children: [_jsx(PriceLabel, { children: "Data source" }), _jsx(PriceValue, { children: spot?.source ?? 'Server proxy' })] }), _jsxs(MiniCard, { children: [_jsx(PriceLabel, { children: "Last update" }), _jsx(PriceValue, { children: spot ? new Date(spot.timestamp).toLocaleTimeString() : '--' })] }), _jsxs(MiniCard, { children: [_jsx(PriceLabel, { children: "Chart focus" }), _jsx(PriceValue, { children: selectedRange })] }), _jsxs(MiniCard, { children: [_jsx(PriceLabel, { children: "Latest range point" }), _jsx(PriceValue, { children: latestPoint ? currency.format(latestPoint.usdPerOunce) : '--' })] })] })] })] }), _jsxs(DashboardGrid, { children: [_jsxs(Panel, { span: 7, children: [_jsxs(PanelHeader, { children: [_jsxs("div", { children: [_jsx(PanelTitle, { children: "Trend line" }), _jsx(PanelCopy, { children: "Overall gold price direction in the selected range." })] }), _jsx(RangeTabs, { role: "tablist", "aria-label": "History range", children: chartRanges.map((range) => (_jsx(RangeButton, { active: selectedRange === range, onClick: () => {
                                                startTransition(() => setSelectedRange(range));
                                            }, children: range }, range))) })] }), _jsx(ChartState, { loading: historyLoading, error: historyError, children: _jsx(ResponsiveContainer, { width: "100%", height: 280, children: _jsxs(LineChart, { data: history?.points, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "rgba(84, 58, 24, 0.12)" }), _jsx(XAxis, { dataKey: "label", tick: { fill: '#6f5d47', fontSize: 12 }, minTickGap: 24 }), _jsx(YAxis, { tick: { fill: '#6f5d47', fontSize: 12 }, domain: ['auto', 'auto'] }), _jsx(Tooltip, {}), _jsx(Line, { type: "monotone", dataKey: "usdPerOunce", stroke: "#9b6b20", strokeWidth: 3, dot: false })] }) }) })] }), _jsxs(Panel, { span: 5, children: [_jsx(PanelHeader, { children: _jsxs("div", { children: [_jsx(PanelTitle, { children: "Momentum pulse" }), _jsx(PanelCopy, { children: "Area view for the most recent movement inside the selected window." })] }) }), _jsx(ChartState, { loading: historyLoading, error: historyError, children: _jsx(ResponsiveContainer, { width: "100%", height: 280, children: _jsxs(AreaChart, { data: history?.points, children: [_jsx("defs", { children: _jsxs("linearGradient", { id: "goldArea", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "5%", stopColor: "#c48b2f", stopOpacity: 0.55 }), _jsx("stop", { offset: "95%", stopColor: "#c48b2f", stopOpacity: 0.05 })] }) }), _jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "rgba(84, 58, 24, 0.12)" }), _jsx(XAxis, { dataKey: "label", tick: { fill: '#6f5d47', fontSize: 12 }, minTickGap: 24 }), _jsx(YAxis, { tick: { fill: '#6f5d47', fontSize: 12 }, domain: ['auto', 'auto'] }), _jsx(Tooltip, {}), _jsx(Area, { type: "monotone", dataKey: "usdPerOunce", stroke: "#c48b2f", fill: "url(#goldArea)", strokeWidth: 2.5 })] }) }) })] }), _jsxs(Panel, { span: 7, children: [_jsx(PanelHeader, { children: _jsxs("div", { children: [_jsx(PanelTitle, { children: "USD vs CNY comparison" }), _jsx(PanelCopy, { children: "Same gold movement, two currency views, normalized through the backend." })] }) }), _jsx(ChartState, { loading: historyLoading, error: historyError, children: _jsx(ResponsiveContainer, { width: "100%", height: 300, children: _jsxs(BarChart, { data: history?.points, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "rgba(84, 58, 24, 0.12)" }), _jsx(XAxis, { dataKey: "label", tick: { fill: '#6f5d47', fontSize: 12 }, minTickGap: 24 }), _jsx(YAxis, { yAxisId: "left", tick: { fill: '#6f5d47', fontSize: 12 }, orientation: "left" }), _jsx(YAxis, { yAxisId: "right", tick: { fill: '#6f5d47', fontSize: 12 }, orientation: "right" }), _jsx(Tooltip, {}), _jsx(Legend, {}), _jsx(Bar, { yAxisId: "left", dataKey: "usdPerOunce", name: "USD/oz", fill: "#9b6b20", radius: [6, 6, 0, 0] }), _jsx(Bar, { yAxisId: "right", dataKey: "cnyPerOunce", name: "CNY/oz", fill: "#3e7c67", radius: [6, 6, 0, 0] })] }) }) })] }), _jsxs(Panel, { span: 5, children: [_jsx(PanelHeader, { children: _jsxs("div", { children: [_jsx(PanelTitle, { children: "Range insights" }), _jsx(PanelCopy, { children: "Fast readouts for the selected history window." })] }) }), _jsx(ChartState, { loading: historyLoading, error: historyError, children: _jsxs(MiniGrid, { children: [insights.map((insight) => (_jsxs(MiniCard, { children: [_jsx(PriceLabel, { children: insight.label }), _jsx(PriceValue, { children: insight.value })] }, insight.label))), _jsxs(MiniCard, { children: [_jsx(PriceLabel, { children: "Next refresh" }), _jsx(PriceValue, { children: spot ? new Date(spot.staleAt).toLocaleTimeString() : '--' })] }), _jsxs(MiniCard, { children: [_jsx(PriceLabel, { children: "State" }), _jsx(PriceValue, { children: spotLoading || historyLoading ? 'Syncing' : spotError || historyError ? 'Error' : 'Live' })] })] }) })] })] }), _jsx(Footer, { children: "Data is fetched through the local Express proxy to keep the upstream provider key off the client." })] }));
}
