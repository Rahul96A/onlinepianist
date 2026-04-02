export type NoteName =
  | 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F'
  | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

export type Octave = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface PianoKey {
  note: NoteName;
  octave: Octave;
  midi: number;
  isBlack: boolean;
  label: string; // e.g. "C4"
}

export interface NoteEvent {
  note: string;
  midi: number;
  timestamp: number;
  velocity: number;
  duration?: number;
}

export interface RecordingData {
  events: NoteEvent[];
  startTime: number;
  duration: number;
  name: string;
}

export interface SongNote {
  note: string;
  time: number; // seconds from start
  duration: number; // seconds
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  difficulty: 'easy' | 'medium' | 'hard';
  bpm: number;
  notes: SongNote[];
}
