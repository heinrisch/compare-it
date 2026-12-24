import type { FC } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { compareMetric } from "../../data/compare.js";
import type { Product, SpecMetric } from "../../data/schema.js";
import { ProductHeaderBar } from "./ProductHeaderBar.js";
import { COLORS, FONT_FAMILY, SAFE_PADDING, SPRING_CONFIG } from "./theme.js";

export type SpecBeatSceneProps = {
  stepLabel: string;
  heading: string;
  metricKeys: readonly string[];
  tensionNote?: string;
  productA: Product;
  productB: Product;
};

const MetricBarRow: FC<{
  product: Product;
  metric: SpecMetric;
  ratio: number;
  isWinner: boolean;
  progress: number;
}> = ({ product, metric, ratio, isWinner, progress }) => {
  const widthPct = Math.max(12, Math.round(ratio * 100 * progress));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span
          style={{ fontSize: 21, fontWeight: 600, color: isWinner ? COLORS.ink : COLORS.muted }}
        >
          {product.name}
        </span>
        <span
          style={{
            fontSize: 30,
            fontWeight: 800,
            color: isWinner ? product.accentColor : COLORS.ink,
            letterSpacing: "-0.02em",
          }}
        >
          {metric.displayValue}
        </span>
      </div>
      <div
        style={{
          width: "100%",
          height: 22,
          borderRadius: 999,
          backgroundColor: COLORS.track,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${widthPct}%`,
            height: "100%",
            borderRadius: 999,
            backgroundColor: isWinner ? product.accentColor : "#C9CDD6",
          }}
        />
      </div>
    </div>
  );
};

function computeRatio(val: number | string, maxVal: number): number {
  if (typeof val !== "number" || maxVal <= 0) {
    return 0.5;
  }
  return Math.min(Math.max(val / maxVal, 0.08), 1);
}

function resolveWinner(
  winnerId: string | null,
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

const MetricCard: FC<{
  metricKey: string;
  productA: Product;
  productB: Product;
  frame: number;
  fps: number;
  delay: number;
}> = ({ metricKey, productA, productB, frame, fps, delay }) => {
  const metricA = productA.specs[metricKey];
  const metricB = productB.specs[metricKey];
  if (!metricA || !metricB) {
    return null;
  }

  const comparison = compareMetric(metricKey, productA, productB);
  const progress = spring({ frame: frame - delay, fps, config: SPRING_CONFIG });
  const maxVal = Math.max(
    typeof metricA.value === "number" ? metricA.value : 0,
    typeof metricB.value === "number" ? metricB.value : 0,
    1,
  );
  const winnerProduct = resolveWinner(comparison.winnerId, productA, productB);
  const badgeColor = winnerProduct ? winnerProduct.accentColor : COLORS.muted;
  const badgeText = winnerProduct
    ? `${winnerProduct.brand} ${comparison.diffDisplay}`
    : comparison.diffDisplay;

  return (
    <div
      style={{
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        border: `1px solid ${COLORS.border}`,
        padding: "24px 28px",
        display: "flex",
        flexDirection: "column",
        gap: 20,
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [24, 0])}px)`,
        boxShadow: "0 10px 26px rgba(17, 19, 24, 0.05)",
      }}
    >
      <div
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}
      >
        <div style={{ fontSize: 30, fontWeight: 800, color: COLORS.ink, letterSpacing: "-0.02em" }}>
          {metricA.label}
        </div>
        <div
          style={{
            padding: "8px 16px",
            borderRadius: 999,
            backgroundColor: badgeColor,
            color: COLORS.surface,
            fontSize: 18,
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          {badgeText}
        </div>
      </div>

      <MetricBarRow
        product={productA}
        metric={metricA}
        ratio={computeRatio(metricA.value, maxVal)}
        isWinner={comparison.winnerId === productA.id}
        progress={progress}
      />
      <MetricBarRow
        product={productB}
        metric={metricB}
        ratio={computeRatio(metricB.value, maxVal)}
        isWinner={comparison.winnerId === productB.id}
        progress={progress}
      />
      {metricA.higherIsBetter === false ? (
        <div style={{ fontSize: 17, color: COLORS.subtle, fontWeight: 500 }}>
          Lower is better for one-handed comfort.
        </div>
      ) : null}
    </div>
  );
};

const BeatHeading: FC<{ stepLabel: string; heading: string; tensionNote?: string }> = ({
  stepLabel,
  heading,
  tensionNote,
}) => (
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
      {stepLabel}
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
      {heading}
    </div>
    {tensionNote ? (
      <div
        style={{
          display: "inline-block",
          marginTop: 12,
          padding: "7px 16px",
          borderRadius: 999,
          backgroundColor: COLORS.ink,
          color: COLORS.surface,
          fontSize: 18,
          fontWeight: 700,
        }}
      >
        {tensionNote}
      </div>
    ) : null}
  </div>
);

export const SpecBeatScene: FC<SpecBeatSceneProps> = ({
  stepLabel,
  heading,
  metricKeys,
  tensionNote,
  productA,
  productB,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvas,
        padding: SAFE_PADDING,
        fontFamily: FONT_FAMILY,
        display: "flex",
        flexDirection: "column",
        gap: 28,
      }}
    >
      <ProductHeaderBar productA={productA} productB={productB} />
      <BeatHeading stepLabel={stepLabel} heading={heading} tensionNote={tensionNote} />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 24,
          flex: 1,
          justifyContent: "center",
        }}
      >
        {metricKeys.map((key, index) => (
          <MetricCard
            key={key}
            metricKey={key}
            productA={productA}
            productB={productB}
            frame={frame}
            fps={fps}
            delay={index * 12 + 4}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
