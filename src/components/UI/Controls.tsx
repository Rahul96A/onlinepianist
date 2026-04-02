'use client';

import { usePianoStore } from '@/store/piano-store';
import { getAudioEngine } from '@/lib/audio-engine';
import { useCallback, useRef } from 'react';

export default function Controls() {
  const {
    volume, setVolume, muted, toggleMute,
    sustain, setSustain,
    isRecording, startRecording, stopRecording, addRecording,
    isPlaying,
    showLabels, toggleLabels,
    theme, toggleTheme,
  } = usePianoStore();
  const playbackRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const engine = getAudioEngine();

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    engine.setVolume(v);
  }, [setVolume, engine]);

  const handleToggleMute = useCallback(() => {
    toggleMute();
    engine.setMuted(!muted);
  }, [toggleMute, muted, engine]);

  const handleRecord = useCallback(() => {
    if (isRecording) {
      const recording = stopRecording();
      if (recording && recording.events.length > 0) {
        addRecording(recording);
      }
    } else {
      startRecording();
    }
  }, [isRecording, stopRecording, addRecording, startRecording]);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 p-4">
      {/* Volume */}
      <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
        <button
          onClick={handleToggleMute}
          className="text-lg hover:scale-110 transition-transform"
          aria-label={muted ? 'Unmute' : 'Mute'}
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? '🔇' : volume > 0.5 ? '🔊' : '🔉'}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={handleVolumeChange}
          className="w-20 accent-violet-500"
          aria-label="Volume"
        />
      </div>

      {/* Sustain */}
      <button
        onClick={() => setSustain(!sustain)}
        className={`px-3 py-2 rounded-lg font-medium text-sm transition-all ${
          sustain
            ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/30'
            : 'bg-white/10 text-gray-300 hover:bg-white/20'
        }`}
        aria-label={`Sustain pedal ${sustain ? 'on' : 'off'}`}
        title="Sustain (Space)"
      >
        Sustain {sustain ? 'ON' : 'OFF'}
      </button>

      {/* Record */}
      <button
        onClick={handleRecord}
        className={`px-3 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-1 ${
          isRecording
            ? 'bg-red-600 text-white animate-pulse'
            : 'bg-white/10 text-gray-300 hover:bg-white/20'
        }`}
        aria-label={isRecording ? 'Stop recording' : 'Start recording'}
      >
        <span className={`inline-block w-2 h-2 rounded-full ${isRecording ? 'bg-white' : 'bg-red-500'}`} />
        {isRecording ? 'Stop' : 'Record'}
      </button>

      {/* Labels toggle */}
      <button
        onClick={toggleLabels}
        className={`px-3 py-2 rounded-lg font-medium text-sm transition-all ${
          showLabels
            ? 'bg-violet-600/50 text-white'
            : 'bg-white/10 text-gray-300 hover:bg-white/20'
        }`}
        aria-label={`${showLabels ? 'Hide' : 'Show'} key labels`}
      >
        Labels
      </button>

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        className="px-3 py-2 rounded-lg font-medium text-sm bg-white/10 text-gray-300 hover:bg-white/20 transition-all"
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      >
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>
    </div>
  );
}
