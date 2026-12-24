import type { FC } from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import type { ComparisonAudio } from "../../data/schema.js";
import { TIMELINE, TOTAL_FRAMES } from "./theme.js";

export type AudioLayerProps = {
  audio?: ComparisonAudio;
};

const TRANSITION_FRAMES = [
  TIMELINE.beat1.from,
  TIMELINE.beat2.from,
  TIMELINE.beat3.from,
  TIMELINE.scores.from,
  TIMELINE.verdict.from,
  TIMELINE.cta.from,
];

function musicVolume(frame: number): number {
  const fadeIn = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [TOTAL_FRAMES - 35, TOTAL_FRAMES], [1, 0], {
    extrapolateLeft: "clamp",
  });
  return 0.22 * fadeIn * fadeOut;
}

export const AudioLayer: FC<AudioLayerProps> = ({ audio }) => {
  if (!audio) {
    return null;
  }

  const transitionSfx = audio.sfx?.transition;
  const scoreRevealSfx = audio.sfx?.scoreReveal;
  const winnerSfx = audio.sfx?.winner;

  return (
    <>
      {audio.musicTrack ? <Audio src={staticFile(audio.musicTrack)} volume={musicVolume} /> : null}

      {transitionSfx
        ? TRANSITION_FRAMES.map((from) => (
            <Sequence key={from} from={from} durationInFrames={30}>
              <Audio src={staticFile(transitionSfx)} volume={0.42} />
            </Sequence>
          ))
        : null}

      {scoreRevealSfx ? (
        <Sequence from={TIMELINE.scores.from + 14} durationInFrames={60}>
          <Audio src={staticFile(scoreRevealSfx)} volume={0.5} />
        </Sequence>
      ) : null}

      {winnerSfx ? (
        <Sequence from={TIMELINE.verdict.from + 24} durationInFrames={60}>
          <Audio src={staticFile(winnerSfx)} volume={0.55} />
        </Sequence>
      ) : null}
    </>
  );
};
