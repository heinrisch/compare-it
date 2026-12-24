import type { FC } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Product } from "../../data/schema.js";
import { ProductHeaderBar } from "./ProductHeaderBar.js";
import { COLORS, FONT_FAMILY, SAFE_PADDING, SPRING_CONFIG } from "./theme.js";

export type ReviewScoreSceneProps = {
  productA: Product;
  productB: Product;
};

const ScoreSourceList: FC<{ sources: Product["reviews"]["sources"] }> = ({ sources }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
    {sources.map((src) => (
      <div
        key={src.publication}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingTop: 10,
          borderTop: `1px solid ${COLORS.border}`,
        }}
      >
        <span style={{ fontSize: 19, fontWeight: 600, color: COLORS.ink }}>{src.publication}</span>
        <span style={{ fontSize: 19, fontWeight: 700, color: COLORS.muted }}>
          {src.score}/{src.maxScore}
        </span>
      </div>
    ))}
  </div>
);

const ScoreCardHeader: FC<{ brand: string; isLeader: boolean; accentColor: string }> = ({
  brand,
  isLeader,
  accentColor,
}) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      minHeight: 30,
    }}
  >
    <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.muted, letterSpacing: "0.06em" }}>
      {brand.toUpperCase()}
    </div>
    {isLeader ? (
      <span
        style={{
          padding: "5px 12px",
          borderRadius: 999,
          backgroundColor: accentColor,
          color: COLORS.surface,
          fontSize: 14,
          fontWeight: 700,
          letterSpacing: "0.06em",
        }}
      >
        HIGHER AVG
      </span>
    ) : null}
  </div>
);

const ScoreCard: FC<{
  product: Product;
  isLeader: boolean;
  frame: number;
  fps: number;
  delay: number;
}> = ({ product, isLeader, frame, fps, delay }) => {
  const progress = spring({ frame: frame - delay, fps, config: SPRING_CONFIG });
  const animatedScore = Math.round(product.reviews.averageScore * progress);
  const barWidth = Math.round(product.reviews.averageScore * progress);

  return (
    <div
      style={{
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 26,
        border: isLeader ? `3px solid ${product.accentColor}` : `1px solid ${COLORS.border}`,
        padding: "26px 22px",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [28, 0])}px)`,
        boxShadow: "0 12px 30px rgba(17, 19, 24, 0.06)",
      }}
    >
      <ScoreCardHeader
        brand={product.brand}
        isLeader={isLeader}
        accentColor={product.accentColor}
      />
      <div style={{ fontSize: 27, fontWeight: 800, color: COLORS.ink, lineHeight: 1.1 }}>
        {product.name}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <span
          style={{
            fontSize: 76,
            fontWeight: 800,
            color: product.accentColor,
            lineHeight: 0.96,
            letterSpacing: "-0.04em",
          }}
        >
          {animatedScore}
        </span>
        <span style={{ fontSize: 24, fontWeight: 600, color: COLORS.subtle }}>/100</span>
      </div>
      <div style={{ width: "100%", height: 16, borderRadius: 999, backgroundColor: COLORS.track }}>
        <div
          style={{
            width: `${barWidth}%`,
            height: "100%",
            borderRadius: 999,
            backgroundColor: product.accentColor,
          }}
        />
      </div>
      <ScoreSourceList sources={product.reviews.sources} />
      <div style={{ marginTop: "auto", paddingTop: 14, borderTop: `1px solid ${COLORS.border}` }}>
        <div
          style={{
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: product.accentColor,
            textTransform: "uppercase",
            marginBottom: 6,
          }}
        >
          Review TL;DR
        </div>
        <div style={{ fontSize: 17, color: COLORS.muted, lineHeight: 1.38 }}>
          {product.reviews.tldr.summary}
        </div>
      </div>
    </div>
  );
};

export const ReviewScoreScene: FC<ReviewScoreSceneProps> = ({ productA, productB }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const aLeads = productA.reviews.averageScore >= productB.reviews.averageScore;
  const bLeads = productB.reviews.averageScore >= productA.reviews.averageScore;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvas,
        padding: SAFE_PADDING,
        fontFamily: FONT_FAMILY,
        display: "flex",
        flexDirection: "column",
        gap: 26,
      }}
    >
      <ProductHeaderBar productA={productA} productB={productB} />

      <div>
        <div
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: COLORS.muted,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          04 / CRITIC CONSENSUS
        </div>
        <div
          style={{
            fontSize: 52,
            fontWeight: 800,
            color: COLORS.ink,
            letterSpacing: "-0.03em",
            marginTop: 6,
          }}
        >
          Review Scores
        </div>
        <div style={{ fontSize: 21, color: COLORS.muted, marginTop: 4 }}>
          Normalized to 0–100 from major tech outlets.
        </div>
      </div>

      <div style={{ display: "flex", gap: 20, alignItems: "stretch", flex: 1 }}>
        <ScoreCard
          product={productA}
          isLeader={aLeads && !bLeads}
          frame={frame}
          fps={fps}
          delay={6}
        />
        <ScoreCard
          product={productB}
          isLeader={bLeads && !aLeads}
          frame={frame}
          fps={fps}
          delay={12}
        />
      </div>
    </AbsoluteFill>
  );
};
