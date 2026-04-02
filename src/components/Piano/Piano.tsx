'use client';

import { useMemo } from 'react';
import { generateKeys } from '@/lib/notes';
import { usePianoStore } from '@/store/piano-store';
import { usePiano } from '@/hooks/use-piano';
import PianoKey from './PianoKey';
import VisualBackground from './VisualBackground';
import styles from './Piano.module.css';

export default function Piano() {
  const { handleNoteOn, handleNoteOff, activeNotes } = usePiano();
  const { sustain, showLabels } = usePianoStore();

  // Generate keys: C2 to C6 (4 octaves + top C)
  const keys = useMemo(() => generateKeys(2, 5), []);
  const whiteKeys = useMemo(() => keys.filter((k) => !k.isBlack), [keys]);

  // Map each black key to the white key index it follows
  const blackKeyPositions = useMemo(() => {
    const positions: { key: typeof keys[0]; whiteIndex: number }[] = [];
    let whiteIdx = -1;
    for (const key of keys) {
      if (!key.isBlack) {
        whiteIdx++;
      } else {
        positions.push({ key, whiteIndex: whiteIdx });
      }
    }
    return positions;
  }, [keys]);

  const totalWhite = whiteKeys.length;

  return (
    <div className={`${styles.pianoOuter} ${sustain ? styles.sustainGlow : ''}`}>
      {/* Visual area with particle effects */}
      <div className={styles.visualArea}>
        <VisualBackground />
      </div>

      {/* Red accent line */}
      <div className={styles.accentLine} />

      {/* Keyboard */}
      <div className={styles.keyboardArea} role="region" aria-label="Virtual Piano Keyboard">
        <div className={styles.keysRow}>
          {/* White keys */}
          {whiteKeys.map((key) => (
            <div key={key.label} className={styles.whiteKeySlot}>
              <PianoKey
                pianoKey={key}
                isActive={activeNotes.has(key.label)}
                showLabel={showLabels}
                onNoteOn={handleNoteOn}
                onNoteOff={handleNoteOff}
              />
            </div>
          ))}

          {/* Black keys positioned absolutely over white key boundaries */}
          {blackKeyPositions.map(({ key, whiteIndex }) => {
            const leftPercent = ((whiteIndex + 1) / totalWhite) * 100;
            return (
              <div
                key={key.label}
                className={styles.blackKeyOverlay}
                style={{
                  left: `${leftPercent}%`,
                  width: `${(1 / totalWhite) * 100}%`,
                }}
              >
                <PianoKey
                  pianoKey={key}
                  isActive={activeNotes.has(key.label)}
                  showLabel={showLabels}
                  onNoteOn={handleNoteOn}
                  onNoteOff={handleNoteOff}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
