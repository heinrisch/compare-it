import type { FC } from "react";
import { Composition } from "remotion";
import flagshipComparisonJson from "../data/comparisons/iphone-18-pro-max-vs-galaxy-s26-ultra.json" with { type: "json" };
import iphoneJson from "../data/products/apple-iphone-18-pro-max.json" with { type: "json" };
import s26UltraJson from "../data/products/samsung-galaxy-s26-ultra.json" with { type: "json" };
import {
  ComparisonPlaceholder,
  type ComparisonPlaceholderProps,
} from "./compositions/ComparisonPlaceholder.js";
import {
  FightComparisonVideo,
  type FightComparisonProps,
} from "./compositions/FightComparisonVideo.js";
import { FIGHT_FPS, FIGHT_TOTAL_FRAMES } from "./compositions/fight/theme.js";
import {
  ShortComparisonVideo,
  type ShortComparisonProps,
} from "./compositions/ShortComparisonVideo.js";
import { FPS, TOTAL_FRAMES } from "./compositions/short/theme.js";
import { ComparisonSchema, ProductSchema } from "./data/schema.js";

const flagshipComparison = ComparisonSchema.parse(flagshipComparisonJson);
const iphone18ProMax = ProductSchema.parse(iphoneJson);
const galaxyS26Ultra = ProductSchema.parse(s26UltraJson);

export const RemotionRoot: FC = () => {
  const shortProps: ShortComparisonProps = {
    comparison: flagshipComparison,
    productA: iphone18ProMax,
    productB: galaxyS26Ultra,
  };
  const fightProps: FightComparisonProps = {
    comparison: flagshipComparison,
    productA: iphone18ProMax,
    productB: galaxyS26Ultra,
    audio: {
      musicTrack: "audio/music/ES_Off Duty - Velee.mp3",
      bellSfx:
        "audio/sfx/ES_User Interface, Misc, Completions, Melodic, Success - Epidemic Sound.mp3",
      swooshSfx: "audio/sfx/ES_Designed, Whoosh, Soft Resonant - Epidemic Sound.mp3",
      impactSfx:
        "audio/sfx/ES_User Interface, Alert, Alert Chime, Bell, Bright, Positive - Epidemic Sound.mp3",
    },
  };
  const longProps: ComparisonPlaceholderProps = {
    comparison: flagshipComparison,
  };

  return (
    <>
      <Composition
        id="ComparisonShortVertical"
        component={ShortComparisonVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={shortProps}
      />
      <Composition
        id="ComparisonFightShort"
        component={FightComparisonVideo}
        durationInFrames={FIGHT_TOTAL_FRAMES}
        fps={FIGHT_FPS}
        width={1080}
        height={1920}
        defaultProps={fightProps}
      />
      <Composition
        id="ComparisonLongHorizontal"
        component={ComparisonPlaceholder}
        durationInFrames={30 * 180}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={longProps}
      />
    </>
  );
};
