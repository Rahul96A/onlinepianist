'use client';

import { create } from 'zustand';
import { NoteEvent, RecordingData } from '@/types/piano';

interface PianoState {
  // Active notes
  activeNotes: Set<string>;
  pressNote: (note: string) => void;
  releaseNote: (note: string) => void;

  // Volume
  volume: number;
  setVolume: (v: number) => void;
  muted: boolean;
  toggleMute: () => void;

  // Sustain
  sustain: boolean;
  setSustain: (s: boolean) => void;

  // Theme
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (t: 'light' | 'dark') => void;

  // Recording
  isRecording: boolean;
  recordingEvents: NoteEvent[];
  recordingStartTime: number | null;
  startRecording: () => void;
  stopRecording: () => RecordingData | null;
  addRecordingEvent: (event: NoteEvent) => void;

  // Playback
  isPlaying: boolean;
  setIsPlaying: (p: boolean) => void;
  recordings: RecordingData[];
  addRecording: (r: RecordingData) => void;
  deleteRecording: (index: number) => void;

  // Song mode
  activeSongId: string | null;
  setActiveSongId: (id: string | null) => void;

  // Keyboard labels
  showLabels: boolean;
  toggleLabels: () => void;
}

export const usePianoStore = create<PianoState>((set, get) => ({
  // Active notes
  activeNotes: new Set<string>(),
  pressNote: (note) =>
    set((state) => {
      const next = new Set(state.activeNotes);
      next.add(note);
      return { activeNotes: next };
    }),
  releaseNote: (note) =>
    set((state) => {
      const next = new Set(state.activeNotes);
      next.delete(note);
      return { activeNotes: next };
    }),

  // Volume
  volume: 0.5,
  setVolume: (v) => set({ volume: v }),
  muted: false,
  toggleMute: () => set((s) => ({ muted: !s.muted })),

  // Sustain
  sustain: false,
  setSustain: (s) => set({ sustain: s }),

  // Theme
  theme: 'dark',
  toggleTheme: () =>
    set((s) => {
      const next = s.theme === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        localStorage.setItem('piano-theme', next);
      }
      return { theme: next };
    }),
  setTheme: (t) => set({ theme: t }),

  // Recording
  isRecording: false,
  recordingEvents: [],
  recordingStartTime: null,
  startRecording: () =>
    set({ isRecording: true, recordingEvents: [], recordingStartTime: Date.now() }),
  stopRecording: () => {
    const state = get();
    if (!state.isRecording || !state.recordingStartTime) return null;
    const data: RecordingData = {
      events: state.recordingEvents,
      startTime: state.recordingStartTime,
      duration: Date.now() - state.recordingStartTime,
      name: `Recording ${state.recordings.length + 1}`,
    };
    set({ isRecording: false, recordingEvents: [], recordingStartTime: null });
    return data;
  },
  addRecordingEvent: (event) =>
    set((s) => ({ recordingEvents: [...s.recordingEvents, event] })),

  // Playback
  isPlaying: false,
  setIsPlaying: (p) => set({ isPlaying: p }),
  recordings: [],
  addRecording: (r) => set((s) => ({ recordings: [...s.recordings, r] })),
  deleteRecording: (index) =>
    set((s) => ({ recordings: s.recordings.filter((_, i) => i !== index) })),

  // Song mode
  activeSongId: null,
  setActiveSongId: (id) => set({ activeSongId: id }),

  // Labels
  showLabels: true,
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
}));
