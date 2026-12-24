import type { FC, ReactElement } from "react";
import { FIGHT_COLORS } from "./theme.js";

export type RoundIconProps = {
  metricKey: string;
  size?: number;
  color?: string;
};

type IconRenderer = (color: string) => ReactElement;

const ICON_MATCHERS: readonly [RegExp, IconRenderer][] = [
  [
    /bright|nit/i,
    () => (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
      </>
    ),
  ],
  [
    /battery|charge|mah/i,
    () => (
      <>
        <rect x="2" y="7" width="17" height="10" rx="2" />
        <path d="M22 10v4M11 9.5L8.5 12.5h3L10 15" />
      </>
    ),
  ],
  [
    /camera|mp/i,
    () => (
      <>
        <path d="M4 8h3l2-2.5h6L17 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />
        <circle cx="12" cy="13.5" r="3.5" />
      </>
    ),
  ],
  [
    /weight|gram/i,
    () => (
      <>
        <path d="M12 4v16M7 20h10M4 9h16" />
        <path d="M4 9l-2 5h4l-2-5ZM20 9l-2 5h4l-2-5Z" />
      </>
    ),
  ],
  [
    /price|usd/i,
    (color) => (
      <>
        <path d="M20.59 13.41 11 3H4v7l10.41 10.41a2 2 0 0 0 2.83 0l3.35-3.35a2 2 0 0 0 0-2.83Z" />
        <circle cx="8" cy="8" r="1.2" fill={color} />
      </>
    ),
  ],
  [
    /refresh|hz|display|screen/i,
    () => (
      <>
        <rect x="3" y="4" width="18" height="13" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </>
    ),
  ],
  [
    /storage|ram|gb/i,
    () => (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M9 9h6v6H9zM9 2v2M15 2v2M9 20v2M15 20v2" />
      </>
    ),
  ],
  [
    /driver|audio|anc|sound/i,
    () => (
      <>
        <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
        <rect x="3" y="13" width="4" height="7" rx="1.5" />
        <rect x="17" y="13" width="4" height="7" rx="1.5" />
      </>
    ),
  ],
  [
    /os|update|year/i,
    () => (
      <>
        <path d="M12 2 4 6v6c0 5 3.5 9.5 8 10 4.5-.5 8-5 8-10V6l-8-4Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  ],
];

const FALLBACK_ICON: IconRenderer = () => <path d="M13 2 4 14h7l-1 8 10-12h-7l1-8Z" />;

export const RoundIcon: FC<RoundIconProps> = ({
  metricKey,
  size = 42,
  color = FIGHT_COLORS.gold,
}) => {
  const match = ICON_MATCHERS.find(([regex]) => regex.test(metricKey));
  const renderPaths = match ? match[1] : FALLBACK_ICON;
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
