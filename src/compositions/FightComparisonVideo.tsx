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
  DEFAULT_FIGHT_AUDIO,
  FIGHT_COLORS,
  FIGHT_TIMELINE,
  FIGHT_TOTAL_FRAMES,
  SHORTS_SAFE_ZONE,
  type FightAudioConfig,
  buildFightRounds,
} from "./fight/theme.js";

export type FightComparisonProps = {
  comparison: Comparison;
  productA: Product;
  productB: Product;
  audio?: FightAudioConfig;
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

export const FightComparisonVideo: FC<FightComparisonProps> = ({
  comparison,
  productA,
  productB,
  audio = DEFAULT_FIGHT_AUDIO,
}) => {
  const rounds = buildFightRounds(comparison, productA, productB);
  const firstRoundTitle = rounds[0]?.title ?? "Round 1";

  return (
    <AbsoluteFill style={{ backgroundColor: FIGHT_COLORS.cream }}>
      <FightAudioLayer audio={audio} />

      <Sequence from={FIGHT_TIMELINE.intro.from} durationInFrames={FIGHT_TIMELINE.intro.duration}>
        <FightIntroScene
          comparison={comparison}
          productA={productA}
          productB={productB}
          roundCount={rounds.length}
        />
      </Sequence>

      {rounds.map((round, index) => {
        const start = FIGHT_TIMELINE.roundStarts[index] ?? 75;
        return (
          <Sequence key={round.key} from={start} durationInFrames={FIGHT_TIMELINE.roundDuration}>
            <FightRoundScene
              round={round}
              roundIndex={index}
              rounds={rounds}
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

      <Sequence
        from={FIGHT_TIMELINE.verdict.from}
        durationInFrames={FIGHT_TIMELINE.verdict.duration}
      >
        <FightVerdictScene
          comparison={comparison}
          productA={productA}
          productB={productB}
          rounds={rounds}
        />
      </Sequence>

      <Sequence from={FIGHT_TIMELINE.cta.from} durationInFrames={FIGHT_TIMELINE.cta.duration}>
        <FightCtaScene productA={productA} productB={productB} firstRoundTitle={firstRoundTitle} />
      </Sequence>

      <TopProgressBar />
    </AbsoluteFill>
  );
};
