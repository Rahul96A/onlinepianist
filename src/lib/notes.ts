import { NoteName, Octave, PianoKey } from '@/types/piano';

const NOTE_NAMES: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const BLACK_NOTES = new Set<NoteName>(['C#', 'D#', 'F#', 'G#', 'A#']);

export function generateKeys(startOctave: Octave, endOctave: Octave): PianoKey[] {
  const keys: PianoKey[] = [];

  for (let octave = startOctave; octave <= endOctave; octave++) {
    for (const note of NOTE_NAMES) {
      const midi = (octave + 1) * 12 + NOTE_NAMES.indexOf(note);
      keys.push({
        note,
        octave: octave as Octave,
        isBlack: BLACK_NOTES.has(note),
        midi,
        label: `${note}${octave}`,
      });
    }
  }

  // Add C of the next octave for a complete feel
  const lastOctave = (endOctave + 1) as Octave;
  if (lastOctave <= 7) {
    keys.push({
      note: 'C',
      octave: lastOctave,
      isBlack: false,
      midi: (lastOctave + 1) * 12,
      label: `C${lastOctave}`,
    });
  }

  return keys;
}

// Computer keyboard to note mapping — matching onlinepianist layout
// Upper row: Q-P = C4 to E5 (naturals), number keys = sharps
// Lower row: Z-M = C3 to B3 (naturals), S/D/G/H/J = sharps
export const KEYBOARD_MAP: Record<string, string> = {
  // Lower row — naturals C3-B3
  'z': 'C3', 'x': 'D3', 'c': 'E3', 'v': 'F3',
  'b': 'G3', 'n': 'A3', 'm': 'B3',
  // Lower row — sharps
  's': 'C#3', 'd': 'D#3', 'g': 'F#3', 'h': 'G#3', 'j': 'A#3',
  // Upper row — naturals C4-C5
  'q': 'C4', 'w': 'D4', 'e': 'E4', 'r': 'F4',
  't': 'G4', 'y': 'A4', 'u': 'B4',
  'i': 'C5', 'o': 'D5', 'p': 'E5',
  // Upper row — sharps
  '2': 'C#4', '3': 'D#4', '5': 'F#4', '6': 'G#4', '7': 'A#4',
  '9': 'C#5', '0': 'D#5',
};

export function noteToFrequency(note: string): number {
  const match = note.match(/^([A-G]#?)(\d)$/);
  if (!match) return 440;
  const [, noteName, octaveStr] = match;
  const octave = parseInt(octaveStr);
  const semitone = NOTE_NAMES.indexOf(noteName as NoteName);
  const midi = (octave + 1) * 12 + semitone;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function getNoteColor(note: string): string {
  const match = note.match(/^([A-G]#?)/);
  if (!match) return '#ffffff';
  return BLACK_NOTES.has(match[1] as NoteName) ? 'black' : 'white';
}
