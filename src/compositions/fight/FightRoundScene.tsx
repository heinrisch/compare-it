import type { FC } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Product } from "../../data/schema.js";
import { RoundIcon } from "./RoundIcon.js";
import {
  FIGHT_COLORS,
  FIGHT_FONT,
  ROUND_REVEAL_FRAME,
  SAFE_PADDING,
  SLAM_SPRING,
  SNAP_SPRING,
  type FightRoundConfig,
  buildTensionNote,
  computeRunningScore,
  resolveCornerPalette,
  resolveFightRound,
} from "./theme.js";

export type FightRoundSceneProps = {
  round: FightRoundConfig;
  roundIndex: number;
  rounds: readonly FightRoundConfig[];
  productA: Product;
  productB: Product;
};

const Scoreboard: FC<{
  brandA: string;
  brandB: string;
  palette: ReturnType<typeof resolveCornerPalette>;
  scoreA: number;
  scoreB: number;
  roundNumber: number;
  totalRounds: number;
}> = ({ brandA, brandB, palette, scoreA, scoreB, roundNumber, totalRounds }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      borderRadius: 20,
      backgroundColor: FIGHT_COLORS.surface,
      border: `1px solid ${FIGHT_COLORS.border}`,
      boxShadow: "0 10px 24px rgba(15, 23, 42, 0.06)",
      overflow: "hidden",
    }}
  >
    <div
      style={{
        flex: 1,
        backgroundColor: palette.softA,
        color: palette.accentA,
        padding: "14px 22px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <span style={{ fontSize: 20, fontWeight: 700 }}>{brandA}</span>
      <span style={{ fontSize: 34, fontWeight: 800 }}>{scoreA}</span>
    </div>
    <div
      style={{
        backgroundColor: FIGHT_COLORS.surface,
        color: FIGHT_COLORS.muted,
        padding: "14px 20px",
        fontSize: 17,
        fontWeight: 700,
        letterSpacing: "0.08em",
      }}
    >
      RD {roundNumber}/{totalRounds}
    </div>
    <div
      style={{
        flex: 1,
        backgroundColor: palette.softB,
        color: palette.accentB,
        padding: "14px 22px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <span style={{ fontSize: 34, fontWeight: 800 }}>{scoreB}</span>
      <span style={{ fontSize: 20, fontWeight: 700 }}>{brandB}</span>
    </div>
  </div>
);

const FighterStatCard: FC<{
  product: Product;
  valueDisplay: string;
  bgTint: string;
  accent: string;
  isWinner: boolean;
  stampProgress: number;
  diffLabel: string;
}> = ({ product, valueDisplay, bgTint, accent, isWinner, stampProgress, diffLabel }) => (
  <div
    style={{
      flex: 1,
      backgroundColor: isWinner ? bgTint : FIGHT_COLORS.surface,
      borderRadius: 24,
      border: isWinner ? `3px solid ${accent}` : `1px solid ${FIGHT_COLORS.border}`,
      boxShadow: "0 12px 30px rgba(15, 23, 42, 0.06)",
      padding: "32px 20px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      gap: 16,
      minHeight: 280,
      justifyContent: "center",
    }}
  >
    <div style={{ fontSize: 20, fontWeight: 700, color: FIGHT_COLORS.muted }}>{product.name}</div>
    <div
      style={{
        fontSize: 48,
        fontWeight: 800,
        color: isWinner ? accent : FIGHT_COLORS.ink,
        letterSpacing: "-0.03em",
        lineHeight: 1.06,
      }}
    >
      {valueDisplay}
    </div>
    {isWinner ? (
      <div
        style={{
          marginTop: 4,
          padding: "8px 18px",
          borderRadius: 999,
          backgroundColor: accent,
          color: FIGHT_COLORS.surface,
          fontSize: 19,
          fontWeight: 700,
          transform: `scale(${interpolate(stampProgress, [0, 1], [0.86, 1])})`,
          opacity: stampProgress,
        }}
      >
        Winner · {diffLabel}
      </div>
    ) : null}
  </div>
);

const TugOfWarBar: FC<{
  shareA: number;
  palette: ReturnType<typeof resolveCornerPalette>;
  progress: number;
}> = ({ shareA, palette, progress }) => {
  const widthA = Math.round(50 + (shareA * 100 - 50) * progress);
  const widthB = 100 - widthA;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 19,
          fontWeight: 700,
          color: FIGHT_COLORS.muted,
        }}
      >
        <span>Head-to-Head Balance</span>
        <span>
          {widthA}% / {widthB}%
        </span>
      </div>
      <div
        style={{
          display: "flex",
          width: "100%",
          height: 30,
          borderRadius: 999,
          overflow: "hidden",
          boxShadow: "inset 0 2px 6px rgba(15, 23, 42, 0.08)",
        }}
      >
        <div style={{ width: `${widthA}%`, backgroundColor: palette.accentA }} />
        <div style={{ width: 4, backgroundColor: FIGHT_COLORS.surface }} />
        <div style={{ width: `${widthB}%`, backgroundColor: palette.accentB }} />
      </div>
    </div>
  );
};

