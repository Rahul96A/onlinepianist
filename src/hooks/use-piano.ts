'use client';

import { useCallback, useEffect, useRef } from 'react';
import { getAudioEngine } from '@/lib/audio-engine';
import { KEYBOARD_MAP } from '@/lib/notes';
import { usePianoStore } from '@/store/piano-store';

export function usePiano() {
  const {
    activeNotes, pressNote, releaseNote,
    volume, muted, sustain, setSustain,
    isRecording, recordingStartTime, addRecordingEvent,
  } = usePianoStore();

  const engineRef = useRef(getAudioEngine());
  const pressedKeysRef = useRef(new Set<string>());

  // Sync engine settings
  useEffect(() => {
    engineRef.current.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    engineRef.current.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    engineRef.current.setSustain(sustain);
  }, [sustain]);

  const handleNoteOn = useCallback((noteLabel: string, velocity = 0.8) => {
    const engine = engineRef.current;
    engine.init().then(() => {
      engine.noteOn(noteLabel, velocity);
      pressNote(noteLabel);

      if (isRecording && recordingStartTime) {
        addRecordingEvent({
          note: noteLabel,
          midi: 0,
          timestamp: Date.now() - recordingStartTime,
          velocity,
        });
      }
    });
  }, [pressNote, isRecording, recordingStartTime, addRecordingEvent]);

  const handleNoteOff = useCallback((noteLabel: string) => {
    engineRef.current.noteOff(noteLabel);
    releaseNote(noteLabel);
  }, [releaseNote]);

  // Keyboard event handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const key = e.key.toLowerCase();

      // Sustain pedal on spacebar
      if (key === ' ') {
        e.preventDefault();
        setSustain(true);
        return;
      }

      const noteLabel = KEYBOARD_MAP[key];
      if (noteLabel && !pressedKeysRef.current.has(key)) {
        e.preventDefault();
        pressedKeysRef.current.add(key);
        handleNoteOn(noteLabel);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (key === ' ') {
        setSustain(false);
        return;
      }

      const noteLabel = KEYBOARD_MAP[key];
      if (noteLabel) {
        pressedKeysRef.current.delete(key);
        handleNoteOff(noteLabel);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleNoteOn, handleNoteOff, setSustain]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      engineRef.current.dispose();
    };
  }, []);

  return { handleNoteOn, handleNoteOff, activeNotes };
}
