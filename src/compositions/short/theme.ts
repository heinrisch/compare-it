export const FPS = 30;
export const TOTAL_FRAMES = 840;

export const SHORTS_SAFE_ZONE = {
  top: 260,
  bottom: 440,
  left: 52,
  right: 168,
} as const;

export const SAFE_PADDING = `${SHORTS_SAFE_ZONE.top}px ${SHORTS_SAFE_ZONE.right}px ${SHORTS_SAFE_ZONE.bottom}px ${SHORTS_SAFE_ZONE.left}px`;

export const TIMELINE = {
  intro: { from: 0, duration: 75 },
  beat1: { from: 75, duration: 130 },
  beat2: { from: 205, duration: 130 },
  beat3: { from: 335, duration: 120 },
  scores: { from: 455, duration: 140 },
  verdict: { from: 595, duration: 140 },
  cta: { from: 735, duration: 105 },
} as const;

export const BEAT_METRICS = {
  beat1: {
    stepLabel: "01 / DISPLAY & BATTERY",
    heading: "Brightness & Endurance",
    keys: ["peakBrightnessNits", "batteryMah"] as const,
  },
  beat2: {
    stepLabel: "02 / CAMERA & DESIGN",
    heading: "Sensor & Weight",
    keys: ["mainCameraMp", "weightGrams"] as const,
    tensionNote: "Samsung ties it up 2–2 →",
  },
  beat3: {
    stepLabel: "03 / CHARGING & LONGEVITY",
    heading: "Speed & Support",
    keys: ["wiredChargingW", "osUpdateYears"] as const,
  },
} as const;

export const COLORS = {
  canvas: "#F6F5F2",
  surface: "#FFFFFF",
  photoFrame: "#000000",
  ink: "#111318",
  muted: "#5B6270",
  subtle: "#8B919E",
  border: "#E2E0DA",
  track: "#EBE9E2",
  positive: "#166534",
  positiveSoft: "#DCFCE7",
} as const;

export const FONT_FAMILY = "Inter, system-ui, -apple-system, sans-serif";

export const SPRING_CONFIG = {
  damping: 18,
  stiffness: 130,
  mass: 0.9,
} as const;

export function formatPrice(priceUsd: number): string {
  return `$${priceUsd.toLocaleString("en-US")}`;
}
