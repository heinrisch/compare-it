import { describe, expect, it } from "vitest";
import { compareMetric, computeAverageScore, normalizeScore } from "../compare.js";
import type { Product } from "../schema.js";

function makeProduct(id: string, specs: Product["specs"]): Product {
  return {
    id,
    name: id,
    brand: "Brand",
    category: "smartphones",
    tier: "flagship",
    releaseDate: "2026-09",
    priceUsd: 999,
    tagline: "Tagline",
    accentColor: "#112233",
    images: [
      {
        id: "hero",
        path: `images/products/${id}/hero.jpg`,
        role: "hero",
        alt: "Hero",
        sourceUrl: "https://example.com/hero.jpg",
        attribution: "Example",
      },
    ],
    specs,
    reviews: {
      sources: [{ publication: "Outlet", score: 8, maxScore: 10, normalizedScore: 80 }],
      averageScore: 80,
      tldr: { summary: "Good", pros: ["Fast"], cons: ["Price"], bestFor: "Everyone" },
    },
  };
}

describe("normalizeScore", () => {
  it("normalizes scores to a 0-100 scale", () => {
    expect(normalizeScore(4.5, 5)).toBe(90);
    expect(normalizeScore(8.1, 10)).toBe(81);
    expect(normalizeScore(91, 100)).toBe(91);
  });

  it("clamps out-of-range scores", () => {
    expect(normalizeScore(12, 10)).toBe(100);
    expect(normalizeScore(-2, 10)).toBe(0);
  });

  it("throws when maxScore is non-positive", () => {
    expect(() => normalizeScore(5, 0)).toThrow("maxScore must be greater than zero");
  });
});

describe("computeAverageScore", () => {
  it("rounds the average of normalized review scores", () => {
    const avg = computeAverageScore([
      { publication: "A", score: 9, maxScore: 10, normalizedScore: 90 },
      { publication: "B", score: 8.1, maxScore: 10, normalizedScore: 81 },
      { publication: "C", score: 9.2, maxScore: 10, normalizedScore: 92 },
    ]);
    expect(avg).toBe(88);
  });

  it("throws for an empty sources array", () => {
    expect(() => computeAverageScore([])).toThrow("Cannot compute average score");
  });
});

describe("compareMetric", () => {
  const productA = makeProduct("product-a", {
    batteryMah: {
      label: "Battery",
      value: 5000,
      displayValue: "5,000 mAh",
      unit: "mAh",
      higherIsBetter: true,
    },
    weightGrams: {
      label: "Weight",
      value: 214,
      displayValue: "214 g",
      unit: "g",
      higherIsBetter: false,
    },
    refreshRateHz: {
      label: "Refresh Rate",
      value: 120,
      displayValue: "120 Hz",
      unit: "Hz",
      higherIsBetter: true,
    },
    displaySizeInches: {
      label: "Display",
      value: 6.9,
      displayValue: '6.9"',
      unit: "in",
    },
    waterResistance: {
      label: "Water Resistance",
      value: "IP68",
      displayValue: "IP68",
    },
  });

  const productB = makeProduct("product-b", {
    batteryMah: {
      label: "Battery",
      value: 4685,
      displayValue: "4,685 mAh",
      unit: "mAh",
      higherIsBetter: true,
    },
    weightGrams: {
      label: "Weight",
      value: 233,
      displayValue: "233 g",
      unit: "g",
      higherIsBetter: false,
    },
    refreshRateHz: {
      label: "Refresh Rate",
      value: 120,
      displayValue: "120 Hz",
      unit: "Hz",
      higherIsBetter: true,
    },
    displaySizeInches: {
      label: "Display",
      value: 6.5,
      displayValue: '6.5"',
      unit: "in",
    },
    waterResistance: {
      label: "Water Resistance",
      value: "IP69",
      displayValue: "IP69",
    },
  });

  it("picks higher value when higherIsBetter is true", () => {
    expect(compareMetric("batteryMah", productA, productB)).toEqual({
      winnerId: "product-a",
      diffDisplay: "+315 mAh",
    });
  });

  it("picks lower value when higherIsBetter is false", () => {
    expect(compareMetric("weightGrams", productA, productB)).toEqual({
      winnerId: "product-a",
      diffDisplay: "+19 g",
    });
  });

  it("reports a tie when numeric values match", () => {
    expect(compareMetric("refreshRateHz", productA, productB)).toEqual({
      winnerId: null,
      diffDisplay: "Tie",
    });
  });

  it("returns no winner when higherIsBetter is omitted", () => {
    expect(compareMetric("displaySizeInches", productA, productB)).toEqual({
      winnerId: null,
      diffDisplay: "+0.4 in",
    });
  });

  it("returns N/A for non-numeric metrics", () => {
    expect(compareMetric("waterResistance", productA, productB)).toEqual({
      winnerId: null,
      diffDisplay: "N/A",
    });
  });

  it("throws when a metric is missing from either product", () => {
    expect(() => compareMetric("nonExistent", productA, productB)).toThrow("Missing metric");
  });
});
