# AGENTS.md — compare-it

Repository for generating high-quality, data-driven product comparison videos in both **short vertical** (`1080×1920`, 30fps) and **long horizontal** (`1920×1080`, 30fps) formats using **Remotion** (React + TypeScript).

## Required Quality Gate

Before finishing any task, run:

```bash
npm run check
```

This runs:

1. `npm run typecheck` — TypeScript (`strict`, `noUncheckedIndexedAccess`, `noEmit`)
2. `npm run lint` — ESLint 9 flat config (`typescript-eslint` strict, `complexity ≤ 10`, `sonarjs/cognitive-complexity ≤ 10`, `max-depth ≤ 3`, `max-lines-per-function ≤ 80`)
3. `npm run format:check` — Prettier formatting check
4. `npm run test:coverage` — Vitest with V8 coverage thresholds (`≥ 80%` lines, functions, branches, statements on `src/**/*.ts`)
5. `npm run validate:data` — Validates all `data/products/*.json`, `data/comparisons/*.json`, cross-references, and image asset files/magic bytes under `public/`

## Architecture

- `data/products/<product-id>.json` — Structured product specs, review scores, TLDR summaries, and image metadata.
- `data/comparisons/<comparison-id>.json` — Comparison definitions referencing 2+ products, featured metrics, target formats, optional audio cues, and verdict.
- `public/images/products/<product-id>/` — Real, verified product photography (no AI-generated images).
- `public/audio/music/` & `public/audio/sfx/` — Licensed Epidemic Sound music and sound effects downloaded via the `epidemic-sound` MCP server.
- `src/data/` — Zod schemas (`schema.ts`), pure comparison helpers (`compare.ts`), and unit tests (`__tests__/`).
- `src/compositions/` — Remotion video compositions.
- `scripts/validate-data.ts` — Asset and JSON integrity checker.

## Anti-AI-Slop Visual & Editorial Guidelines

- **Real product photography only**: Every product image must come from a real press kit, official manufacturer page, reputable tech publication, or Wikimedia Commons. Never use AI-generated product renders. Always record `sourceUrl` and `attribution`.
- **Clean editorial design**: Favor crisp typography, generous whitespace, high-contrast metric callouts, and subtle grid/card layouts over neon gradients, generic glowing borders, or cluttered stock overlays.
- **Purposeful motion**: Use Remotion `spring()` and `interpolate()` with clean easing for data bars, score counters, and product reveals—avoid jarring bounces or constant idle jitter.
- **Verified data only**: Every numeric spec, price, and review score must be traceable to a real source. Use `review.tldr` for concise, honest pros/cons without hype language.

## YouTube Shorts & TikTok Safe Zone & Pacing

When building vertical `1080×1920` compositions, keep all critical text, scores, icons, and CTAs inside the cross-platform safe zone (`SHORTS_SAFE_ZONE` in `src/compositions/fight/theme.ts`):

- **Top**: `260px` (clears YouTube/TikTok search & nav bars)
- **Bottom**: `440px` (clears captions, sound ticker, and channel/subscribe bar)
- **Left**: `52px`
- **Right**: `168px` (clears Like/Comment/Share/Remix button stack)

Retention & pacing conventions:

- **Frame-0 hook**: Start visible (`opacity: 1`) on frame 0 with a specific open-loop question or contrast—never fade in from blank.
- **Target beat length**: `2.5–3.0s` per round/card (`25–35s` total for 5-round shorts) with a mid-video tension callout around the halfway mark.
- **Engagement & loop**: End with a low-friction binary comment prompt (e.g. `Comment 🍎 or 💙`) and a brief replay hook tying back to an earlier round.

## Epidemic Sound Audio Workflow

Use the `epidemic-sound` MCP server to source background tracks and sound effects:

1. Search with `SearchRecordings` (music) and `SearchSoundEffects` (SFX such as transitions, subtle ticks, score reveals, winner chimes).
2. Download assets with `DownloadRecording` / `DownloadSoundEffect` into:
   - `public/audio/music/<slug>.mp3`
   - `public/audio/sfx/<slug>.mp3`
3. Reference them in `data/comparisons/<id>.json` under `audio.musicTrack` and `audio.sfx` (relative to `public/`, e.g. `audio/music/track.mp3`).

## Data Schema Conventions

- Product IDs and comparison IDs use lowercase kebab-case (`<brand>-<model>`).
- `images[].path` is relative to `public/` (e.g. `images/products/apple-iphone-18-pro-max/hero.jpg`).
- Every metric referenced in `comparison.featuredMetrics` must exist in `specs` on **every** product in `comparison.productIds`.
- `reviews.sources[].normalizedScore` is normalized to `0–100` (`(score / maxScore) * 100`).
- `reviews.averageScore` matches the rounded mean of `reviews.sources[].normalizedScore`.
