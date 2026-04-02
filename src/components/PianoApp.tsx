'use client';

import dynamic from 'next/dynamic';
import ErrorBoundary from '@/components/UI/ErrorBoundary';
import Toolbar from '@/components/UI/Toolbar';
import ThemeSync from '@/components/UI/ThemeSync';

const Piano = dynamic(() => import('@/components/Piano/Piano'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center flex-1 bg-[#0d0d1a]">
      <div className="text-gray-500 animate-pulse text-sm">Loading piano...</div>
    </div>
  ),
});

const RecordingsList = dynamic(() => import('@/components/UI/RecordingsList'), { ssr: false });
const SongLibrary = dynamic(() => import('@/components/UI/SongLibrary'), { ssr: false });

export default function PianoApp() {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <ThemeSync />
      <Toolbar />

      <ErrorBoundary>
        <Piano />
      </ErrorBoundary>

      {/* Bottom bar with recordings and songs */}
      <div className="absolute bottom-0 left-0 right-0 z-40 pointer-events-none">
        <div className="pointer-events-auto max-h-[30vh] overflow-y-auto bg-[#1a1a2e]/95 backdrop-blur">
          <RecordingsList />
        </div>
      </div>
    </div>
  );
}
