import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import {
  ComparisonSchema,
  ProductSchema,
  type Comparison,
  type Product,
} from "../src/data/schema.js";

const ROOT = process.cwd();
const PRODUCTS_DIR = path.join(ROOT, "data", "products");
const COMPARISONS_DIR = path.join(ROOT, "data", "comparisons");
const PUBLIC_DIR = path.join(ROOT, "public");

function isPng(buf: Buffer): boolean {
  return (
    buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
  );
}

function isJpeg(buf: Buffer): boolean {
  return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
}

function isWebp(buf: Buffer): boolean {
  return (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  );
}

function hasValidImageMagicBytes(filePath: string): boolean {
  const buf = readFileSync(filePath).subarray(0, 16);
  return isPng(buf) || isJpeg(buf) || isWebp(buf);
}

function listJsonFiles(dir: string): string[] {
  if (!existsSync(dir)) {
    return [];
  }
  return readdirSync(dir)
    .filter((entry) => entry.endsWith(".json"))
    .sort()
    .map((entry) => path.join(dir, entry));
}

function readJsonFile(filePath: string): unknown {
  return JSON.parse(readFileSync(filePath, "utf8")) as unknown;
}

function validateProductImages(product: Product, errors: string[]): void {
  for (const image of product.images) {
    const absPath = path.join(PUBLIC_DIR, image.path);
    if (!existsSync(absPath)) {
      errors.push(`[${product.id}] Missing image file: public/${image.path}`);
      continue;
    }
    const stats = statSync(absPath);
    if (stats.size === 0) {
      errors.push(`[${product.id}] Image file is empty: public/${image.path}`);
      continue;
    }
    if (!hasValidImageMagicBytes(absPath)) {
      errors.push(`[${product.id}] Invalid image magic bytes: public/${image.path}`);
    }
  }
}

function loadProducts(errors: string[]): Map<string, Product> {
  const products = new Map<string, Product>();
  const files = listJsonFiles(PRODUCTS_DIR);
  if (files.length === 0) {
    errors.push("No product JSON files found in data/products/");
    return products;
  }
  for (const file of files) {
    const parsed = ProductSchema.safeParse(readJsonFile(file));
    if (!parsed.success) {
      errors.push(`Invalid product schema in ${path.basename(file)}: ${parsed.error.message}`);
      continue;
    }
    const product = parsed.data;
    if (products.has(product.id)) {
      errors.push(`Duplicate product id: ${product.id}`);
      continue;
    }
    validateProductImages(product, errors);
    products.set(product.id, product);
  }
  return products;
}

function validateMetricsOnProducts(
  comparisonId: string,
  featuredMetrics: readonly string[],
  resolved: readonly Product[],
  errors: string[],
): void {
  for (const metricKey of featuredMetrics) {
    for (const product of resolved) {
      if (!(metricKey in product.specs)) {
        errors.push(`[${comparisonId}] Product "${product.id}" missing metric "${metricKey}"`);
      }
    }
  }
}

function validateComparisonRefs(
  comparison: Comparison,
  products: Map<string, Product>,
  errors: string[],
): void {
  const resolved: Product[] = [];
  for (const productId of comparison.productIds) {
    const product = products.get(productId);
    if (!product) {
      errors.push(`[${comparison.id}] Unknown productId: ${productId}`);
      continue;
    }
    resolved.push(product);
  }
  validateMetricsOnProducts(comparison.id, comparison.featuredMetrics, resolved, errors);
  if (comparison.verdict.winnerId && !comparison.productIds.includes(comparison.verdict.winnerId)) {
    errors.push(
      `[${comparison.id}] verdict.winnerId "${comparison.verdict.winnerId}" not in productIds`,
    );
  }
}

function loadComparisons(products: Map<string, Product>, errors: string[]): number {
  const files = listJsonFiles(COMPARISONS_DIR);
  if (files.length === 0) {
    errors.push("No comparison JSON files found in data/comparisons/");
    return 0;
  }
  let validCount = 0;
  for (const file of files) {
    const parsed = ComparisonSchema.safeParse(readJsonFile(file));
    if (!parsed.success) {
      errors.push(`Invalid comparison schema in ${path.basename(file)}: ${parsed.error.message}`);
      continue;
    }
    validateComparisonRefs(parsed.data, products, errors);
    validCount += 1;
  }
  return validCount;
}

function main(): void {
  const errors: string[] = [];
  const products = loadProducts(errors);
  const comparisonCount = loadComparisons(products, errors);

  if (errors.length > 0) {
    console.error("Data validation failed:");
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `Validated ${products.size} products, ${comparisonCount} comparisons, and all product images.`,
  );
}

main();
