'use client';

import { useState } from 'react';
import { SONGS } from '@/data/songs';
import { Song } from '@/types/piano';
import { usePianoStore } from '@/store/piano-store';
import FallingNotes from '@/components/Piano/FallingNotes';

const DIFFICULTY_COLORS = {
  easy: 'bg-green-600/30 text-green-300',
  medium: 'bg-yellow-600/30 text-yellow-300',
  hard: 'bg-red-600/30 text-red-300',
};

export default function SongLibrary() {
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const { activeSongId, setActiveSongId } = usePianoStore();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="w-full max-w-2xl mx-auto mt-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-lg font-semibold text-gray-200 mb-2 hover:text-white transition-colors"
      >
        <span className={`transition-transform ${isOpen ? 'rotate-90' : ''}`}>▶</span>
        Song Library
      </button>

      {isOpen && (
        <div className="space-y-2">
          {SONGS.map((song) => (
            <div key={song.id}>
              <button
                onClick={() => {
                  setSelectedSong(selectedSong?.id === song.id ? null : song);
                  setActiveSongId(song.id);
                }}
                className={`w-full text-left flex items-center justify-between bg-white/5 hover:bg-white/10 rounded-lg px-4 py-3 transition-colors ${
                  selectedSong?.id === song.id ? 'ring-1 ring-violet-500' : ''
                }`}
              >
                <div>
                  <span className="text-gray-200 font-medium">{song.title}</span>
                  <span className="text-gray-500 text-sm ml-2">{song.artist}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${DIFFICULTY_COLORS[song.difficulty]}`}>
                    {song.difficulty}
                  </span>
                  <span className="text-gray-500 text-sm">{song.notes.length} notes</span>
                </div>
              </button>
              {selectedSong?.id === song.id && (
                <div className="mt-2 p-2 bg-gray-900/50 rounded-lg">
                  <FallingNotes
                    song={song}
                    onComplete={() => setActiveSongId(null)}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
