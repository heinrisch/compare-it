import type { FC } from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import {
  FIGHT_TIMELINE,
  FIGHT_TOTAL_FRAMES,
  ROUND_REVEAL_FRAME,
  type FightAudioConfig,
} from "./theme.js";

export type FightAudioLayerProps = {
  audio: FightAudioConfig;
};

function fightMusicVolume(frame: number): number {
  const fadeIn = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [FIGHT_TOTAL_FRAMES - 35, FIGHT_TOTAL_FRAMES], [1, 0], {
    extrapolateLeft: "clamp",
  });
  return 0.22 * fadeIn * fadeOut;
}

const SWOOSH_FRAMES = [
  ...FIGHT_TIMELINE.roundStarts,
  FIGHT_TIMELINE.scorecard.from,
  FIGHT_TIMELINE.cta.from,
];

export const FightAudioLayer: FC<FightAudioLayerProps> = ({ audio }) => (
  <>
    <Audio src={staticFile(audio.musicTrack)} volume={fightMusicVolume} />

    <Sequence from={12} durationInFrames={60}>
      <Audio src={staticFile(audio.bellSfx)} volume={0.42} />
    </Sequence>

    <Sequence from={FIGHT_TIMELINE.verdict.from} durationInFrames={60}>
      <Audio src={staticFile(audio.bellSfx)} volume={0.42} />
    </Sequence>

    {SWOOSH_FRAMES.map((from) => (
      <Sequence key={`swoosh-${from}`} from={from} durationInFrames={24}>
        <Audio src={staticFile(audio.swooshSfx)} volume={0.32} />
      </Sequence>
    ))}

    {FIGHT_TIMELINE.roundStarts.map((from) => (
      <Sequence key={`impact-${from}`} from={from + ROUND_REVEAL_FRAME} durationInFrames={36}>
        <Audio src={staticFile(audio.impactSfx)} volume={0.36} />
      </Sequence>
    ))}
  </>
);
