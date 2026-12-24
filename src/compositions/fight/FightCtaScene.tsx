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
import {
  FIGHT_COLORS,
  FIGHT_FONT,
  SAFE_PADDING,
  SNAP_SPRING,
  resolveCornerPalette,
} from "./theme.js";

export type FightCtaSceneProps = {
  productA: Product;
  productB: Product;
  firstRoundTitle: string;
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

const TeamPill: FC<{
  product: Product;
  accent: string;
  softBg: string;
}> = ({ product, accent, softBg }) => {
  const hero = product.images[0];
  return (
    <div
      style={{
        flex: 1,
        backgroundColor: softBg,
        borderRadius: 22,
        border: `2px solid ${accent}44`,
        boxShadow: "0 10px 24px rgba(15, 23, 42, 0.05)",
        padding: "16px 18px",
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 14,
          backgroundColor: FIGHT_COLORS.photoFrame,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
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
            color: accent,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: 99,
              backgroundColor: accent,
              flexShrink: 0,
            }}
          />
          <span>Team {product.brand}</span>
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, color: FIGHT_COLORS.ink, marginTop: 2 }}>
          {product.name}
        </div>
      </div>
    </div>
  );
};

const CompactActionPill: FC<{
  kind: ActionKind;
  title: string;
  subtitle: string;
  accent: string;
  softBg: string;
  progress: number;
}> = ({ kind, title, subtitle, accent, softBg, progress }) => (
  <div
    style={{
      flex: 1,
      display: "flex",
      alignItems: "center",
      gap: 16,
      backgroundColor: FIGHT_COLORS.surface,
      borderRadius: 22,
      border: `1.5px solid ${accent}33`,
      boxShadow: "0 10px 26px rgba(15, 23, 42, 0.05)",
      padding: "20px 22px",
      opacity: progress,
      transform: `translateY(${interpolate(progress, [0, 1], [20, 0])}px)`,
    }}
  >
    <div
      style={{
        width: 58,
        height: 58,
        borderRadius: 16,
        backgroundColor: softBg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <svg
        width={28}
        height={28}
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
      <div style={{ fontSize: 28, fontWeight: 800, color: FIGHT_COLORS.ink, lineHeight: 1.05 }}>
        {title}
      </div>
      <div style={{ fontSize: 18, fontWeight: 500, color: FIGHT_COLORS.muted, marginTop: 4 }}>
        {subtitle}
      </div>
    </div>
  </div>
);

const CtaHeader: FC<{ brandA: string; brandB: string; accentA: string; accentB: string }> = ({
  brandA,
  brandB,
  accentA,
  accentB,
}) => (
  <div style={{ textAlign: "center" }}>
    <div
      style={{
        fontSize: 19,
        fontWeight: 700,
        color: FIGHT_COLORS.gold,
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
        color: FIGHT_COLORS.ink,
        letterSpacing: "-0.03em",
        lineHeight: 1.1,
        marginTop: 10,
      }}
    >
      Comment <span style={{ color: accentA }}>{brandA}</span> or{" "}
      <span style={{ color: accentB }}>{brandB}</span>
    </div>
    <div style={{ fontSize: 25, fontWeight: 600, color: FIGHT_COLORS.muted, marginTop: 10 }}>
      Which one are you picking?
    </div>
  </div>
);

export const FightCtaScene: FC<FightCtaSceneProps> = ({ productA, productB, firstRoundTitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = resolveCornerPalette(productA, productB);
  const teamsIn = spring({ frame: frame - 6, fps, config: SNAP_SPRING });
  const actionsIn = spring({ frame: frame - 14, fps, config: SNAP_SPRING });
  const loopIn = spring({ frame: frame - 24, fps, config: SNAP_SPRING });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: FIGHT_COLORS.cream,
        padding: SAFE_PADDING,
        fontFamily: FIGHT_FONT,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 32,
      }}
    >
      <CtaHeader
        brandA={productA.brand}
        brandB={productB.brand}
        accentA={palette.accentA}
        accentB={palette.accentB}
      />
      <div
        style={{
          display: "flex",
          gap: 18,
          opacity: teamsIn,
          transform: `translateY(${interpolate(teamsIn, [0, 1], [16, 0])}px)`,
        }}
      >
        <TeamPill product={productA} accent={palette.accentA} softBg={palette.softA} />
        <TeamPill product={productB} accent={palette.accentB} softBg={palette.softB} />
      </div>
      <div style={{ display: "flex", gap: 18 }}>
        <CompactActionPill
          kind="like"
          title="Like"
          subtitle="If this helped"
          accent={palette.accentB}
          softBg={palette.softB}
          progress={actionsIn}
        />
        <CompactActionPill
          kind="subscribe"
          title="Subscribe"
          subtitle="More matchups"
          accent={palette.accentA}
          softBg={palette.softA}
          progress={actionsIn}
        />
      </div>
      <div
        style={{
          textAlign: "center",
          fontSize: 22,
          fontWeight: 600,
          color: FIGHT_COLORS.muted,
          opacity: loopIn,
          paddingTop: 8,
        }}
      >
        Did you catch Round 1&apos;s {firstRoundTitle.toLowerCase()} gap? ↻
      </div>
    </AbsoluteFill>
  );
};
