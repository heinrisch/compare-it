import type { FC } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Comparison } from "../data/schema.js";

export type ComparisonPlaceholderProps = {
  comparison: Comparison;
};

export const ComparisonPlaceholder: FC<ComparisonPlaceholderProps> = ({ comparison }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0f1115",
        color: "#f5f7fa",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? 80 : 120,
        fontFamily: "Inter, system-ui, sans-serif",
        textAlign: "center",
      }}
    >
      <div style={{ opacity, maxWidth: isVertical ? 880 : 1280 }}>
        <div
          style={{
            fontSize: isVertical ? 28 : 24,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#9aa4b2",
            marginBottom: 24,
          }}
        >
          {comparison.tier} · {comparison.category}
        </div>
        <div
          style={{
            fontSize: isVertical ? 76 : 84,
            fontWeight: 700,
            lineHeight: 1.08,
            marginBottom: 24,
          }}
        >
          {comparison.title}
        </div>
        <div
          style={{
            fontSize: isVertical ? 36 : 32,
            color: "#cbd5e1",
          }}
        >
          {comparison.subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};
