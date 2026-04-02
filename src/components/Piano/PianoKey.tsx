'use client';

import { memo, useCallback, useRef } from 'react';
import { PianoKey as PianoKeyType } from '@/types/piano';
import { KEYBOARD_MAP } from '@/lib/notes';
import styles from './PianoKey.module.css';

interface PianoKeyProps {
  pianoKey: PianoKeyType;
  isActive: boolean;
  showLabel: boolean;
  isSongHighlight?: boolean;
  onNoteOn: (note: string, velocity?: number) => void;
  onNoteOff: (note: string) => void;
}

// Reverse keyboard map for hints
const NOTE_TO_KEY: Record<string, string> = {};
for (const [key, note] of Object.entries(KEYBOARD_MAP)) {
  NOTE_TO_KEY[note] = key.toUpperCase();
}

function PianoKeyComponent({
  pianoKey,
  isActive,
  showLabel,
  isSongHighlight,
  onNoteOn,
  onNoteOff,
}: PianoKeyProps) {
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    onNoteOn(pianoKey.label);
  }, [pianoKey.label, onNoteOn]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    onNoteOff(pianoKey.label);
  }, [pianoKey.label, onNoteOff]);

  const handlePointerLeave = useCallback(() => {
    onNoteOff(pianoKey.label);
  }, [pianoKey.label, onNoteOff]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    onNoteOn(pianoKey.label);
  }, [pianoKey.label, onNoteOn]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    onNoteOff(pianoKey.label);
  }, [pianoKey.label, onNoteOff]);

  const keyboardHint = NOTE_TO_KEY[pianoKey.label];
  const isBlack = pianoKey.isBlack;
  const isMiddleC = pianoKey.label === 'C4';
  const baseClass = isBlack ? styles.blackKey : styles.whiteKey;
  const activeClass = isBlack ? styles.blackKeyActive : styles.whiteKeyActive;

  const className = [
    baseClass,
    isActive ? activeClass : '',
  ].filter(Boolean).join(' ');

  return (
    <button
      className={className}
      role="button"
      aria-label={`Piano key ${pianoKey.label}`}
      aria-pressed={isActive}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onNoteOn(pianoKey.label);
        }
      }}
      onKeyUp={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onNoteOff(pianoKey.label);
        }
      }}
    >
      {showLabel && (
        <>
          {keyboardHint && (
            <span className={`${styles.keyboardHint} ${isBlack ? styles.blackKeyboardHint : ''}`}>
              {keyboardHint}
            </span>
          )}
          <span className={`${styles.noteLabel} ${isBlack ? styles.blackNoteLabel : ''}`}>
            {pianoKey.note}
          </span>
          {isMiddleC && <span className={styles.middleCDot} />}
        </>
      )}
    </button>
  );
}

export default memo(PianoKeyComponent);
