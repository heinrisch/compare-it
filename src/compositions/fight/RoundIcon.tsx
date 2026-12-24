import type { FC, ReactElement } from "react";
import { FIGHT_COLORS, type FightRoundConfig } from "./theme.js";

export type RoundIconProps = {
  metricKey: FightRoundConfig["key"];
  size?: number;
  color?: string;
};

const ICON_MAP: Record<FightRoundConfig["key"], (color: string) => ReactElement> = {
  peakBrightnessNits: () => (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
    </>
  ),
  batteryMah: () => (
    <>
      <rect x="2" y="7" width="17" height="10" rx="2" />
      <path d="M22 10v4" />
      <path d="M11 9.5L8.5 12.5h3L10 15" />
    </>
  ),
  mainCameraMp: () => (
    <>
      <path d="M4 8h3l2-2.5h6L17 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />
      <circle cx="12" cy="13.5" r="3.5" />
    </>
  ),
  weightGrams: () => (
    <>
      <path d="M12 4v16M7 20h10M4 9h16" />
      <path d="M4 9l-2 5h4l-2-5ZM20 9l-2 5h4l-2-5Z" />
    </>
  ),
  priceUsd: (color) => (
    <>
      <path d="M20.59 13.41 11 3H4v7l10.41 10.41a2 2 0 0 0 2.83 0l3.35-3.35a2 2 0 0 0 0-2.83Z" />
      <circle cx="8" cy="8" r="1.2" fill={color} />
    </>
  ),
};

export const RoundIcon: FC<RoundIconProps> = ({
  metricKey,
  size = 42,
  color = FIGHT_COLORS.gold,
}) => {
  const renderPaths = ICON_MAP[metricKey];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {renderPaths(color)}
    </svg>
  );
};
