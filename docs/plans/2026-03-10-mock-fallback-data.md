# Mock Fallback Data Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Keep the current live gold-price integration, but return mock data when no API key is configured or the upstream provider fails.

**Architecture:** Relax startup config so the server can boot without a live key, then centralize fallback behavior in the gold service so existing routes and client code stay unchanged. Add deterministic mock generators that return the same shared response types as the live provider.

**Tech Stack:** TypeScript, Express, Vitest

---

### Task 1: Allow startup without a live key

**Files:**
- Modify: `server/src/config.ts`
- Test: `server/src/__tests__/config.test.ts`

**Step 1: Write the failing test**

Add a config test that verifies the server can load defaults from `.env` and does not throw when `GOLD_API_KEY` is absent.

**Step 2: Run test to verify it fails**

Run: `npm test -w server`
Expected: config validation fails on missing `GOLD_API_KEY`

**Step 3: Write minimal implementation**

Make `GOLD_API_KEY` optional and add `USE_MOCK_DATA` parsing.

**Step 4: Run test to verify it passes**

Run: `npm test -w server`
Expected: PASS

### Task 2: Add mock response generation

**Files:**
- Create: `server/src/services/mockGoldData.ts`
- Modify: `server/src/services/goldService.ts`
- Test: `server/src/__tests__/goldService.test.ts`

**Step 1: Write the failing test**

Add service tests that verify spot and history return mock data when the live provider is unavailable.

**Step 2: Run test to verify it fails**

Run: `npm test -w server`
Expected: service still throws or returns live-only behavior

**Step 3: Write minimal implementation**

Add deterministic mock spot/history builders and let `GoldService` use them when forced or when the provider errors.

**Step 4: Run test to verify it passes**

Run: `npm test -w server`
Expected: PASS

### Task 3: Wire startup and docs

**Files:**
- Modify: `server/src/index.ts`
- Modify: `.env.example`
- Modify: `README.md`

**Step 1: Write minimal implementation**

Instantiate the live provider only when a key is present, pass mock settings into the service, and document the new fallback behavior.

**Step 2: Run verification**

Run: `npm test -w server && npm run build -w server`
Expected: PASS
