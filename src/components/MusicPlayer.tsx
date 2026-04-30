import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, Volume2 } from 'lucide-react';

interface Track {
  id: string;
  title: string;
  artist: string;
  duration: number;
  color: string;
}

interface MusicPlayerProps {
  playlist: Track[];
  currentTrackIndex: number;
  setCurrentTrackIndex: (index: number) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  playlist,
  currentTrackIndex,
  setCurrentTrackIndex,
  isPlaying,
  setIsPlaying,
}) => {
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(70);

  const currentTrack = playlist[currentTrackIndex];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= currentTrack.duration) {
            handleNext();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    setCurrentTime(0);
  }, [currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((currentTrackIndex + 1) % playlist.length);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((currentTrackIndex - 1 + playlist.length) % playlist.length);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent = (currentTime / currentTrack.duration) * 100;

  return (
    <div className="bg-white/[0.03] border border-white/10 backdrop-blur-xl rounded-3xl p-6 flex items-center justify-between shadow-2xl relative overflow-hidden" id="music-footer">
      {/* Tiny light glow */}
      <motion.div 
        animate={{ backgroundColor: currentTrack.color }}
        className="absolute -top-10 -left-10 w-32 h-32 opacity-10 rounded-full blur-2xl pointer-events-none transition-colors duration-1000" 
      />

      {/* Now Playing Mini */}
      <div className="flex items-center gap-4 w-1/3 z-10">
        <div className="w-14 h-14 rounded-xl bg-gradient-to-tr from-slate-900 to-black border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
          <motion.div 
            animate={{ rotate: isPlaying ? 360 : 0 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className={`w-8 h-8 rounded-full border-2 border-transparent transition-colors duration-1000`}
            style={{ borderTopColor: currentTrack.color, borderRightColor: `${currentTrack.color}66` }}
          />
        </div>
        <div className="min-w-0">
          <p className="font-bold text-sm leading-none mb-1 truncate">{currentTrack.title}</p>
          <p className="text-xs text-white/40 truncate">Playing from: {currentTrack.artist}</p>
        </div>
      </div>

      {/* Player Controls */}
      <div className="flex flex-col items-center gap-3 w-1/3 z-10">
        <div className="flex items-center gap-8">
          <button onClick={handlePrev} className="text-white/60 hover:text-white transition-colors cursor-pointer active:scale-95">
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button 
            onClick={togglePlay}
            className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} className="translate-x-0.5" fill="currentColor" />}
          </button>
          <button onClick={handleNext} className="text-white/60 hover:text-white transition-colors cursor-pointer active:scale-95">
            <SkipForward size={20} fill="currentColor" />
          </button>
        </div>
        <div className="w-full flex items-center gap-3">
          <span className="text-[10px] text-white/40 font-mono w-8 text-right">{formatTime(currentTime)}</span>
          <div className="flex-1 h-1 bg-white/10 rounded-full relative overflow-visible group cursor-pointer">
            <motion.div 
              className="absolute left-0 top-0 h-full rounded-full transition-colors duration-1000"
              animate={{ 
                width: `${progressPercent}%`,
                backgroundColor: currentTrack.color,
                boxShadow: `0 0 10px ${currentTrack.color}`
              }}
            />
            <motion.div 
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              animate={{ left: `${progressPercent}%` }}
            />
          </div>
          <span className="text-[10px] text-white/40 font-mono w-8">{formatTime(currentTrack.duration)}</span>
        </div>
      </div>

      {/* Volume/Extra */}
      <div className="flex items-center justify-end gap-6 w-1/3 z-10">
        <div className="flex items-center gap-3">
          <Volume2 size={18} className="text-white/40" />
          <div className="w-24 h-1 bg-white/10 rounded-full relative cursor-pointer group">
            <div className="absolute left-0 top-0 h-full bg-white/60 rounded-full w-3/4 group-hover:bg-white transition-colors" />
          </div>
        </div>
        <button className="px-4 py-2 border border-white/10 rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-white/5 transition-colors cursor-pointer">
          Fullscreen
        </button>
      </div>
    </div>
  );
};
