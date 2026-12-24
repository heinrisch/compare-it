import { z } from "zod";

export const ProductImageRoleSchema = z.enum(["hero", "front", "back", "side", "detail"]);

export const ProductImageSchema = z.object({
  id: z.string().min(1),
  path: z.string().min(1),
  role: ProductImageRoleSchema,
  alt: z.string().min(1),
  sourceUrl: z.string().url(),
  attribution: z.string().min(1),
});

export const SpecMetricSchema = z.object({
  label: z.string().min(1),
  value: z.union([z.number(), z.string().min(1)]),
  displayValue: z.string().min(1),
  unit: z.string().min(1).optional(),
  higherIsBetter: z.boolean().optional(),
});

export const ReviewSourceSchema = z.object({
  publication: z.string().min(1),
  score: z.number().nonnegative(),
  maxScore: z.number().positive(),
  normalizedScore: z.number().min(0).max(100),
  url: z.string().url().optional(),
  quote: z.string().min(1).optional(),
});

export const ReviewTldrSchema = z.object({
  summary: z.string().min(1),
  pros: z.array(z.string().min(1)).min(1),
  cons: z.array(z.string().min(1)).min(1),
  bestFor: z.string().min(1),
});

export const ProductTierSchema = z.enum(["flagship", "midrange", "budget"]);

export const ProductSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "Product id must be lowercase kebab-case"),
  name: z.string().min(1),
  brand: z.string().min(1),
  category: z.string().min(1),
  tier: ProductTierSchema,
  releaseDate: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, "Use YYYY-MM or YYYY-MM-DD"),
  priceUsd: z.number().positive(),
  tagline: z.string().min(1),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use 6-digit hex color"),
  images: z.array(ProductImageSchema).min(1),
  specs: z.record(z.string().min(1), SpecMetricSchema),
  reviews: z.object({
    sources: z.array(ReviewSourceSchema).min(1),
    averageScore: z.number().min(0).max(100),
    tldr: ReviewTldrSchema,
  }),
});

export const ComparisonFormatSchema = z.enum(["short-vertical", "long-horizontal"]);

export const ComparisonAudioSchema = z.object({
  musicTrack: z.string().min(1).optional(),
  sfx: z
    .object({
      transition: z.string().min(1).optional(),
      winner: z.string().min(1).optional(),
      scoreReveal: z.string().min(1).optional(),
    })
    .optional(),
});

export const ComparisonSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "Comparison id must be lowercase kebab-case"),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  category: z.string().min(1),
  tier: ProductTierSchema,
  productIds: z.array(z.string().min(1)).min(2),
  featuredMetrics: z.array(z.string().min(1)).min(1),
  formats: z.array(ComparisonFormatSchema).min(1),
  audio: ComparisonAudioSchema.optional(),
  verdict: z.object({
    winnerId: z.string().min(1).optional(),
    summary: z.string().min(1),
    highlights: z.record(z.string().min(1), z.string().min(1)),
  }),
});

export type ProductImageRole = z.infer<typeof ProductImageRoleSchema>;
export type ProductImage = z.infer<typeof ProductImageSchema>;
export type SpecMetric = z.infer<typeof SpecMetricSchema>;
export type ReviewSource = z.infer<typeof ReviewSourceSchema>;
export type ReviewTldr = z.infer<typeof ReviewTldrSchema>;
export type ProductTier = z.infer<typeof ProductTierSchema>;
export type Product = z.infer<typeof ProductSchema>;
export type ComparisonFormat = z.infer<typeof ComparisonFormatSchema>;
export type ComparisonAudio = z.infer<typeof ComparisonAudioSchema>;
export type Comparison = z.infer<typeof ComparisonSchema>;
