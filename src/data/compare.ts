import type { Product, ReviewSource, SpecMetric } from "./schema.js";

export interface MetricComparisonResult {
  winnerId: string | null;
  diffDisplay: string;
}

export function normalizeScore(score: number, maxScore: number): number {
  if (maxScore <= 0) {
    throw new Error("maxScore must be greater than zero");
  }
  const ratio = Math.min(Math.max(score / maxScore, 0), 1);
  return Math.round(ratio * 1000) / 10;
}

export function computeAverageScore(sources: readonly ReviewSource[]): number {
  if (sources.length === 0) {
    throw new Error("Cannot compute average score of an empty array");
  }
  const total = sources.reduce((sum, source) => sum + source.normalizedScore, 0);
  return Math.round(total / sources.length);
}

function formatNumericDiff(diff: number, unit?: string): string {
  const rounded = String(Number(diff.toFixed(2)));
  return unit ? `+${rounded} ${unit}` : `+${rounded}`;
}

function pickWinnerByDirection(
  metricA: SpecMetric,
  metricB: SpecMetric,
  idA: string,
  idB: string,
): MetricComparisonResult {
  if (typeof metricA.value !== "number" || typeof metricB.value !== "number") {
    return { winnerId: null, diffDisplay: "N/A" };
  }
  if (metricA.value === metricB.value) {
    return { winnerId: null, diffDisplay: "Tie" };
  }
  if (metricA.higherIsBetter === undefined) {
    const absDiff = Math.abs(metricA.value - metricB.value);
    return { winnerId: null, diffDisplay: formatNumericDiff(absDiff, metricA.unit) };
  }
  const aWins = metricA.higherIsBetter
    ? metricA.value > metricB.value
    : metricA.value < metricB.value;
  const absDiff = Math.abs(metricA.value - metricB.value);
  return {
    winnerId: aWins ? idA : idB,
    diffDisplay: formatNumericDiff(absDiff, metricA.unit),
  };
}

export function compareMetric(
  metricKey: string,
  productA: Product,
  productB: Product,
): MetricComparisonResult {
  const metricA = productA.specs[metricKey];
  const metricB = productB.specs[metricKey];
  if (!metricA || !metricB) {
    throw new Error(`Missing metric "${metricKey}" on compared products`);
  }
  return pickWinnerByDirection(metricA, metricB, productA.id, productB.id);
}
