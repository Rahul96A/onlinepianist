import { describe, it, expect, beforeEach } from 'vitest';
import { getAudioEngine } from '@/lib/audio-engine';

describe('AudioEngine', () => {
  it('reports as supported in jsdom with mock', () => {
    const engine = getAudioEngine();
    expect(engine.isSupported()).toBe(true);
  });

  it('initializes successfully', async () => {
    const engine = getAudioEngine();
    const result = await engine.init();
    expect(result).toBe(true);
  });

  it('tracks volume', () => {
    const engine = getAudioEngine();
    engine.setVolume(0.7);
    expect(engine.volume).toBe(0.7);
  });

  it('clamps volume to valid range', () => {
    const engine = getAudioEngine();
    engine.setVolume(1.5);
    expect(engine.volume).toBe(1);
    engine.setVolume(-0.5);
    expect(engine.volume).toBe(0);
  });

  it('tracks muted state', () => {
    const engine = getAudioEngine();
    expect(engine.muted).toBe(false);
    engine.setMuted(true);
    expect(engine.muted).toBe(true);
  });

  it('tracks sustain state', () => {
    const engine = getAudioEngine();
    expect(engine.sustain).toBe(false);
    engine.setSustain(true);
    expect(engine.sustain).toBe(true);
  });
});
