import { describe, it, expect } from 'vitest';
import { generateKeys, noteToFrequency, KEYBOARD_MAP } from '@/lib/notes';

describe('generateKeys', () => {
  it('generates keys for a range of octaves', () => {
    const keys = generateKeys(4, 4);
    // 12 notes in octave 4 + C5 = 13
    expect(keys).toHaveLength(13);
    expect(keys[0].label).toBe('C4');
    expect(keys[12].label).toBe('C5');
  });

  it('marks black keys correctly', () => {
    const keys = generateKeys(4, 4);
    const blackKeys = keys.filter((k) => k.isBlack);
    expect(blackKeys).toHaveLength(5); // C#, D#, F#, G#, A#
  });

  it('generates correct MIDI numbers', () => {
    const keys = generateKeys(4, 4);
    const c4 = keys.find((k) => k.label === 'C4');
    expect(c4?.midi).toBe(60); // Middle C
  });

  it('generates multi-octave ranges', () => {
    const keys = generateKeys(3, 5);
    // 3 octaves * 12 + 1 (final C) = 37
    expect(keys).toHaveLength(37);
    expect(keys[0].label).toBe('C3');
    expect(keys[keys.length - 1].label).toBe('C6');
  });
});

describe('noteToFrequency', () => {
  it('returns 440Hz for A4', () => {
    expect(noteToFrequency('A4')).toBeCloseTo(440, 1);
  });

  it('returns ~261.6Hz for C4 (middle C)', () => {
    expect(noteToFrequency('C4')).toBeCloseTo(261.63, 0);
  });

  it('returns 440 for invalid notes', () => {
    expect(noteToFrequency('invalid')).toBe(440);
  });
});

describe('KEYBOARD_MAP', () => {
  it('maps z to C3', () => {
    expect(KEYBOARD_MAP['z']).toBe('C3');
  });

  it('maps q to C4', () => {
    expect(KEYBOARD_MAP['q']).toBe('C4');
  });

  it('has mappings for sharps', () => {
    expect(KEYBOARD_MAP['s']).toBe('C#3');
    expect(KEYBOARD_MAP['2']).toBe('C#4');
  });
});