const RoundHeader: FC<{
  round: FightRoundConfig;
  totalRounds: number;
  tensionNote?: string;
}> = ({ round, totalRounds, tensionNote }) => (
  <div
    style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}
  >
    <div
      style={{
        width: 72,
        height: 72,
        borderRadius: 20,
        backgroundColor: FIGHT_COLORS.goldSoft,
        border: `1.5px solid ${FIGHT_COLORS.gold}44`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <RoundIcon metricKey={round.key} size={38} color={FIGHT_COLORS.gold} />
    </div>
    <div
      style={{
        fontSize: 18,
        fontWeight: 700,
        color: FIGHT_COLORS.gold,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        marginTop: 16,
      }}
    >
      Round {round.roundNumber} of {totalRounds}
    </div>
    <div
      style={{
        fontSize: 54,
        fontWeight: 800,
        color: FIGHT_COLORS.ink,
        letterSpacing: "-0.03em",
        lineHeight: 1.06,
        marginTop: 6,
      }}
    >
      {round.title}
    </div>
    {round.note ? (
      <div style={{ fontSize: 22, fontWeight: 500, color: FIGHT_COLORS.muted, marginTop: 8 }}>
        {round.note}
      </div>
    ) : null}
    {tensionNote ? (
      <div
        style={{
          marginTop: 14,
          padding: "8px 20px",
          borderRadius: 999,
          backgroundColor: FIGHT_COLORS.ink,
          color: FIGHT_COLORS.surface,
          fontSize: 20,
          fontWeight: 700,
        }}
      >
        {tensionNote}
      </div>
    ) : null}
  </div>
);

export const FightRoundScene: FC<FightRoundSceneProps> = ({
  round,
  roundIndex,
  rounds,
  productA,
  productB,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = resolveCornerPalette(productA, productB);
  const resolved = resolveFightRound(round, productA, productB);
  const revealed = frame >= ROUND_REVEAL_FRAME;
  const tally = computeRunningScore(
    revealed ? roundIndex : roundIndex - 1,
    productA,
    productB,
    rounds,
  );
  const enter = spring({ frame, fps, config: SNAP_SPRING });
  const barProgress = spring({ frame: frame - 6, fps, config: SNAP_SPRING });
  const stamp = spring({ frame: frame - ROUND_REVEAL_FRAME, fps, config: SLAM_SPRING });
  const tensionNote = revealed
    ? buildTensionNote(roundIndex, tally, productA, productB, rounds.length)
    : undefined;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: FIGHT_COLORS.cream,
        padding: SAFE_PADDING,
        fontFamily: FIGHT_FONT,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 24,
      }}
    >
      <Scoreboard
        brandA={productA.brand}
        brandB={productB.brand}
        palette={palette}
        scoreA={tally.scoreA}
        scoreB={tally.scoreB}
        roundNumber={round.roundNumber}
        totalRounds={rounds.length}
      />
      <RoundHeader round={round} totalRounds={rounds.length} tensionNote={tensionNote} />
      <div
        style={{
          display: "flex",
          gap: 22,
          transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
        }}
      >
        <FighterStatCard
          product={productA}
          valueDisplay={resolved.displayA}
          bgTint={palette.softA}
          accent={palette.accentA}
          isWinner={revealed && resolved.winnerId === productA.id}
          stampProgress={stamp}
          diffLabel={resolved.diffLabel}
        />
        <FighterStatCard
          product={productB}
          valueDisplay={resolved.displayB}
          bgTint={palette.softB}
          accent={palette.accentB}
          isWinner={revealed && resolved.winnerId === productB.id}
          stampProgress={stamp}
          diffLabel={resolved.diffLabel}
        />
      </div>
      <TugOfWarBar shareA={resolved.shareA} palette={palette} progress={barProgress} />
    </AbsoluteFill>
  );
};
