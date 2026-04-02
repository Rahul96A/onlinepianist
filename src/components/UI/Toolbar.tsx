'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { usePianoStore } from '@/store/piano-store';
import { getAudioEngine } from '@/lib/audio-engine';

export default function Toolbar() {
  const {
    volume, setVolume, muted, toggleMute,
    sustain, setSustain,
    isRecording, startRecording, stopRecording, addRecording,
    showLabels, toggleLabels,
    theme, toggleTheme,
  } = usePianoStore();

  const [showVolume, setShowVolume] = useState(false);
  const volumeRef = useRef<HTMLDivElement>(null);
  const engine = getAudioEngine();

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    engine.setVolume(v);
  }, [setVolume, engine]);

  const handleToggleMute = useCallback(() => {
    toggleMute();
    engine.setMuted(!muted);
  }, [toggleMute, muted, engine]);

  const handleRecord = useCallback(() => {
    if (isRecording) {
      const recording = stopRecording();
      if (recording && recording.events.length > 0) {
        addRecording(recording);
      }
    } else {
      startRecording();
    }
  }, [isRecording, stopRecording, addRecording, startRecording]);

  // Close volume popup when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (volumeRef.current && !volumeRef.current.contains(e.target as Node)) {
        setShowVolume(false);
      }
    };
    if (showVolume) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showVolume]);

  return (
    <header className="w-full flex items-center px-5 py-2.5 z-50 flex-shrink-0 relative"
      style={{
        background: 'linear-gradient(to bottom, rgba(15,15,30,0.95), rgba(10,10,22,0.98))',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(139,92,246,0.1)',
      }}
    >
      {/* Left: Brand */}
      <div className="flex items-center gap-3 mr-8 flex-shrink-0">
        <div className="flex gap-[3px] items-end">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="rounded-full" style={{
              width: '3.5px',
              height: `${14 + [0,3,6,3,5][i]}px`,
              background: `linear-gradient(to top, ${['#f59e0b','#ef4444','#10b981','#6366f1','#a78bfa'][i]}, ${['#fbbf24','#f87171','#34d399','#818cf8','#c4b5fd'][i]})`,
            }} />
          ))}
        </div>
        <div>
          <div className="text-white font-bold text-sm tracking-widest leading-tight">VIRTUAL PIANO</div>
          <div className="text-[10px] tracking-[0.2em] font-medium"
            style={{ background: 'linear-gradient(to right, #a78bfa, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
          >ONLINE PIANIST</div>
        </div>
      </div>

      {/* Center: Controls */}
      <nav className="flex items-center gap-0.5 mx-auto">
        <ToolBtn icon={<SettingsIcon />} label="LABELS" active={showLabels} onClick={toggleLabels} />

        <div ref={volumeRef} className="relative">
          <ToolBtn icon={<SoundIcon muted={muted} />} label="SOUNDS" onClick={() => setShowVolume(!showVolume)} />
          {showVolume && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 rounded-xl p-4 shadow-2xl z-50 flex flex-col items-center gap-3 border border-white/10"
              style={{ background: 'linear-gradient(135deg, rgba(30,30,60,0.97), rgba(20,20,45,0.97))', backdropFilter: 'blur(20px)' }}
            >
              <input
                type="range" min="0" max="1" step="0.01" value={volume}
                onChange={handleVolumeChange}
                className="w-28 accent-violet-500" aria-label="Volume"
              />
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-gray-400 font-mono">{Math.round(volume * 100)}%</span>
                <button onClick={handleToggleMute}
                  className="text-[10px] text-violet-400 hover:text-violet-300 font-medium">
                  {muted ? 'UNMUTE' : 'MUTE'}
                </button>
              </div>
            </div>
          )}
        </div>

        <ToolBtn icon={<SustainIcon />} label="SUSTAIN" active={sustain} bold
          onClick={() => { setSustain(!sustain); engine.setSustain(!sustain); }} />

        <ToolBtn icon={<RecordIcon recording={isRecording} />} label="RECORD"
          active={isRecording} onClick={handleRecord} danger={isRecording} />

        <ToolBtn icon={theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          label={theme === 'dark' ? 'LIGHT' : 'DARK'} onClick={toggleTheme} />
      </nav>

      {/* Right: spacer */}
      <div className="w-44 flex-shrink-0" />
    </header>
  );
}

function ToolBtn({ icon, label, active, onClick, bold, danger }: {
  icon: React.ReactNode; label: string; active?: boolean;
  onClick: () => void; bold?: boolean; danger?: boolean;
}) {
  return (
    <button onClick={onClick}
      className="group relative flex flex-col items-center justify-center gap-1.5 px-4 py-2 rounded-xl transition-all duration-200 min-w-[68px]"
      style={{
        background: active
          ? danger
            ? 'linear-gradient(135deg, rgba(220,38,38,0.2), rgba(185,28,28,0.15))'
            : 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(99,102,241,0.15))'
          : 'transparent',
        boxShadow: active
          ? danger
            ? '0 0 20px rgba(220,38,38,0.15), inset 0 1px 0 rgba(255,255,255,0.05)'
            : '0 0 20px rgba(139,92,246,0.15), inset 0 1px 0 rgba(255,255,255,0.05)'
          : 'none',
        border: active ? '1px solid rgba(139,92,246,0.2)' : '1px solid transparent',
      }}
      aria-label={label}
    >
      <div className={`w-5 h-5 flex items-center justify-center transition-colors ${active ? (danger ? 'text-red-400' : 'text-violet-300') : 'text-gray-500 group-hover:text-gray-300'}`}>
        {icon}
      </div>
      <span className={`text-[9px] tracking-[0.15em] transition-colors ${bold ? 'font-bold' : 'font-semibold'} ${active ? (danger ? 'text-red-400' : 'text-violet-300') : 'text-gray-500 group-hover:text-gray-300'}`}>
        {label}
      </span>
    </button>
  );
}

/* ===== Inline SVG Icons ===== */

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-[18px] h-[18px]">
      <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
    </svg>
  );
}

function SoundIcon({ muted }: { muted: boolean }) {
  if (muted) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-[18px] h-[18px]">
        <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="22" y1="9" x2="17" y2="15" strokeLinecap="round" />
        <line x1="17" y1="9" x2="22" y2="15" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-[18px] h-[18px]">
      <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" strokeLinecap="round" />
    </svg>
  );
}

function SustainIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-[18px] h-[18px]">
      <rect x="3" y="9" width="18" height="7" rx="2" />
      <path d="M7 9V6.5M17 9V6.5" strokeLinecap="round" />
    </svg>
  );
}

function RecordIcon({ recording }: { recording: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4.5" fill={recording ? '#ef4444' : 'currentColor'}
        className={recording ? 'animate-pulse' : ''} />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-[18px] h-[18px]">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-[18px] h-[18px]">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" strokeLinejoin="round" />
    </svg>
  );
}
