import { describe, expect, it } from "vitest";
import { ComparisonSchema, ProductSchema } from "../schema.js";

const validProduct = {
  id: "test-phone-1",
  name: "Test Phone 1",
  brand: "TestBrand",
  category: "smartphones",
  tier: "flagship",
  releaseDate: "2026-09",
  priceUsd: 999,
  tagline: "Built for speed",
  accentColor: "#1a73e8",
  images: [
    {
      id: "hero",
      path: "images/products/test-phone-1/hero.jpg",
      role: "hero",
      alt: "Test Phone 1 front and back",
      sourceUrl: "https://example.com/test-phone-1.jpg",
      attribution: "Example Press",
    },
  ],
  specs: {
    batteryMah: {
      label: "Battery",
      value: 5000,
      displayValue: "5,000 mAh",
      unit: "mAh",
      higherIsBetter: true,
    },
  },
  reviews: {
    sources: [
      {
        publication: "TechReview",
        score: 9,
        maxScore: 10,
        normalizedScore: 90,
      },
    ],
    averageScore: 90,
    tldr: {
      summary: "Strong flagship all-rounder.",
      pros: ["Fast processor"],
      cons: ["Expensive"],
      bestFor: "Power users",
    },
  },
};

describe("ProductSchema", () => {
  it("accepts a valid product payload", () => {
    const result = ProductSchema.safeParse(validProduct);
    expect(result.success).toBe(true);
  });

  it("rejects uppercase product ids", () => {
    const result = ProductSchema.safeParse({ ...validProduct, id: "TestPhone" });
    expect(result.success).toBe(false);
  });

  it("rejects products without images", () => {
    const result = ProductSchema.safeParse({ ...validProduct, images: [] });
    expect(result.success).toBe(false);
  });

  it("rejects invalid hex accent colors", () => {
    const result = ProductSchema.safeParse({ ...validProduct, accentColor: "blue" });
    expect(result.success).toBe(false);
  });

  it("rejects review scores above 100", () => {
    const result = ProductSchema.safeParse({
      ...validProduct,
      reviews: { ...validProduct.reviews, averageScore: 105 },
    });
    expect(result.success).toBe(false);
  });
});

describe("ComparisonSchema", () => {
  const validComparison = {
    id: "phone-a-vs-phone-b",
    title: "Phone A vs Phone B",
    subtitle: "2026 Flagship Showdown",
    category: "smartphones",
    tier: "flagship",
    productIds: ["phone-a", "phone-b"],
    featuredMetrics: ["batteryMah"],
    formats: ["short-vertical", "long-horizontal"],
    verdict: {
      winnerId: "phone-a",
      summary: "Phone A edges out Phone B on battery.",
      highlights: {
        "phone-a": "Best battery life",
        "phone-b": "Lighter design",
      },
    },
  };

  it("accepts a valid comparison payload", () => {
    const result = ComparisonSchema.safeParse(validComparison);
    expect(result.success).toBe(true);
  });

  it("rejects comparisons with fewer than two products", () => {
    const result = ComparisonSchema.safeParse({ ...validComparison, productIds: ["phone-a"] });
    expect(result.success).toBe(false);
  });

  it("rejects unknown format values", () => {
    const result = ComparisonSchema.safeParse({ ...validComparison, formats: ["square"] });
    expect(result.success).toBe(false);
  });
});
