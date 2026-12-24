import type { FC, ReactElement } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Product } from "../../data/schema.js";
import { COLORS, FONT_FAMILY, SAFE_PADDING, SPRING_CONFIG } from "./theme.js";

export type ShortCtaSceneProps = {
  productA: Product;
  productB: Product;
};

type ActionKind = "like" | "subscribe";

const ACTION_ICONS: Record<ActionKind, () => ReactElement> = {
  like: () => (
    <path d="M7 10v11M14 4.5 11.5 10H19a2 2 0 0 1 2 2.4l-1 6A2 2 0 0 1 18 20H7V10l4.2-6.5a1.6 1.6 0 0 1 2.8 1Z" />
  ),
  subscribe: () => (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </>
  ),
};

const TeamCard: FC<{ product: Product; label: string }> = ({ product, label }) => {
  const hero = product.images[0];
  return (
    <div
      style={{
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 22,
        border: `2px solid ${product.accentColor}`,
        padding: "16px 18px",
        display: "flex",
        alignItems: "center",
        gap: 14,
        boxShadow: "0 10px 24px rgba(17, 19, 24, 0.05)",
      }}
    >
      <div
        style={{
          width: 60,
          height: 60,
          borderRadius: 14,
          backgroundColor: COLORS.photoFrame,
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
            style={{ width: "92%", height: "92%", objectFit: "contain" }}
          />
        ) : null}
      </div>
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            fontSize: 16,
            fontWeight: 700,
            color: product.accentColor,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: 99,
              backgroundColor: product.accentColor,
              flexShrink: 0,
            }}
          />
          <span>{label}</span>
        </div>
        <div style={{ fontSize: 21, fontWeight: 800, color: COLORS.ink, marginTop: 2 }}>
          {product.name}
        </div>
      </div>
    </div>
  );
};

const ActionButton: FC<{
  kind: ActionKind;
  title: string;
  subtitle: string;
  accent: string;
  progress: number;
}> = ({ kind, title, subtitle, accent, progress }) => (
  <div
    style={{
      flex: 1,
      backgroundColor: COLORS.surface,
      borderRadius: 22,
      border: `1px solid ${COLORS.border}`,
      padding: "20px 22px",
      display: "flex",
      alignItems: "center",
      gap: 16,
      opacity: progress,
      transform: `translateY(${interpolate(progress, [0, 1], [18, 0])}px)`,
      boxShadow: "0 10px 24px rgba(17, 19, 24, 0.05)",
    }}
  >
    <div
      style={{
        width: 54,
        height: 54,
        borderRadius: 14,
        backgroundColor: COLORS.canvas,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <svg
        width={26}
        height={26}
        viewBox="0 0 24 24"
        fill="none"
        stroke={accent}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {ACTION_ICONS[kind]()}
      </svg>
    </div>
    <div>
      <div style={{ fontSize: 26, fontWeight: 800, color: COLORS.ink, lineHeight: 1.05 }}>
        {title}
      </div>
      <div style={{ fontSize: 17, color: COLORS.muted, marginTop: 4 }}>{subtitle}</div>
    </div>
  </div>
);

const CtaHeader: FC<{
  brandA: string;
  brandB: string;
  accentA: string;
  accentB: string;
}> = ({ brandA, brandB, accentA, accentB }) => (
  <div style={{ textAlign: "center" }}>
    <div
      style={{
        fontSize: 18,
        fontWeight: 700,
        color: COLORS.muted,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
      }}
    >
      Your Turn
    </div>
    <div
      style={{
        fontSize: 52,
        fontWeight: 800,
        color: COLORS.ink,
        letterSpacing: "-0.03em",
        lineHeight: 1.1,
        marginTop: 10,
      }}
    >
      Comment <span style={{ color: accentA }}>{brandA}</span> or{" "}
      <span style={{ color: accentB }}>{brandB}</span>
    </div>
    <div style={{ fontSize: 24, color: COLORS.muted, marginTop: 10 }}>
      Which one are you picking?
    </div>
  </div>
);

export const ShortCtaScene: FC<ShortCtaSceneProps> = ({ productA, productB }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const teamsIn = spring({ frame: frame - 4, fps, config: SPRING_CONFIG });
  const actionsIn = spring({ frame: frame - 12, fps, config: SPRING_CONFIG });
  const loopIn = spring({ frame: frame - 22, fps, config: SPRING_CONFIG });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvas,
        padding: SAFE_PADDING,
        fontFamily: FONT_FAMILY,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 32,
      }}
    >
      <CtaHeader
        brandA={productA.brand}
        brandB={productB.brand}
        accentA={productA.accentColor}
        accentB={productB.accentColor}
      />
      <div
        style={{
          display: "flex",
          gap: 18,
          opacity: teamsIn,
          transform: `translateY(${interpolate(teamsIn, [0, 1], [16, 0])}px)`,
        }}
      >
        <TeamCard product={productA} label={`Team ${productA.brand}`} />
        <TeamCard product={productB} label={`Team ${productB.brand}`} />
      </div>
      <div style={{ display: "flex", gap: 18 }}>
        <ActionButton
          kind="like"
          title="Like"
          subtitle="If this helped"
          accent={productB.accentColor}
          progress={actionsIn}
        />
        <ActionButton
          kind="subscribe"
          title="Subscribe"
          subtitle="More matchups"
          accent={productA.accentColor}
          progress={actionsIn}
        />
      </div>
      <div
        style={{
          textAlign: "center",
          fontSize: 21,
          fontWeight: 600,
          color: COLORS.muted,
          opacity: loopIn,
        }}
      >
        Did you catch Beat 1&apos;s big gap? ↻
      </div>
    </AbsoluteFill>
  );
};
