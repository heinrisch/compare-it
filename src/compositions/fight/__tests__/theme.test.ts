import { describe, expect, it } from "vitest";
import iphoneJson from "../../../../data/products/apple-iphone-18-pro-max.json" with { type: "json" };
import s26UltraJson from "../../../../data/products/samsung-galaxy-s26-ultra.json" with { type: "json" };
import flagshipCompJson from "../../../../data/comparisons/iphone-18-pro-max-vs-galaxy-s26-ultra.json" with { type: "json" };
import { ComparisonSchema, ProductSchema } from "../../../data/schema.js";
import {
  FIGHT_ROUNDS,
  buildFightRounds,
  buildHookHeadline,
  buildTensionNote,
  computeFinalTally,
  computeRunningScore,
  resolveCornerPalette,
  resolveFightRound,
} from "../theme.js";

const flagshipComp = ComparisonSchema.parse(flagshipCompJson);
const productA = ProductSchema.parse(iphoneJson);
const productB = ProductSchema.parse(s26UltraJson);

const [roundBrightness, , roundCamera, , roundPrice] = FIGHT_ROUNDS;

describe("fight theme helpers", () => {
  it("resolves spec rounds with the expected winner and clamped tug-of-war share", () => {
    if (!roundBrightness || !roundCamera) {
      throw new Error("Expected fight rounds to be defined");
    }
    const brightness = resolveFightRound(roundBrightness, productA, productB);
    expect(brightness.winnerId).toBe(productA.id);
    expect(brightness.shareA).toBeGreaterThan(0.5);

    const camera = resolveFightRound(roundCamera, productA, productB);
    expect(camera.winnerId).toBe(productB.id);
    expect(camera.shareA).toBeLessThanOrEqual(0.25);
  });

  it("resolves lower-price-wins rounds properly", () => {
    if (!roundPrice) {
      throw new Error("Expected price round to be defined");
    }
    const priceRound = resolveFightRound(roundPrice, productA, productB);
    expect(priceRound.winnerId).toBe(productB.id);
    expect(priceRound.diffLabel).toBe("-$100");
  });

  it("computes running and final fight tallies across rounds and critic score", () => {
    expect(computeRunningScore(-1, productA, productB)).toEqual({ scoreA: 0, scoreB: 0 });
    expect(computeRunningScore(1, productA, productB)).toEqual({ scoreA: 2, scoreB: 0 });
    expect(computeRunningScore(4, productA, productB)).toEqual({ scoreA: 2, scoreB: 3 });
    expect(computeFinalTally(productA, productB)).toEqual({ scoreA: 2, scoreB: 4 });
  });

  it("throws when a round spec metric is missing", () => {
    if (!roundBrightness) {
      throw new Error("Expected brightness round to be defined");
    }
    const broken = { ...productA, specs: {} };
    expect(() => resolveFightRound(roundBrightness, broken, productB)).toThrow(
      "Missing fight metric",
    );
  });

  it("builds dynamic rounds, hooks, tension notes, and corner palettes", () => {
    const rounds = buildFightRounds(flagshipComp, productA, productB);
    expect(rounds).toHaveLength(5);
    expect(rounds[4]?.key).toBe("priceUsd");

    expect(buildHookHeadline(productA, productB, "flagship")).toContain("$100 cheaper flagship");
    expect(
      buildHookHeadline(productA, { ...productB, priceUsd: productA.priceUsd }, "midrange"),
    ).toContain("Same price — which midrange phone wins?");

    expect(buildTensionNote(3, { scoreA: 2, scoreB: 2 }, productA, productB, 5)).toBe(
      "Tied 2–2 — Price decides it →",
    );
    expect(buildTensionNote(3, { scoreA: 3, scoreB: 1 }, productA, productB, 5)).toBe(
      "Apple leads 3–1 — Price next →",
    );
    expect(buildTensionNote(0, { scoreA: 1, scoreB: 0 }, productA, productB, 5)).toBeUndefined();

    const palette = resolveCornerPalette(productA, productB);
    expect(palette.accentA).toBe(productA.accentColor);
    expect(palette.accentB).toBe(productB.accentColor);
  });
});
