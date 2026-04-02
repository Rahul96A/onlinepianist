'use client';

import { useCallback, useRef } from 'react';
import { usePianoStore } from '@/store/piano-store';
import { getAudioEngine } from '@/lib/audio-engine';
import { RecordingData } from '@/types/piano';

export default function RecordingsList() {
  const { recordings, deleteRecording, isPlaying, setIsPlaying } = usePianoStore();
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const playRecording = useCallback(async (recording: RecordingData) => {
    const engine = getAudioEngine();
    await engine.init();
    setIsPlaying(true);
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];

    for (const event of recording.events) {
      const timeout = setTimeout(() => {
        engine.noteOn(event.note, event.velocity);
        const releaseTimeout = setTimeout(() => {
          engine.noteOff(event.note);
        }, event.duration || 300);
        timeoutsRef.current.push(releaseTimeout);
      }, event.timestamp);
      timeoutsRef.current.push(timeout);
    }

    const endTimeout = setTimeout(() => {
      setIsPlaying(false);
    }, recording.duration + 500);
    timeoutsRef.current.push(endTimeout);
  }, [setIsPlaying]);

  const stopPlayback = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    setIsPlaying(false);
  }, [setIsPlaying]);

  const exportRecording = useCallback((recording: RecordingData) => {
    const json = JSON.stringify(recording, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${recording.name.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  if (recordings.length === 0) return null;

  return (
    <div className="px-4 py-3">
      <h2 className="text-xs font-bold text-gray-400 tracking-wider mb-2">RECORDINGS</h2>
      <div className="space-y-1">
        {recordings.map((rec, i) => (
          <div
            key={`${rec.name}-${i}`}
            className="flex items-center justify-between bg-white/5 rounded px-3 py-2"
          >
            <div className="flex items-center gap-3">
              <span className="text-gray-200 text-sm font-medium">{rec.name}</span>
              <span className="text-gray-500 text-xs">
                {(rec.duration / 1000).toFixed(1)}s &middot; {rec.events.length} notes
              </span>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => isPlaying ? stopPlayback() : playRecording(rec)}
                className="px-2 py-1 text-xs rounded bg-violet-600 hover:bg-violet-700 text-white"
                aria-label={isPlaying ? 'Stop' : `Play ${rec.name}`}
              >
                {isPlaying ? '■' : '▶'}
              </button>
              <button
                onClick={() => exportRecording(rec)}
                className="px-2 py-1 text-xs rounded bg-white/10 hover:bg-white/20 text-gray-300"
                aria-label={`Export ${rec.name}`}
              >
                Export
              </button>
              <button
                onClick={() => deleteRecording(i)}
                className="px-2 py-1 text-xs rounded bg-red-600/20 hover:bg-red-600/40 text-red-300"
                aria-label={`Delete ${rec.name}`}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
