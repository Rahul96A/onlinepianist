'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Song, SongNote } from '@/types/piano';
import { usePianoStore } from '@/store/piano-store';
import { getAudioEngine } from '@/lib/audio-engine';
import { generateKeys } from '@/lib/notes';

interface FallingNotesProps {
  song: Song;
  onComplete?: () => void;
}

const FALL_SPEED = 100; // pixels per second
const CANVAS_HEIGHT = 200;

export default function FallingNotes({ song, onComplete }: FallingNotesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);
  const { setIsPlaying, isPlaying } = usePianoStore();
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const keys = generateKeys(3, 5);
  const whiteKeys = keys.filter((k) => !k.isBlack);
  const allLabels = keys.map((k) => k.label);

  const getNoteX = useCallback((noteLabel: string): number => {
    const idx = allLabels.indexOf(noteLabel);
    if (idx === -1) return 0;
    const key = keys[idx];
    if (key.isBlack) {
      // Position relative to white keys
      const whiteIdx = whiteKeys.findIndex(
        (wk) => wk.midi > key.midi - 1 && wk.midi < key.midi + 1
      );
      return whiteIdx * 40 - 10;
    }
    const whiteIdx = whiteKeys.indexOf(key);
    return whiteIdx * 40;
  }, [keys, whiteKeys, allLabels]);

  const draw = useCallback((timestamp: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const elapsed = (timestamp - startTimeRef.current) / 1000;

    ctx.clearRect(0, 0, canvas.width, CANVAS_HEIGHT);

    // Draw falling notes
    for (const note of song.notes) {
      const noteY = CANVAS_HEIGHT - (note.time - elapsed) * FALL_SPEED;
      const noteHeight = Math.max(note.duration * FALL_SPEED, 10);
      const noteX = getNoteX(note.note);

      if (noteY + noteHeight < 0 || noteY > CANVAS_HEIGHT) continue;

      const isBlack = note.note.includes('#');
      const width = isBlack ? 24 : 36;

      // Gradient for notes
      const gradient = ctx.createLinearGradient(noteX, noteY, noteX, noteY + noteHeight);
      gradient.addColorStop(0, isBlack ? '#7c3aed' : '#8b5cf6');
      gradient.addColorStop(1, isBlack ? '#5b21b6' : '#6d28d9');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(noteX + 2, noteY, width - 4, noteHeight, 4);
      ctx.fill();

      // Note label
      if (noteHeight > 15) {
        ctx.fillStyle = '#fff';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(note.note, noteX + width / 2, noteY + noteHeight / 2 + 3);
      }
    }

    // Check if song is done
    const lastNote = song.notes[song.notes.length - 1];
    if (elapsed > lastNote.time + lastNote.duration + 1) {
      setIsActive(false);
      setIsPlaying(false);
      onComplete?.();
      return;
    }

    animRef.current = requestAnimationFrame(draw);
  }, [song, getNoteX, setIsPlaying, onComplete]);

  const startSong = useCallback(async () => {
    const engine = getAudioEngine();
    await engine.init();

    setIsActive(true);
    setIsPlaying(true);
    startTimeRef.current = performance.now();

    // Schedule note playback
    for (const note of song.notes) {
      const onTimeout = setTimeout(() => {
        engine.noteOn(note.note, 0.7);
        const offTimeout = setTimeout(() => {
          engine.noteOff(note.note);
        }, note.duration * 1000);
        timeoutsRef.current.push(offTimeout);
      }, note.time * 1000);
      timeoutsRef.current.push(onTimeout);
    }

    animRef.current = requestAnimationFrame(draw);
  }, [song, draw, setIsPlaying]);

  const stopSong = useCallback(() => {
    cancelAnimationFrame(animRef.current);
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    setIsActive(false);
    setIsPlaying(false);
  }, [setIsPlaying]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animRef.current);
      timeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  // Set canvas width
  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.width = whiteKeys.length * 40;
    }
  }, [whiteKeys.length]);

  return (
    <div className="relative w-full flex flex-col items-center">
      <canvas
        ref={canvasRef}
        height={CANVAS_HEIGHT}
        className="rounded-t-lg bg-gray-900/50"
        aria-hidden="true"
      />
      <button
        onClick={isActive ? stopSong : startSong}
        className={`mt-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
          isActive
            ? 'bg-red-600 text-white hover:bg-red-700'
            : 'bg-violet-600 text-white hover:bg-violet-700'
        }`}
        aria-label={isActive ? 'Stop song' : 'Play song'}
      >
        {isActive ? '⏹ Stop' : '▶ Play'}
      </button>
    </div>
  );
}
