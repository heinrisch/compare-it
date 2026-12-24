import type { FC } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Comparison, Product } from "../../data/schema.js";
import {
  FIGHT_COLORS,
  FIGHT_FONT,
  SAFE_PADDING,
  SNAP_SPRING,
  type FightRoundConfig,
  computeFinalTally,
  resolveCornerPalette,
} from "./theme.js";

export type FightVerdictSceneProps = {
  comparison: Comparison;
  productA: Product;
  productB: Product;
  rounds: readonly FightRoundConfig[];
};

const WinnerImageFrame: FC<{ product: Product }> = ({ product }) => {
  const hero = product.images[0];
  return (
    <div
      style={{
        width: 240,
        height: 240,
        borderRadius: 24,
        backgroundColor: FIGHT_COLORS.photoFrame,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {hero ? (
        <Img
          src={staticFile(hero.path)}
          style={{ width: "100%", height: "100%", objectFit: "contain", transform: "scale(1.2)" }}
        />
      ) : null}
    </div>
  );
};

const WinnerHeroCard: FC<{
  winner: Product;
  accent: string;
  softBg: string;
  tallyText: string;
  summary: string;
  progress: number;
}> = ({ winner, accent, softBg, tallyText, summary, progress }) => (
  <div
    style={{
      width: "100%",
      backgroundColor: FIGHT_COLORS.surface,
      borderRadius: 28,
      border: `2px solid ${accent}44`,
      boxShadow: "0 16px 40px rgba(15, 23, 42, 0.08)",
      padding: "34px 32px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      gap: 18,
      transform: `translateY(${interpolate(progress, [0, 1], [24, 0])}px)`,
    }}
  >
    <div
      style={{
        padding: "6px 18px",
        borderRadius: 999,
        backgroundColor: softBg,
        color: accent,
        fontSize: 18,
        fontWeight: 700,
        letterSpacing: "0.08em",
      }}
    >
      Final Score · {tallyText}
    </div>
    <WinnerImageFrame product={winner} />
    <div
      style={{
        fontSize: 54,
        fontWeight: 800,
        color: FIGHT_COLORS.ink,
        letterSpacing: "-0.03em",
        lineHeight: 1.04,
      }}
    >
      {winner.name}
    </div>
    <div style={{ fontSize: 22, fontWeight: 500, color: FIGHT_COLORS.muted, lineHeight: 1.4 }}>
      {summary}
    </div>
  </div>
);

const RunnerUpStrip: FC<{
  name: string;
  text: string;
  accent: string;
  softBg: string;
  progress: number;
}> = ({ name, text, accent, softBg, progress }) => (
  <div
    style={{
      width: "100%",
      backgroundColor: softBg,
      borderRadius: 22,
      border: `1.5px solid ${accent}33`,
      padding: "22px 26px",
      opacity: progress,
      transform: `translateY(${interpolate(progress, [0, 1], [18, 0])}px)`,
    }}
  >
    <div
      style={{
        fontSize: 16,
        fontWeight: 700,
        color: accent,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
      }}
    >
      Or pick {name} for
    </div>
    <div
      style={{
        fontSize: 22,
        fontWeight: 600,
        color: FIGHT_COLORS.ink,
        marginTop: 6,
        lineHeight: 1.32,
      }}
    >
      {text}
    </div>
  </div>
);

export const FightVerdictScene: FC<FightVerdictSceneProps> = ({
  comparison,
  productA,
  productB,
  rounds,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = resolveCornerPalette(productA, productB);
  const tally = computeFinalTally(productA, productB, rounds);
  const explicitWinnerId = comparison.verdict.winnerId;
  const bWins = explicitWinnerId ? explicitWinnerId === productB.id : tally.scoreB >= tally.scoreA;
  const winner = bWins ? productB : productA;
  const runnerUp = bWins ? productA : productB;
  const winnerAccent = bWins ? palette.accentB : palette.accentA;
  const winnerSoft = bWins ? palette.softB : palette.softA;
  const runnerAccent = bWins ? palette.accentA : palette.accentB;
  const runnerSoft = bWins ? palette.softA : palette.softB;
  const cardIn = spring({ frame, fps, config: SNAP_SPRING });
  const runnerIn = spring({ frame: frame - 12, fps, config: SNAP_SPRING });
  const tallyText = `${Math.max(tally.scoreA, tally.scoreB)} – ${Math.min(tally.scoreA, tally.scoreB)}`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: FIGHT_COLORS.cream,
        padding: SAFE_PADDING,
        fontFamily: FIGHT_FONT,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 24,
        alignItems: "center",
      }}
    >
      <div
        style={{
          fontSize: 19,
          fontWeight: 700,
          color: FIGHT_COLORS.gold,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
        }}
      >
        Overall Winner
      </div>
      <WinnerHeroCard
        winner={winner}
        accent={winnerAccent}
        softBg={winnerSoft}
        tallyText={tallyText}
        summary={comparison.verdict.summary}
        progress={cardIn}
      />
      <RunnerUpStrip
        name={runnerUp.name}
        text={comparison.verdict.highlights[runnerUp.id] ?? runnerUp.tagline}
        accent={runnerAccent}
        softBg={runnerSoft}
        progress={runnerIn}
      />
    </AbsoluteFill>
  );
};
