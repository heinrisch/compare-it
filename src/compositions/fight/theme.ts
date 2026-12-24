import { compareMetric } from "../../data/compare.js";
import type { Comparison, Product } from "../../data/schema.js";

export const FIGHT_FPS = 30;
export const FIGHT_TOTAL_FRAMES = 795;

export const SHORTS_SAFE_ZONE = {
  top: 260,
  bottom: 440,
  left: 52,
  right: 168,
} as const;

export const SAFE_PADDING = `${SHORTS_SAFE_ZONE.top}px ${SHORTS_SAFE_ZONE.right}px ${SHORTS_SAFE_ZONE.bottom}px ${SHORTS_SAFE_ZONE.left}px`;

export const FIGHT_TIMELINE = {
  intro: { from: 0, duration: 75 },
  roundDuration: 84,
  roundStarts: [75, 159, 243, 327, 411] as const,
  scorecard: { from: 495, duration: 105 },
  verdict: { from: 600, duration: 105 },
  cta: { from: 705, duration: 90 },
} as const;

export const ROUND_REVEAL_FRAME = 28;

export const FIGHT_COLORS = {
  cream: "#F7F6F3",
  surface: "#FFFFFF",
  ink: "#141820",
  muted: "#5C6474",
  border: "#E4E2DC",
  photoFrame: "#000000",
  cornerA: "#A62B45",
  cornerASoft: "#FDF2F4",
  cornerB: "#2563EB",
  cornerBSoft: "#EFF6FF",
  gold: "#D97706",
  goldSoft: "#FEF3C7",
} as const;

export const FIGHT_FONT = "Inter, system-ui, -apple-system, sans-serif";

export const SLAM_SPRING = {
  damping: 20,
  stiffness: 150,
  mass: 0.95,
} as const;

export const SNAP_SPRING = {
  damping: 22,
  stiffness: 130,
  mass: 1.0,
} as const;

export type FightRoundConfig = {
  roundNumber: number;
  title: string;
  key: string;
  note?: string;
};

export const FIGHT_ROUNDS: readonly FightRoundConfig[] = [
  { roundNumber: 1, title: "Peak Brightness", key: "peakBrightnessNits" },
  { roundNumber: 2, title: "Battery Capacity", key: "batteryMah" },
  { roundNumber: 3, title: "Main Camera", key: "mainCameraMp" },
  { roundNumber: 4, title: "Weight", key: "weightGrams", note: "Lighter phone takes the round" },
  { roundNumber: 5, title: "Starting Price", key: "priceUsd", note: "Lower price takes the round" },
];

export type ResolvedRound = {
  displayA: string;
  displayB: string;
  numericA: number;
  numericB: number;
  winnerId: string | null;
  diffLabel: string;
  shareA: number;
};

export type FightAudioConfig = {
  musicTrack: string;
  bellSfx: string;
  swooshSfx: string;
  impactSfx: string;
};

export const DEFAULT_FIGHT_AUDIO: FightAudioConfig = {
  musicTrack: "audio/music/ES_Off Duty - Velee.mp3",
  bellSfx: "audio/sfx/ES_User Interface, Misc, Completions, Melodic, Success - Epidemic Sound.mp3",
  swooshSfx: "audio/sfx/ES_Designed, Whoosh, Soft Resonant - Epidemic Sound.mp3",
  impactSfx:
    "audio/sfx/ES_User Interface, Alert, Alert Chime, Bell, Bright, Positive - Epidemic Sound.mp3",
};

export function buildFightRounds(
  comparison: Comparison,
  productA: Product,
  productB: Product,
): readonly FightRoundConfig[] {
  const numericKeys = comparison.featuredMetrics.filter((key) => {
    const specA = productA.specs[key];
    const specB = productB.specs[key];
    return specA && specB && typeof specA.value === "number" && typeof specB.value === "number";
  });
  const selected = numericKeys.slice(0, 4);
  const rounds: FightRoundConfig[] = selected.map((key, idx) => {
    const spec = productA.specs[key];
    const note = spec?.higherIsBetter === false ? "Lower number takes the round" : undefined;
    return {
      roundNumber: idx + 1,
      title: spec?.label ?? key,
      key,
      ...(note ? { note } : {}),
    };
  });
  rounds.push({
    roundNumber: rounds.length + 1,
    title: "Starting Price",
    key: "priceUsd",
    note: "Lower price takes the round",
  });
  return rounds;
}

