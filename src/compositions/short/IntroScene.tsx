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
import { buildHookHeadline } from "../fight/theme.js";
import { COLORS, FONT_FAMILY, SAFE_PADDING, SPRING_CONFIG, formatPrice } from "./theme.js";

export type IntroSceneProps = {
  comparison: Comparison;
  productA: Product;
  productB: Product;
};

const ProductHeroCard: FC<{ product: Product; translateY: number }> = ({ product, translateY }) => {
  const hero = product.images[0];
  return (
    <div
      style={{
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 26,
        border: `1px solid ${COLORS.border}`,
        padding: 16,
        transform: `translateY(${translateY}px)`,
        boxShadow: "0 14px 34px rgba(17, 19, 24, 0.06)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          height: 360,
          borderRadius: 18,
          backgroundColor: COLORS.photoFrame,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          padding: 8,
        }}
      >
        {hero ? (
          <Img
            src={staticFile(hero.path)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              transform: "scale(1.04)",
            }}
          />
        ) : null}
      </div>
      <div style={{ padding: "18px 6px 4px" }}>
        <div
          style={{
            width: 32,
            height: 4,
            borderRadius: 99,
            backgroundColor: product.accentColor,
            marginBottom: 10,
          }}
        />
        <div
          style={{ fontSize: 16, fontWeight: 600, color: COLORS.muted, letterSpacing: "0.06em" }}
        >
          {product.brand.toUpperCase()}
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: COLORS.ink,
            marginTop: 4,
            lineHeight: 1.1,
          }}
        >
          {product.name}
        </div>
        <div style={{ fontSize: 26, fontWeight: 700, color: product.accentColor, marginTop: 8 }}>
          {formatPrice(product.priceUsd)}
        </div>
      </div>
    </div>
  );
};

export const IntroScene: FC<IntroSceneProps> = ({ comparison, productA, productB }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardLiftA = interpolate(spring({ frame, fps, config: SPRING_CONFIG }), [0, 1], [18, 0]);
  const cardLiftB = interpolate(
    spring({ frame: frame - 4, fps, config: SPRING_CONFIG }),
    [0, 1],
    [18, 0],
  );
  const priceContrast = `${formatPrice(productA.priceUsd)} vs ${formatPrice(productB.priceUsd)}`;
  const hook = buildHookHeadline(productA, productB, comparison.tier);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvas,
        padding: SAFE_PADDING,
        fontFamily: FONT_FAMILY,
        justifyContent: "space-between",
        gap: 28,
      }}
    >
      <div>
        <div
          style={{
            display: "inline-flex",
            padding: "8px 18px",
            borderRadius: 999,
            backgroundColor: COLORS.ink,
            color: COLORS.surface,
            fontSize: 17,
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          {priceContrast} · {comparison.subtitle}
        </div>
        <div
          style={{
            fontSize: 54,
            fontWeight: 800,
            color: COLORS.ink,
            lineHeight: 1.06,
            letterSpacing: "-0.03em",
            marginTop: 20,
          }}
        >
          {hook}
        </div>
        <div style={{ fontSize: 24, color: COLORS.muted, marginTop: 12, lineHeight: 1.35 }}>
          Specs, real press scores &amp; verdict in 28 seconds.
        </div>
      </div>

      <div style={{ display: "flex", gap: 22, alignItems: "stretch" }}>
        <ProductHeroCard product={productA} translateY={cardLiftA} />
        <ProductHeroCard product={productB} translateY={cardLiftB} />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: `1px solid ${COLORS.border}`,
          paddingTop: 18,
          fontSize: 19,
          color: COLORS.muted,
          fontWeight: 600,
        }}
      >
        <span>Verified 2026 specs &amp; reviews</span>
        <span style={{ color: COLORS.ink }}>28s breakdown →</span>
      </div>
    </AbsoluteFill>
  );
};
