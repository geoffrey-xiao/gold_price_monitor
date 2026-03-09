import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SWRConfig } from 'swr';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
const spotPayload = {
    timestamp: '2026-03-09T10:00:00.000Z',
    usdPerOunce: 2200.45,
    cnyPerOunce: 15822.14,
    changeUsd: 11.2,
    changeUsdPercent: 0.51,
    changeCny: 80.5,
    changeCnyPercent: 0.5,
    source: 'MetalpriceAPI',
    staleAt: '2026-03-09T10:05:00.000Z'
};
const historyPayload = {
    range: '7d',
    generatedAt: '2026-03-09T10:00:00.000Z',
    source: 'MetalpriceAPI',
    points: [
        {
            timestamp: '2026-03-08T00:00:00.000Z',
            label: 'Mar 8',
            usdPerOunce: 2180.3,
            cnyPerOunce: 15666.8
        },
        {
            timestamp: '2026-03-09T00:00:00.000Z',
            label: 'Mar 9',
            usdPerOunce: 2200.45,
            cnyPerOunce: 15822.14
        }
    ]
};
describe('App', () => {
    beforeEach(() => {
        vi.stubGlobal('fetch', vi.fn((input) => {
            const url = String(input);
            if (url.includes('/api/gold/spot')) {
                return Promise.resolve(new Response(JSON.stringify(spotPayload)));
            }
            if (url.includes('/api/gold/history')) {
                return Promise.resolve(new Response(JSON.stringify(historyPayload)));
            }
            return Promise.resolve(new Response('{}', { status: 404 }));
        }));
    });
    function renderApp() {
        render(_jsx(SWRConfig, { value: { provider: () => new Map() }, children: _jsx(App, {}) }));
    }
    it('renders live spot data', async () => {
        renderApp();
        expect((await screen.findAllByText('$2,200.45')).length).toBeGreaterThan(0);
        expect((await screen.findAllByText(/MetalpriceAPI/)).length).toBeGreaterThan(0);
    });
    it('switches chart ranges', async () => {
        const user = userEvent.setup();
        renderApp();
        const [tablist] = await screen.findAllByRole('tablist', { name: 'History range' });
        const button = within(tablist).getByRole('button', { name: '30d' });
        await user.click(button);
        await waitFor(() => {
            expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/api/gold/history?range=30d'));
        });
    });
    it('shows an error state when history loading fails', async () => {
        vi.stubGlobal('fetch', vi.fn((input) => {
            const url = String(input);
            if (url.includes('/api/gold/spot')) {
                return Promise.resolve(new Response(JSON.stringify(spotPayload)));
            }
            return Promise.resolve(new Response(JSON.stringify({ message: 'Provider error' }), { status: 502 }));
        }));
        renderApp();
        expect((await screen.findAllByText('Provider error')).length).toBeGreaterThan(0);
    });
});
