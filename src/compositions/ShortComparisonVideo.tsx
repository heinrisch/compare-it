import type { FC } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import type { Comparison, Product } from "../data/schema.js";
import { AudioLayer } from "./short/AudioLayer.js";
import { IntroScene } from "./short/IntroScene.js";
import { ReviewScoreScene } from "./short/ReviewScoreScene.js";
import { ShortCtaScene } from "./short/ShortCtaScene.js";
import { SpecBeatScene } from "./short/SpecBeatScene.js";
import { BEAT_METRICS, COLORS, SHORTS_SAFE_ZONE, TIMELINE, TOTAL_FRAMES } from "./short/theme.js";
import { VerdictScene } from "./short/VerdictScene.js";

export type ShortComparisonProps = {
  comparison: Comparison;
  productA: Product;
  productB: Product;
};

const TopProgressBar: FC = () => {
  const frame = useCurrentFrame();
  const pct = Math.min(Math.max((frame / (TOTAL_FRAMES - 1)) * 100, 0), 100);
  return (
    <div
      style={{
        position: "absolute",
        top: SHORTS_SAFE_ZONE.top - 24,
        left: SHORTS_SAFE_ZONE.left,
        right: SHORTS_SAFE_ZONE.right,
        height: 6,
        borderRadius: 999,
        backgroundColor: COLORS.border,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: "100%",
          borderRadius: 999,
          backgroundColor: COLORS.ink,
        }}
      />
    </div>
  );
};

export const ShortComparisonVideo: FC<ShortComparisonProps> = ({
  comparison,
  productA,
  productB,
}) => (
  <AbsoluteFill style={{ backgroundColor: COLORS.canvas }}>
    <AudioLayer audio={comparison.audio} />

    <Sequence from={TIMELINE.intro.from} durationInFrames={TIMELINE.intro.duration}>
      <IntroScene comparison={comparison} productA={productA} productB={productB} />
    </Sequence>

    <Sequence from={TIMELINE.beat1.from} durationInFrames={TIMELINE.beat1.duration}>
      <SpecBeatScene
        stepLabel={BEAT_METRICS.beat1.stepLabel}
        heading={BEAT_METRICS.beat1.heading}
        metricKeys={BEAT_METRICS.beat1.keys}
        productA={productA}
        productB={productB}
      />
    </Sequence>

    <Sequence from={TIMELINE.beat2.from} durationInFrames={TIMELINE.beat2.duration}>
      <SpecBeatScene
        stepLabel={BEAT_METRICS.beat2.stepLabel}
        heading={BEAT_METRICS.beat2.heading}
        metricKeys={BEAT_METRICS.beat2.keys}
        tensionNote={BEAT_METRICS.beat2.tensionNote}
        productA={productA}
        productB={productB}
      />
    </Sequence>

    <Sequence from={TIMELINE.beat3.from} durationInFrames={TIMELINE.beat3.duration}>
      <SpecBeatScene
        stepLabel={BEAT_METRICS.beat3.stepLabel}
        heading={BEAT_METRICS.beat3.heading}
        metricKeys={BEAT_METRICS.beat3.keys}
        productA={productA}
        productB={productB}
      />
    </Sequence>

    <Sequence from={TIMELINE.scores.from} durationInFrames={TIMELINE.scores.duration}>
      <ReviewScoreScene productA={productA} productB={productB} />
    </Sequence>

    <Sequence from={TIMELINE.verdict.from} durationInFrames={TIMELINE.verdict.duration}>
      <VerdictScene comparison={comparison} productA={productA} productB={productB} />
    </Sequence>

    <Sequence from={TIMELINE.cta.from} durationInFrames={TIMELINE.cta.duration}>
      <ShortCtaScene productA={productA} productB={productB} />
    </Sequence>

    <TopProgressBar />
  </AbsoluteFill>
);
