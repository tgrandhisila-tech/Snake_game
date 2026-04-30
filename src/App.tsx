/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { motion } from 'motion/react';
import { Music2, Play, Activity } from 'lucide-react';

interface Track {
  id: string;
  title: string;
  artist: string;
  duration: number;
  color: string;
}

const PLAYLIST: Track[] = [
  { id: '1', title: 'Neon Pulse', artist: 'AI Collective', duration: 222, color: '#22d3ee' },
  { id: '2', title: 'Cyber Glitch', artist: 'Algorythm', duration: 255, color: '#d946ef' },
  { id: '3', title: 'Deep Space', artist: 'Void.gen', duration: 178, color: '#818cf8' },
];

export default function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(5890);

  const currentTrack = PLAYLIST[currentTrackIndex];

  const handleScoreChange = (newScore: number) => {
    setScore(newScore);
    if (newScore > highScore) setHighScore(newScore);
  };

  return (
    <div className="w-screen h-screen bg-[#020205] text-white font-sans overflow-hidden relative border-8 border-[#0a0a0f] flex flex-col">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 pointer-events-none opacity-40 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-900/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-fuchsia-900/20 blur-[120px] rounded-full"></div>
        <div className="absolute inset-0 bg-grid-pattern opacity-20"></div>
      </div>

      {/* Top Nav / Header */}
      <header className="relative z-10 flex items-center justify-between px-10 py-6 border-b border-white/5 bg-[#020205]/60 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-fuchsia-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.4)]">
            <Music2 className="text-black w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tighter italic uppercase">
            Synth<span className="text-cyan-400">Snake</span>
          </h1>
        </div>
        <div className="flex items-center gap-8">
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">Current Score</p>
            <p className="text-2xl font-mono font-bold text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
              {score.toString().padStart(6, '0')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">High Score</p>
            <p className="text-2xl font-mono font-bold text-fuchsia-500">
              {highScore.toString().padStart(6, '0')}
            </p>
          </div>
        </div>
      </header>

      <div className="flex-1 flex min-h-0 relative z-10 p-8 gap-8 overflow-hidden">
        {/* Sidebar: Music Library */}
        <aside className="w-72 flex flex-col gap-6 shrink-0 h-full overflow-hidden">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm h-full flex flex-col overflow-hidden">
            <h2 className="text-xs font-semibold text-white/50 uppercase tracking-[0.2em] mb-4 shrink-0">Neural Playlist</h2>
            <div className="flex flex-col gap-2 overflow-y-auto pr-2 custom-scrollbar">
              {PLAYLIST.map((track, index) => (
                <div 
                  key={track.id}
                  onClick={() => setCurrentTrackIndex(index)}
                  className={`group relative p-3 rounded-xl cursor-pointer border transition-all duration-300 ${
                    currentTrackIndex === index 
                    ? 'bg-cyan-500/10 border-cyan-500/30' 
                    : 'bg-transparent border-transparent hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded flex items-center justify-center transition-colors ${
                      currentTrackIndex === index ? 'bg-cyan-500' : 'bg-white/10 opacity-40'
                    }`}>
                      {currentTrackIndex === index && isPlaying ? (
                        <div className="flex gap-0.5 items-end h-4">
                          <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-1 bg-black" />
                          <motion.div animate={{ height: [8, 16, 8] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-1 bg-black" />
                          <motion.div animate={{ height: [6, 14, 6] }} transition={{ repeat: Infinity, duration: 0.7 }} className="w-1 bg-black" />
                        </div>
                      ) : (
                        <Play size={16} fill={currentTrackIndex === index ? "currentColor" : "none"} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-bold truncate ${currentTrackIndex === index ? 'text-cyan-400' : 'text-white'}`}>
                        {track.title}
                      </p>
                      <p className="text-[11px] text-white/40 truncate">
                        {track.artist} • {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Center: Snake Game Window */}
        <section className="flex-1 relative h-full flex items-center justify-center">
          <div className="w-full h-full bg-black/80 rounded-3xl border-2 border-cyan-500/20 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden flex items-center justify-center relative">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle,#00ffff_1px,transparent_1px)] bg-[size:20px_20px]" />
            <SnakeGame onScoreChange={handleScoreChange} currentScore={score} />
            
            {/* Overlay HUD */}
            <div className="absolute bottom-6 left-6 text-[10px] font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-2">
              <Activity size={12} className="animate-pulse" />
              System status: Optimal // Sync Active
            </div>
          </div>
        </section>
      </div>

      {/* Bottom: Music Controls */}
      <footer className="relative z-20 shrink-0 px-8 pb-8">
        <MusicPlayer 
          playlist={PLAYLIST} 
          currentTrackIndex={currentTrackIndex} 
          setCurrentTrackIndex={setCurrentTrackIndex}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
        />
      </footer>
    </div>
  );
}
