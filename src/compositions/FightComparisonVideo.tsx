import type { FC } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import type { Comparison, Product } from "../data/schema.js";
import { FightAudioLayer } from "./fight/FightAudioLayer.js";
import { FightCtaScene } from "./fight/FightCtaScene.js";
import { FightIntroScene } from "./fight/FightIntroScene.js";
import { FightRoundScene } from "./fight/FightRoundScene.js";
import { FightVerdictScene } from "./fight/FightVerdictScene.js";
import { JudgesScorecardScene } from "./fight/JudgesScorecardScene.js";
import {
  FIGHT_COLORS,
  FIGHT_ROUNDS,
  FIGHT_TIMELINE,
  FIGHT_TOTAL_FRAMES,
  SHORTS_SAFE_ZONE,
  type FightAudioConfig,
} from "./fight/theme.js";

export type FightComparisonProps = {
  comparison: Comparison;
  productA: Product;
  productB: Product;
  audio: FightAudioConfig;
  showSafeZoneGuide?: boolean;
};

const TopProgressBar: FC = () => {
  const frame = useCurrentFrame();
  const pct = Math.min(Math.max((frame / (FIGHT_TOTAL_FRAMES - 1)) * 100, 0), 100);
  return (
    <div
      style={{
        position: "absolute",
        top: SHORTS_SAFE_ZONE.top - 24,
        left: SHORTS_SAFE_ZONE.left,
        right: SHORTS_SAFE_ZONE.right,
        height: 6,
        borderRadius: 999,
        backgroundColor: "#E4E2DC",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: "100%",
          borderRadius: 999,
          backgroundColor: FIGHT_COLORS.ink,
        }}
      />
    </div>
  );
};

const SafeZoneGuideOverlay: FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: SHORTS_SAFE_ZONE.top,
        backgroundColor: "rgba(239, 68, 68, 0.16)",
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: SHORTS_SAFE_ZONE.bottom,
        backgroundColor: "rgba(239, 68, 68, 0.16)",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: SHORTS_SAFE_ZONE.top,
        bottom: SHORTS_SAFE_ZONE.bottom,
        right: 0,
        width: SHORTS_SAFE_ZONE.right,
        backgroundColor: "rgba(245, 158, 11, 0.16)",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: SHORTS_SAFE_ZONE.top,
        bottom: SHORTS_SAFE_ZONE.bottom,
        left: 0,
        width: SHORTS_SAFE_ZONE.left,
        backgroundColor: "rgba(245, 158, 11, 0.16)",
      }}
    />
  </AbsoluteFill>
);

export const FightComparisonVideo: FC<FightComparisonProps> = ({
  comparison,
  productA,
  productB,
  audio,
  showSafeZoneGuide = false,
}) => (
  <AbsoluteFill style={{ backgroundColor: FIGHT_COLORS.cream }}>
    <FightAudioLayer audio={audio} />

    <Sequence from={FIGHT_TIMELINE.intro.from} durationInFrames={FIGHT_TIMELINE.intro.duration}>
      <FightIntroScene productA={productA} productB={productB} />
    </Sequence>

    {FIGHT_ROUNDS.map((round, index) => {
      const start = FIGHT_TIMELINE.roundStarts[index] ?? 75;
      return (
        <Sequence key={round.key} from={start} durationInFrames={FIGHT_TIMELINE.roundDuration}>
          <FightRoundScene
            round={round}
            roundIndex={index}
            productA={productA}
            productB={productB}
          />
        </Sequence>
      );
    })}

    <Sequence
      from={FIGHT_TIMELINE.scorecard.from}
      durationInFrames={FIGHT_TIMELINE.scorecard.duration}
    >
      <JudgesScorecardScene productA={productA} productB={productB} />
    </Sequence>

    <Sequence from={FIGHT_TIMELINE.verdict.from} durationInFrames={FIGHT_TIMELINE.verdict.duration}>
      <FightVerdictScene comparison={comparison} productA={productA} productB={productB} />
    </Sequence>

    <Sequence from={FIGHT_TIMELINE.cta.from} durationInFrames={FIGHT_TIMELINE.cta.duration}>
      <FightCtaScene productA={productA} productB={productB} />
    </Sequence>

    <TopProgressBar />
    {showSafeZoneGuide ? <SafeZoneGuideOverlay /> : null}
  </AbsoluteFill>
);
