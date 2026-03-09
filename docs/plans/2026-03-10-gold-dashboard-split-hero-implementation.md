# Gold Dashboard Split Hero Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign the client dashboard so the hero is compact, the live metrics are surfaced earlier, and the overall styling feels more like a premium finance product.

**Architecture:** Keep the existing data fetching and chart composition intact, but restructure the React layout around a split top section with a content panel and a dense metrics rail. Update the global palette and local Emotion components so the hierarchy is tighter, more legible, and more information-dense on both desktop and mobile.

**Tech Stack:** React 19, TypeScript, Emotion, SWR, Recharts, Vitest, Testing Library

---

### Task 1: Document the approved redesign

**Files:**
- Create: `docs/plans/2026-03-10-gold-dashboard-split-hero-design.md`

**Step 1: Write the design doc**

Document the approved split-hero layout, visual direction, responsive behavior, and validation criteria.

**Step 2: Review the doc for implementation constraints**

Confirm the document keeps the redesign scoped to the client and does not introduce backend changes.

### Task 2: Refresh global visual tokens

**Files:**
- Modify: `client/src/styles.ts`

**Step 1: Write the failing expectation mentally**

Current tokens produce a washed-out beige landing page with weak contrast and oversized-feeling canvas.

**Step 2: Update global variables**

Adjust background, surface, border, shadow, and accent tokens so the page feels sharper and more structured while retaining a gold identity.

**Step 3: Verify body and root still render full-height**

Ensure the new background and typography tokens still apply application-wide.

### Task 3: Rebuild the top-level dashboard layout

**Files:**
- Modify: `client/src/App.tsx`
- Test: `client/src/App.test.tsx`

**Step 1: Preserve the existing data flow**

Keep SWR requests, range switching, and chart data normalization unchanged.

**Step 2: Replace the oversized hero**

Build a split top section with:
- compact editorial copy on the left
- primary USD and CNY cards
- a right-side stat rail for update and session metrics

**Step 3: Tighten panel hierarchy**

Update Emotion components for spacing, typography, surfaces, and panel density so charts and metrics become visible earlier.

**Step 4: Keep interaction behavior stable**

Retain the existing range tab interaction, chart loading states, and error handling.

**Step 5: Update tests only if visible copy changes require it**

Keep test coverage focused on live data rendering, range switching, and error handling.

### Task 4: Verify the redesign

**Files:**
- Test: `client/src/App.test.tsx`

**Step 1: Run frontend tests**

Run: `npm run test -w client`
Expected: PASS

**Step 2: Run frontend build**

Run: `npm run build -w client`
Expected: PASS

**Step 3: Review for regressions**

Check that the key metrics remain above the fold, the range tabs still drive history requests, and loading/error states remain readable.
