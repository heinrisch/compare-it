import type { FC } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Product } from "../../data/schema.js";
import {
  FIGHT_COLORS,
  FIGHT_FONT,
  SAFE_PADDING,
  SNAP_SPRING,
  resolveCornerPalette,
} from "./theme.js";

export type JudgesScorecardSceneProps = {
  productA: Product;
  productB: Product;
};

type OutletTableProps = {
  title: string;
  accent: string;
  softBg: string;
  sources: Product["reviews"]["sources"];
  average: number;
  frame: number;
  fps: number;
  startDelay: number;
};

const OutletTable: FC<OutletTableProps> = ({
  title,
  accent,
  softBg,
  sources,
  average,
  frame,
  fps,
  startDelay,
}) => {
  const boxIn = spring({ frame: frame - startDelay, fps, config: SNAP_SPRING });

  return (
    <div
      style={{
        flex: 1,
        backgroundColor: FIGHT_COLORS.surface,
        borderRadius: 24,
        border: `1px solid ${FIGHT_COLORS.border}`,
        boxShadow: "0 14px 34px rgba(15, 23, 42, 0.06)",
        overflow: "hidden",
        opacity: boxIn,
        transform: `translateY(${interpolate(boxIn, [0, 1], [24, 0])}px)`,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          backgroundColor: softBg,
          color: accent,
          padding: "22px 24px 18px",
          borderBottom: `2px solid ${accent}22`,
        }}
      >
        <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: "0.06em" }}>{title}</div>
        <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.0, marginTop: 8 }}>
          {Math.round(average * boxIn)}
          <span style={{ fontSize: 26, color: FIGHT_COLORS.muted, fontWeight: 600 }}>/100</span>
        </div>
      </div>

      <div style={{ padding: "18px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
        {sources.map((src, idx) => {
          const rowIn = spring({
            frame: frame - startDelay - idx * 6 - 6,
            fps,
            config: SNAP_SPRING,
          });
          return (
            <div
              key={src.publication}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingBottom: 12,
                borderBottom: `1px solid ${FIGHT_COLORS.border}`,
                opacity: rowIn,
              }}
            >
              <span style={{ fontSize: 21, fontWeight: 600, color: FIGHT_COLORS.ink }}>
                {src.publication}
              </span>
              <span style={{ fontSize: 21, fontWeight: 700, color: accent }}>
                {src.score}/{src.maxScore}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const DecisionBanner: FC<{ winnerName: string; winnerColor: string; progress: number }> = ({
  winnerName,
  winnerColor,
  progress,
}) => (
  <div
    style={{
      backgroundColor: FIGHT_COLORS.goldSoft,
      borderRadius: 24,
      border: `2px solid ${FIGHT_COLORS.gold}55`,
      boxShadow: "0 12px 30px rgba(217, 119, 6, 0.12)",
      padding: "24px 30px",
      textAlign: "center",
      transform: `translateY(${interpolate(progress, [0, 1], [20, 0])}px)`,
      opacity: progress,
    }}
  >
    <div
      style={{
        fontSize: 18,
        fontWeight: 700,
        letterSpacing: "0.12em",
        color: FIGHT_COLORS.gold,
        textTransform: "uppercase",
      }}
    >
      Judges&apos; Decision (+1 pt)
    </div>
    <div style={{ fontSize: 42, fontWeight: 800, color: winnerColor, marginTop: 6 }}>
      {winnerName}
    </div>
  </div>
);

export const JudgesScorecardScene: FC<JudgesScorecardSceneProps> = ({ productA, productB }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = resolveCornerPalette(productA, productB);
  const decisionIn = spring({ frame: frame - 42, fps, config: SNAP_SPRING });
  const bLeads = productB.reviews.averageScore >= productA.reviews.averageScore;
  const winnerName = bLeads ? productB.name : productA.name;
  const winnerColor = bLeads ? palette.accentB : palette.accentA;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: FIGHT_COLORS.cream,
        padding: SAFE_PADDING,
        fontFamily: FIGHT_FONT,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 28,
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: FIGHT_COLORS.gold,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          Official Scorecard
        </div>
        <div
          style={{
            fontSize: 58,
            fontWeight: 800,
            color: FIGHT_COLORS.ink,
            letterSpacing: "-0.03em",
            marginTop: 8,
          }}
        >
          Critic Consensus
        </div>
      </div>

      <div style={{ display: "flex", gap: 22, alignItems: "stretch" }}>
        <OutletTable
          title={productA.brand}
          accent={palette.accentA}
          softBg={palette.softA}
          sources={productA.reviews.sources}
          average={productA.reviews.averageScore}
          frame={frame}
          fps={fps}
          startDelay={2}
        />
        <OutletTable
          title={productB.brand}
          accent={palette.accentB}
          softBg={palette.softB}
          sources={productB.reviews.sources}
          average={productB.reviews.averageScore}
          frame={frame}
          fps={fps}
          startDelay={8}
        />
      </div>

      <DecisionBanner winnerName={winnerName} winnerColor={winnerColor} progress={decisionIn} />
    </AbsoluteFill>
  );
};
