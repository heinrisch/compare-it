# compare-it

Data-driven product comparison videos rendered with **Remotion** (React + TypeScript) in both:

- **Short Vertical**: `1080×1920` (30fps)
- **Long Horizontal**: `1920×1080` (30fps)

## Quick Start

```bash
npm install
npm run check     # typecheck, lint, format:check, test:coverage, validate:data
npm run studio    # open Remotion Studio
```

## Repository Layout

```text
data/
  products/       # Product specs, review scores, TLDRs, and image attribution
  comparisons/    # Matchup definitions linking products, metrics, audio, and verdict
public/
  images/products/<product-id>/   # Real product photos (verified magic bytes)
  audio/
    music/        # Epidemic Sound music tracks
    sfx/          # Epidemic Sound sound effects
scripts/
  validate-data.ts
src/
  data/           # Zod schemas, comparison helpers, unit tests
  compositions/   # Remotion compositions
  Root.tsx
  index.ts
```

## Initial Matchups

1. **Flagship**: iPhone 18 Pro Max vs. Samsung Galaxy S26 Ultra
2. **Budget**: Samsung Galaxy A17 5G vs. Motorola Moto G56 5G

See [AGENTS.md](./AGENTS.md) for coding standards, anti-AI-slop visual guidelines, and the Epidemic Sound audio workflow.
