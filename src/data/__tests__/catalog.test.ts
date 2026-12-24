import { describe, expect, it } from "vitest";
import { FLAGSHIP_MATCHUP, NEW_MATCHUPS } from "../catalog.js";

describe("catalog", () => {
  it("loads the flagship matchup and all 5 new matchups", () => {
    expect(FLAGSHIP_MATCHUP.id).toBe("iphone-18-pro-max-vs-galaxy-s26-ultra");
    expect(NEW_MATCHUPS).toHaveLength(5);

    for (const matchup of [FLAGSHIP_MATCHUP, ...NEW_MATCHUPS]) {
      expect(matchup.productA.id).not.toBe(matchup.productB.id);
      for (const metricKey of matchup.comparison.featuredMetrics) {
        expect(metricKey in matchup.productA.specs).toBe(true);
        expect(metricKey in matchup.productB.specs).toBe(true);
      }
    }
  });
});
