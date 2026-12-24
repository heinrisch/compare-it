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
  buildHookHeadline,
  resolveCornerPalette,
} from "./theme.js";

export type FightIntroSceneProps = {
  comparison: Comparison;
  productA: Product;
  productB: Product;
  roundCount: number;
};

type FighterCardProps = {
  product: Product;
  cornerLabel: string;
  accent: string;
  softBg: string;
  slideX: number;
  imageScale: number;
};

const HeroThumbBox: FC<{ product: Product; imageScale: number }> = ({ product, imageScale }) => {
  const hero = product.images[0];
  return (
    <div
      style={{
        width: 248,
        height: 310,
        borderRadius: 20,
        backgroundColor: FIGHT_COLORS.photoFrame,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {hero ? (
        <Img
          src={staticFile(hero.path)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            transform: `scale(${imageScale})`,
          }}
        />
      ) : null}
    </div>
  );
};

const FighterCard: FC<FighterCardProps> = ({
  product,
  cornerLabel,
  accent,
  softBg,
  slideX,
  imageScale,
}) => (
  <div
    style={{
      flex: 1,
      backgroundColor: softBg,
      borderRadius: 28,
      border: `2px solid ${accent}33`,
      boxShadow: "0 14px 36px rgba(15, 23, 42, 0.08)",
      padding: "28px 30px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 24,
      transform: `translateX(${slideX}px)`,
    }}
  >
    <div style={{ flex: 1 }}>
      <div
        style={{
          display: "inline-block",
          padding: "6px 14px",
          borderRadius: 999,
          backgroundColor: accent,
          color: FIGHT_COLORS.surface,
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        {cornerLabel}
      </div>
      <div
        style={{
          fontSize: 48,
          fontWeight: 800,
          color: FIGHT_COLORS.ink,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
          marginTop: 16,
        }}
      >
        {product.name}
      </div>
      <div style={{ fontSize: 32, fontWeight: 800, color: accent, marginTop: 12 }}>
        ${product.priceUsd.toLocaleString("en-US")}
      </div>
    </div>
    <HeroThumbBox product={product} imageScale={imageScale} />
  </div>
);

const VsBadge: FC<{ progress: number }> = ({ progress }) => (
  <div
    style={{
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: `translate(-50%, -50%) scale(${interpolate(progress, [0, 1], [0.85, 1])})`,
      width: 92,
      height: 92,
      borderRadius: 999,
      backgroundColor: FIGHT_COLORS.surface,
      color: FIGHT_COLORS.ink,
      border: `2px solid ${FIGHT_COLORS.border}`,
      boxShadow: "0 12px 30px rgba(15, 23, 42, 0.14)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 32,
      fontWeight: 800,
    }}
  >
    vs
  </div>
);

const IntroHeader: FC<{ priceLabel: string; hook: string }> = ({ priceLabel, hook }) => (
  <div style={{ textAlign: "center" }}>
    <div
      style={{
        display: "inline-block",
        padding: "8px 18px",
        borderRadius: 999,
        backgroundColor: FIGHT_COLORS.goldSoft,
        color: FIGHT_COLORS.gold,
        fontSize: 18,
        fontWeight: 800,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
      }}
    >
      {priceLabel}
    </div>
    <div
      style={{
        fontSize: 50,
        fontWeight: 800,
        color: FIGHT_COLORS.ink,
        letterSpacing: "-0.03em",
        lineHeight: 1.08,
        marginTop: 14,
      }}
    >
      {hook}
    </div>
  </div>
);

export const FightIntroScene: FC<FightIntroSceneProps> = ({
  comparison,
  productA,
  productB,
  roundCount,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slideA = spring({ frame, fps, config: SNAP_SPRING });
  const slideB = spring({ frame, fps, config: SNAP_SPRING });
  const vsScale = spring({ frame: frame - 8, fps, config: SNAP_SPRING });
  const palette = resolveCornerPalette(productA, productB);
  const priceLabel = `$${productA.priceUsd.toLocaleString("en-US")} vs $${productB.priceUsd.toLocaleString("en-US")} · ${roundCount} Rounds`;
  const hook = buildHookHeadline(productA, productB, comparison.tier);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: FIGHT_COLORS.cream,
        padding: SAFE_PADDING,
        fontFamily: FIGHT_FONT,
        justifyContent: "space-between",
        gap: 24,
      }}
    >
      <IntroHeader priceLabel={priceLabel} hook={hook} />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 28,
          flex: 1,
          position: "relative",
        }}
      >
        <FighterCard
          product={productA}
          cornerLabel={productA.brand}
          accent={palette.accentA}
          softBg={palette.softA}
          slideX={interpolate(slideA, [0, 1], [-24, 0])}
          imageScale={1.02}
        />
        <FighterCard
          product={productB}
          cornerLabel={productB.brand}
          accent={palette.accentB}
          softBg={palette.softB}
          slideX={interpolate(slideB, [0, 1], [24, 0])}
          imageScale={1.08}
        />
        <VsBadge progress={vsScale} />
      </div>
    </AbsoluteFill>
  );
};
