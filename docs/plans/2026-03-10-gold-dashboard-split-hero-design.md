# Gold Dashboard Split Hero Design

## Summary
Redesign the current landing-page-style hero into a compact split layout that keeps visual identity on the left and dense live market information on the right. The goal is to make the first screen feel like a usable finance dashboard rather than a poster with oversized typography.

## Goals
- Reduce headline dominance and reclaim above-the-fold space for actual market data.
- Keep a premium, polished look without washing the page in beige.
- Surface the most useful metrics immediately: spot price, daily move, source, update timing, and selected range.
- Preserve the existing backend data model and chart set.

## Layout
### Top Split
- Left panel:
  - eyebrow label
  - compact title: `Gold market monitor`
  - short supporting sentence
  - two primary price cards for `USD/oz` and `CNY/oz`
- Right rail:
  - daily USD move
  - daily CNY move
  - selected range
  - last update
  - next refresh
  - current source / status

### Main Dashboard
- Primary trend chart directly below the split hero with range tabs in the panel header.
- Secondary charts and insight cards remain below, but with tighter, more structured panels.
- Comparison data remains visible, but is no longer competing with a giant headline.

## Visual Direction
- Reduce the headline to a medium display size.
- Use stronger text contrast and cleaner surface colors.
- Keep gold as an accent for chart lines, active controls, and highlights rather than the entire canvas.
- Use a restrained luxury-finance look: satin panels, subtle glow, sharper borders, and denser spacing.

## Responsive Behavior
- Desktop and laptop: split hero with content left and stat rail right.
- Tablet: maintain split as long as width permits, then collapse cleanly.
- Mobile: stack the rail below the hero and convert it into a compact grid so metrics remain dense and readable.

## Error and Loading States
- Loading and error states stay inside panels and should not collapse the layout.
- The stat rail continues showing readable labels and fallback values while data is loading.

## Validation
- First screen should show meaningful live metrics without scrolling on common laptop widths.
- Headline should no longer dominate the page.
- Mobile layout should preserve density without making cards feel cramped.
