import { useEffect } from 'react';
import { Alignment, Fit, Layout, useRive, useStateMachineInput } from '@rive-app/react-canvas';

export interface VoiceWaveRiveProps {
  src: string;
  stateMachine?: string;
  isPlaying: boolean;
  isDragging: boolean;
  progress: number;
}

/**
 * Lazy-loaded Rive canvas renderer for the S4 voice waveform.
 * Expected Rive state machine ("VoiceWave") inputs:
 * - isPlaying (boolean)
 * - isDragging (boolean)
 * - progress (number, 0..100)
 */
export default function VoiceWaveRive({
  src,
  stateMachine = 'VoiceWave',
  isPlaying,
  isDragging,
  progress,
}: VoiceWaveRiveProps) {
  const { rive, RiveComponent } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  const playingInput = useStateMachineInput(rive, stateMachine, 'isPlaying');
  const draggingInput = useStateMachineInput(rive, stateMachine, 'isDragging');
  const progressInput = useStateMachineInput(rive, stateMachine, 'progress');

  useEffect(() => {
    if (playingInput) playingInput.value = isPlaying;
  }, [playingInput, isPlaying]);

  useEffect(() => {
    if (draggingInput) draggingInput.value = isDragging;
  }, [draggingInput, isDragging]);

  useEffect(() => {
    if (progressInput) progressInput.value = progress;
  }, [progressInput, progress]);

  return (
    <RiveComponent
      className="pointer-events-none h-full w-full"
      aria-hidden="true"
    />
  );
}
