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
  computeRunningScore,
  resolveFightRound,
} from "./theme.js";

export type FightRoundSceneProps = {
  round: FightRoundConfig;
  roundIndex: number;
  productA: Product;
  productB: Product;
};

type ScoreboardProps = {
  brandA: string;
  brandB: string;
  scoreA: number;
  scoreB: number;
  roundNumber: number;
};

const Scoreboard: FC<ScoreboardProps> = ({ brandA, brandB, scoreA, scoreB, roundNumber }) => (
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
        backgroundColor: FIGHT_COLORS.cornerASoft,
        color: FIGHT_COLORS.cornerA,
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
      RD {roundNumber}/5
    </div>
    <div
      style={{
        flex: 1,
        backgroundColor: FIGHT_COLORS.cornerBSoft,
        color: FIGHT_COLORS.cornerB,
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

type FighterStatCardProps = {
  product: Product;
  valueDisplay: string;
  bgTint: string;
  accent: string;
  isWinner: boolean;
  stampProgress: number;
  diffLabel: string;
};

const FighterStatCard: FC<FighterStatCardProps> = ({
  product,
  valueDisplay,
  bgTint,
  accent,
  isWinner,
  stampProgress,
  diffLabel,
}) => (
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
        fontSize: 52,
        fontWeight: 800,
        color: isWinner ? accent : FIGHT_COLORS.ink,
        letterSpacing: "-0.03em",
        lineHeight: 1.04,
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

const TugOfWarBar: FC<{ shareA: number; progress: number }> = ({ shareA, progress }) => {
  const animatedShare = 50 + (shareA * 100 - 50) * progress;
  const widthA = Math.round(animatedShare);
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
        <div style={{ width: `${widthA}%`, backgroundColor: FIGHT_COLORS.cornerA }} />
        <div style={{ width: 4, backgroundColor: FIGHT_COLORS.surface }} />
        <div style={{ width: `${widthB}%`, backgroundColor: FIGHT_COLORS.cornerB }} />
      </div>
    </div>
  );
};

const RoundHeader: FC<{ round: FightRoundConfig; showTension: boolean }> = ({
  round,
  showTension,
}) => (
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
      Round {round.roundNumber} of 5
    </div>
    <div
      style={{
        fontSize: 58,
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
    {showTension ? (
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
        Tied 2–2 — Price decides it →
      </div>
    ) : null}
  </div>
);

export const FightRoundScene: FC<FightRoundSceneProps> = ({
  round,
  roundIndex,
  productA,
  productB,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveFightRound(round, productA, productB);
  const revealed = frame >= ROUND_REVEAL_FRAME;
  const tally = computeRunningScore(revealed ? roundIndex : roundIndex - 1, productA, productB);
  const enter = spring({ frame, fps, config: SNAP_SPRING });
  const barProgress = spring({ frame: frame - 6, fps, config: SNAP_SPRING });
  const stamp = spring({ frame: frame - ROUND_REVEAL_FRAME, fps, config: SLAM_SPRING });
  const aWins = revealed && resolved.winnerId === productA.id;
  const bWins = revealed && resolved.winnerId === productB.id;
  const showTension = round.roundNumber === 4 && revealed;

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
        scoreA={tally.scoreA}
        scoreB={tally.scoreB}
        roundNumber={round.roundNumber}
      />

      <RoundHeader round={round} showTension={showTension} />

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
          bgTint={FIGHT_COLORS.cornerASoft}
          accent={FIGHT_COLORS.cornerA}
          isWinner={aWins}
          stampProgress={stamp}
          diffLabel={resolved.diffLabel}
        />
        <FighterStatCard
          product={productB}
          valueDisplay={resolved.displayB}
          bgTint={FIGHT_COLORS.cornerBSoft}
          accent={FIGHT_COLORS.cornerB}
          isWinner={bWins}
          stampProgress={stamp}
          diffLabel={resolved.diffLabel}
        />
      </div>

      <TugOfWarBar shareA={resolved.shareA} progress={barProgress} />
    </AbsoluteFill>
  );
};