export function buildHookHeadline(productA: Product, productB: Product, tier: string): string {
  const diff = Math.abs(productA.priceUsd - productB.priceUsd);
  const nouns: Record<string, string> = {
    smartphones: "phone",
    headphones: "pair",
    handhelds: "handheld",
  };
  const noun = nouns[productA.category] ?? "pick";
  const label = tier === "flagship" ? tier : `${tier} ${noun}`;
  if (diff === 0) {
    return `Same price — which ${label} wins?`;
  }
  return `Is the $${diff.toLocaleString("en-US")} cheaper ${label} actually better?`;
}

export function buildTensionNote(
  roundIndex: number,
  tally: { scoreA: number; scoreB: number },
  productA: Product,
  productB: Product,
  totalRounds: number,
): string | undefined {
  if (roundIndex !== totalRounds - 2) {
    return undefined;
  }
  if (tally.scoreA === tally.scoreB) {
    return `Tied ${tally.scoreA}–${tally.scoreB} — Price decides it →`;
  }
  const leader = tally.scoreA > tally.scoreB ? productA.brand : productB.brand;
  return `${leader} leads ${Math.max(tally.scoreA, tally.scoreB)}–${Math.min(tally.scoreA, tally.scoreB)} — Price next →`;
}

export function resolveCornerPalette(productA: Product, productB: Product) {
  return {
    accentA: productA.accentColor,
    softA: `${productA.accentColor}16`,
    accentB: productB.accentColor,
    softB: `${productB.accentColor}16`,
  };
}

function computeShareA(numericA: number, numericB: number, lowerIsBetter: boolean): number {
  const total = numericA + numericB;
  if (total <= 0) {
    return 0.5;
  }
  const raw = lowerIsBetter ? numericB / total : numericA / total;
  return Math.min(Math.max(raw, 0.25), 0.75);
}

function resolvePriceRound(productA: Product, productB: Product): ResolvedRound {
  const isTie = productA.priceUsd === productB.priceUsd;
  const aWins = productA.priceUsd < productB.priceUsd;
  const diff = Math.abs(productA.priceUsd - productB.priceUsd);
  let winnerId: string | null = null;
  if (!isTie) {
    winnerId = aWins ? productA.id : productB.id;
  }
  return {
    displayA: `$${productA.priceUsd.toLocaleString("en-US")}`,
    displayB: `$${productB.priceUsd.toLocaleString("en-US")}`,
    numericA: productA.priceUsd,
    numericB: productB.priceUsd,
    winnerId,
    diffLabel: isTie ? "TIE" : `-$${diff}`,
    shareA: computeShareA(productA.priceUsd, productB.priceUsd, true),
  };
}

export function resolveFightRound(
  round: FightRoundConfig,
  productA: Product,
  productB: Product,
): ResolvedRound {
  if (round.key === "priceUsd") {
    return resolvePriceRound(productA, productB);
  }

  const metricA = productA.specs[round.key];
  const metricB = productB.specs[round.key];
  if (!metricA || !metricB) {
    throw new Error(`Missing fight metric "${round.key}"`);
  }
  const result = compareMetric(round.key, productA, productB);
  const numericA = typeof metricA.value === "number" ? metricA.value : 0;
  const numericB = typeof metricB.value === "number" ? metricB.value : 0;
  return {
    displayA: metricA.displayValue,
    displayB: metricB.displayValue,
    numericA,
    numericB,
    winnerId: result.winnerId,
    diffLabel: result.diffDisplay.toUpperCase(),
    shareA: computeShareA(numericA, numericB, metricA.higherIsBetter === false),
  };
}

export function computeRunningScore(
  roundIndex: number,
  productA: Product,
  productB: Product,
  rounds: readonly FightRoundConfig[] = FIGHT_ROUNDS,
): { scoreA: number; scoreB: number } {
  let scoreA = 0;
  let scoreB = 0;
  for (let i = 0; i <= roundIndex; i += 1) {
    const round = rounds[i];
    if (!round) {
      continue;
    }
    const resolved = resolveFightRound(round, productA, productB);
    if (resolved.winnerId === productA.id) {
      scoreA += 1;
    }
    if (resolved.winnerId === productB.id) {
      scoreB += 1;
    }
  }
  return { scoreA, scoreB };
}

export function computeFinalTally(
  productA: Product,
  productB: Product,
  rounds: readonly FightRoundConfig[] = FIGHT_ROUNDS,
): { scoreA: number; scoreB: number } {
  const tally = computeRunningScore(rounds.length - 1, productA, productB, rounds);
  if (productA.reviews.averageScore > productB.reviews.averageScore) {
    return { scoreA: tally.scoreA + 1, scoreB: tally.scoreB };
  }
  if (productB.reviews.averageScore > productA.reviews.averageScore) {
    return { scoreA: tally.scoreA, scoreB: tally.scoreB + 1 };
  }
  return tally;
}
