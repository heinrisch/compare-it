import type { FC } from "react";
import { Composition } from "remotion";
import {
  ComparisonPlaceholder,
  type ComparisonPlaceholderProps,
} from "./compositions/ComparisonPlaceholder.js";
import { FightComparisonVideo } from "./compositions/FightComparisonVideo.js";
import { DEFAULT_FIGHT_AUDIO, FIGHT_FPS, FIGHT_TOTAL_FRAMES } from "./compositions/fight/theme.js";
import { ShortComparisonVideo } from "./compositions/ShortComparisonVideo.js";
import { FPS, TOTAL_FRAMES } from "./compositions/short/theme.js";
import { FLAGSHIP_MATCHUP, NEW_MATCHUPS } from "./data/catalog.js";

export const RemotionRoot: FC = () => {
  const longProps: ComparisonPlaceholderProps = {
    comparison: FLAGSHIP_MATCHUP.comparison,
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
        defaultProps={{
          comparison: FLAGSHIP_MATCHUP.comparison,
          productA: FLAGSHIP_MATCHUP.productA,
          productB: FLAGSHIP_MATCHUP.productB,
        }}
      />
      <Composition
        id="ComparisonFightShort"
        component={FightComparisonVideo}
        durationInFrames={FIGHT_TOTAL_FRAMES}
        fps={FIGHT_FPS}
        width={1080}
        height={1920}
        defaultProps={{
          comparison: FLAGSHIP_MATCHUP.comparison,
          productA: FLAGSHIP_MATCHUP.productA,
          productB: FLAGSHIP_MATCHUP.productB,
          audio: DEFAULT_FIGHT_AUDIO,
        }}
      />
      {NEW_MATCHUPS.map((matchup) => (
        <Composition
          key={`${matchup.id}-modern`}
          id={`${matchup.id}-modern`}
          component={FightComparisonVideo}
          durationInFrames={FIGHT_TOTAL_FRAMES}
          fps={FIGHT_FPS}
          width={1080}
          height={1920}
          defaultProps={{
            comparison: matchup.comparison,
            productA: matchup.productA,
            productB: matchup.productB,
            audio: DEFAULT_FIGHT_AUDIO,
          }}
        />
      ))}
      {NEW_MATCHUPS.map((matchup) => (
        <Composition
          key={`${matchup.id}-editorial`}
          id={`${matchup.id}-editorial`}
          component={ShortComparisonVideo}
          durationInFrames={TOTAL_FRAMES}
          fps={FPS}
          width={1080}
          height={1920}
          defaultProps={{
            comparison: matchup.comparison,
            productA: matchup.productA,
            productB: matchup.productB,
          }}
        />
      ))}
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
