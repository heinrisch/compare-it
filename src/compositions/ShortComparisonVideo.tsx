import type { FC } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import type { Comparison, Product } from "../data/schema.js";
import { AudioLayer } from "./short/AudioLayer.js";
import { IntroScene } from "./short/IntroScene.js";
import { ReviewScoreScene } from "./short/ReviewScoreScene.js";
import { ShortCtaScene } from "./short/ShortCtaScene.js";
import { SpecBeatScene } from "./short/SpecBeatScene.js";
import { COLORS, SHORTS_SAFE_ZONE, TIMELINE, TOTAL_FRAMES } from "./short/theme.js";
import { VerdictScene } from "./short/VerdictScene.js";

export type ShortComparisonProps = {
  comparison: Comparison;
  productA: Product;
  productB: Product;
};

type DynamicBeat = {
  stepLabel: string;
  heading: string;
  keys: string[];
  tensionNote?: string;
};

function buildEditorialBeats(comparison: Comparison, productA: Product): DynamicBeat[] {
  const keys = comparison.featuredMetrics.slice(0, 6);
  const chunks: string[][] = [];
  for (let i = 0; i < keys.length; i += 2) {
    chunks.push(keys.slice(i, i + 2));
  }
  return chunks.map((chunk, idx) => {
    const labelA = productA.specs[chunk[0] ?? ""]?.label ?? "Key Spec";
    const labelB = chunk[1] ? productA.specs[chunk[1]]?.label : undefined;
    const heading = labelB ? `${labelA} & ${labelB}` : labelA;
    const tensionNote = idx === 1 ? "Halfway mark — who takes the lead? →" : undefined;
    return {
      stepLabel: `0${idx + 1} / HEAD-TO-HEAD`,
      heading,
      keys: chunk,
      ...(tensionNote ? { tensionNote } : {}),
    };
  });
}

const BEAT_SLOTS = [TIMELINE.beat1, TIMELINE.beat2, TIMELINE.beat3] as const;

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
}) => {
  const beats = buildEditorialBeats(comparison, productA);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.canvas }}>
      <AudioLayer audio={comparison.audio} />

      <Sequence from={TIMELINE.intro.from} durationInFrames={TIMELINE.intro.duration}>
        <IntroScene comparison={comparison} productA={productA} productB={productB} />
      </Sequence>

      {beats.map((beat, idx) => {
        const slot = BEAT_SLOTS[idx];
        if (!slot) {
          return null;
        }
        return (
          <Sequence key={beat.stepLabel} from={slot.from} durationInFrames={slot.duration}>
            <SpecBeatScene
              stepLabel={beat.stepLabel}
              heading={beat.heading}
              metricKeys={beat.keys}
              tensionNote={beat.tensionNote}
              productA={productA}
              productB={productB}
            />
          </Sequence>
        );
      })}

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
};
