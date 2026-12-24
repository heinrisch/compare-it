import budgetCompJson from "../../data/comparisons/galaxy-a17-5g-vs-moto-g56-5g.json" with { type: "json" };
import flagshipCompJson from "../../data/comparisons/iphone-18-pro-max-vs-galaxy-s26-ultra.json" with { type: "json" };
import handheldCompJson from "../../data/comparisons/nintendo-switch-2-vs-steam-deck-oled.json" with { type: "json" };
import nothingPixelCompJson from "../../data/comparisons/nothing-phone-3a-vs-pixel-10a.json" with { type: "json" };
import pixelIphoneCompJson from "../../data/comparisons/pixel-10a-vs-iphone-17e.json" with { type: "json" };
import headphonesCompJson from "../../data/comparisons/sony-wh-1000xm6-vs-apple-airpods-max.json" with { type: "json" };
import airpodsMaxJson from "../../data/products/apple-airpods-max.json" with { type: "json" };
import iphone17eJson from "../../data/products/apple-iphone-17e.json" with { type: "json" };
import iphone18ProMaxJson from "../../data/products/apple-iphone-18-pro-max.json" with { type: "json" };
import pixel10aJson from "../../data/products/google-pixel-10a.json" with { type: "json" };
import motoG56Json from "../../data/products/motorola-moto-g56-5g.json" with { type: "json" };
import switch2Json from "../../data/products/nintendo-switch-2.json" with { type: "json" };
import nothing3aJson from "../../data/products/nothing-phone-3a.json" with { type: "json" };
import galaxyA17Json from "../../data/products/samsung-galaxy-a17-5g.json" with { type: "json" };
import galaxyS26UltraJson from "../../data/products/samsung-galaxy-s26-ultra.json" with { type: "json" };
import sonyXm6Json from "../../data/products/sony-wh-1000xm6.json" with { type: "json" };
import steamDeckOledJson from "../../data/products/steam-deck-oled.json" with { type: "json" };
import { ComparisonSchema, ProductSchema, type Comparison, type Product } from "./schema.js";

export type MatchupEntry = {
  id: string;
  comparison: Comparison;
  productA: Product;
  productB: Product;
};

const PRODUCT_MAP = new Map<string, Product>(
  [
    airpodsMaxJson,
    iphone17eJson,
    iphone18ProMaxJson,
    pixel10aJson,
    motoG56Json,
    switch2Json,
    nothing3aJson,
    galaxyA17Json,
    galaxyS26UltraJson,
    sonyXm6Json,
    steamDeckOledJson,
  ].map((raw) => {
    const parsed = ProductSchema.parse(raw);
    return [parsed.id, parsed];
  }),
);

function resolveMatchup(rawComparison: unknown): MatchupEntry {
  const comparison = ComparisonSchema.parse(rawComparison);
  const [idA, idB] = comparison.productIds;
  const productA = idA ? PRODUCT_MAP.get(idA) : undefined;
  const productB = idB ? PRODUCT_MAP.get(idB) : undefined;
  if (!productA || !productB) {
    throw new Error(`Matchup "${comparison.id}" references missing products`);
  }
  return { id: comparison.id, comparison, productA, productB };
}

export const FLAGSHIP_MATCHUP = resolveMatchup(flagshipCompJson);

export const NEW_MATCHUPS: readonly MatchupEntry[] = [
  resolveMatchup(budgetCompJson),
  resolveMatchup(pixelIphoneCompJson),
  resolveMatchup(nothingPixelCompJson),
  resolveMatchup(headphonesCompJson),
  resolveMatchup(handheldCompJson),
];
