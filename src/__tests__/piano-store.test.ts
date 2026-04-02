import { describe, it, expect, beforeEach } from 'vitest';
import { usePianoStore } from '@/store/piano-store';

describe('Piano Store', () => {
  beforeEach(() => {
    usePianoStore.setState({
      activeNotes: new Set(),
      volume: 0.5,
      muted: false,
      sustain: false,
      isRecording: false,
      recordingEvents: [],
      recordingStartTime: null,
      recordings: [],
      isPlaying: false,
      showLabels: true,
      theme: 'dark',
      activeSongId: null,
    });
  });

  it('starts with default state', () => {
    const state = usePianoStore.getState();
    expect(state.volume).toBe(0.5);
    expect(state.muted).toBe(false);
    expect(state.sustain).toBe(false);
    expect(state.activeNotes.size).toBe(0);
  });

  it('presses and releases notes', () => {
    usePianoStore.getState().pressNote('C4');
    expect(usePianoStore.getState().activeNotes.has('C4')).toBe(true);

    usePianoStore.getState().releaseNote('C4');
    expect(usePianoStore.getState().activeNotes.has('C4')).toBe(false);
  });

  it('toggles mute', () => {
    usePianoStore.getState().toggleMute();
    expect(usePianoStore.getState().muted).toBe(true);
    usePianoStore.getState().toggleMute();
    expect(usePianoStore.getState().muted).toBe(false);
  });

  it('manages recording lifecycle', () => {
    const state = usePianoStore.getState();

    state.startRecording();
    expect(usePianoStore.getState().isRecording).toBe(true);

    usePianoStore.getState().addRecordingEvent({
      note: 'C4',
      midi: 60,
      timestamp: 100,
      velocity: 0.8,
    });

    const recording = usePianoStore.getState().stopRecording();
    expect(recording).not.toBeNull();
    expect(recording!.events).toHaveLength(1);
    expect(usePianoStore.getState().isRecording).toBe(false);
  });

  it('toggles labels', () => {
    expect(usePianoStore.getState().showLabels).toBe(true);
    usePianoStore.getState().toggleLabels();
    expect(usePianoStore.getState().showLabels).toBe(false);
  });
});
