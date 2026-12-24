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
import { COLORS, FONT_FAMILY, SAFE_PADDING, SPRING_CONFIG } from "./theme.js";

export type VerdictSceneProps = {
  comparison: Comparison;
  productA: Product;
  productB: Product;
};

const BuyCard: FC<{
  product: Product;
  highlight: string;
  isWinner: boolean;
  progress: number;
}> = ({ product, highlight, isWinner, progress }) => (
  <div
    style={{
      backgroundColor: COLORS.surface,
      borderRadius: 24,
      border: isWinner ? `3px solid ${product.accentColor}` : `1px solid ${COLORS.border}`,
      padding: "22px 26px",
      display: "flex",
      flexDirection: "column",
      gap: 12,
      opacity: progress,
      transform: `translateY(${interpolate(progress, [0, 1], [24, 0])}px)`,
      boxShadow: "0 10px 26px rgba(17, 19, 24, 0.05)",
    }}
  >
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.ink }}>{product.name}</div>
      {isWinner ? (
        <span
          style={{
            padding: "6px 14px",
            borderRadius: 999,
            backgroundColor: product.accentColor,
            color: COLORS.surface,
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: "0.06em",
          }}
        >
          OVERALL PICK
        </span>
      ) : null}
    </div>
    <div style={{ fontSize: 20, fontWeight: 600, color: product.accentColor }}>{highlight}</div>
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {product.reviews.tldr.pros.slice(0, 2).map((pro) => (
        <div
          key={pro}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 19,
            color: COLORS.muted,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 99,
              backgroundColor: product.accentColor,
              flexShrink: 0,
            }}
          />
          <span>{pro}</span>
        </div>
      ))}
    </div>
  </div>
);

function resolveWinner(
  winnerId: string | undefined,
  productA: Product,
  productB: Product,
): Product | null {
  if (winnerId === productA.id) {
    return productA;
  }
  if (winnerId === productB.id) {
    return productB;
  }
  return null;
}

const WinnerBanner: FC<{ winner: Product; summary: string; progress: number }> = ({
  winner,
  summary,
  progress,
}) => {
  const winnerHero = winner.images[0];
  return (
    <div
      style={{
        backgroundColor: COLORS.ink,
        color: COLORS.surface,
        borderRadius: 26,
        padding: "26px 28px",
        display: "flex",
        alignItems: "center",
        gap: 22,
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [28, 0])}px)`,
      }}
    >
      {winnerHero ? (
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: 18,
            backgroundColor: COLORS.photoFrame,
            border: `2.5px solid ${winner.accentColor}`,
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Img
            src={staticFile(winnerHero.path)}
            style={{ width: "92%", height: "92%", objectFit: "contain" }}
          />
        </div>
      ) : null}
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: "#93C5FD",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          Edge Winner
        </div>
        <div style={{ fontSize: 34, fontWeight: 800, marginTop: 4, lineHeight: 1.08 }}>
          {winner.name}
        </div>
        <div style={{ fontSize: 18, color: "#CBD5E1", marginTop: 8, lineHeight: 1.36 }}>
          {summary}
        </div>
      </div>
    </div>
  );
};

export const VerdictScene: FC<VerdictSceneProps> = ({ comparison, productA, productB }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardAProgress = spring({ frame: frame - 4, fps, config: SPRING_CONFIG });
  const cardBProgress = spring({ frame: frame - 10, fps, config: SPRING_CONFIG });
  const bannerProgress = spring({ frame: frame - 22, fps, config: SPRING_CONFIG });
  const winner = resolveWinner(comparison.verdict.winnerId, productA, productB);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvas,
        padding: SAFE_PADDING,
        fontFamily: FONT_FAMILY,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 28,
      }}
    >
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
          05 / FINAL VERDICT
        </div>
        <div
          style={{
            fontSize: 54,
            fontWeight: 800,
            color: COLORS.ink,
            letterSpacing: "-0.03em",
            marginTop: 6,
          }}
        >
          Who Should Buy Which?
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <BuyCard
          product={productA}
          highlight={comparison.verdict.highlights[productA.id] ?? productA.tagline}
          isWinner={winner?.id === productA.id}
          progress={cardAProgress}
        />
        <BuyCard
          product={productB}
          highlight={comparison.verdict.highlights[productB.id] ?? productB.tagline}
          isWinner={winner?.id === productB.id}
          progress={cardBProgress}
        />
      </div>

      {winner ? (
        <WinnerBanner
          winner={winner}
          summary={comparison.verdict.summary}
          progress={bannerProgress}
        />
      ) : null}
    </AbsoluteFill>
  );
};
