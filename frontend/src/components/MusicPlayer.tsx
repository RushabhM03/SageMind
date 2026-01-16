/* eslint-disable react-hooks/exhaustive-deps */
// src/components/CalmMusicCard.tsx - SLIMMER VERSION
import { useState, useRef, useEffect } from 'react';
import { Music, Pause, Volume2, SkipForward, Play } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CalmMusicCard() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [volume, setVolume] = useState(0.25);
  const audioRef = useRef<HTMLAudioElement>(null);

  const calmTracks = [
    { title: 'Soft Piano', src: '/audio/piano-background-music-soft-456184.mp3' },
    { title: 'Ocean Waves', src: '/audio/ocean-wave-loops-377890.mp3' },
    { title: 'Forest Rain', src: '/audio/ambient-forest-rain-375365.mp3' }
  ];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.src = calmTracks[currentTrack].src;
      audioRef.current.volume = volume;
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      }
    }
  }, [currentTrack, volume]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.volume = volume;
      audio.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  const nextTrack = () => {
    const nextIndex = (currentTrack + 1) % calmTracks.length;
    setCurrentTrack(nextIndex);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-emerald-50 via-blue-50 to-purple-50 backdrop-blur-xl rounded-2xl p-4 shadow-xl border border-white/50 max-h-28" // ✅ SLIMMER
    >
      {/* Compact Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-r from-emerald-400 to-blue-400 rounded-lg shadow-md"> {/* Smaller */}
            <Music className="w-4 h-4 text-white" />
          </div>
          <div>
            <h4 className="font-bold text-sm bg-gradient-to-r from-gray-900 to-emerald-800 bg-clip-text text-transparent">
              Calm Music
            </h4>
            <p className="text-xs text-gray-600">Therapy sounds</p>
          </div>
        </div>
        <div className="text-xs font-semibold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
          {isPlaying ? '♪ Live' : '♪'}
        </div>
      </div>

      {/* Ultra-compact Controls - ONE ROW */}
      <div className="flex items-center gap-3 p-3 bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 shadow-sm">
        {/* Play/Pause */}
        <motion.button
          onClick={togglePlay}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-2.5 bg-gradient-to-r from-emerald-500 to-blue-500 text-white rounded-lg shadow-md hover:from-emerald-600 hover:shadow-lg transition-all w-12 h-12 flex items-center justify-center"
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </motion.button>

        {/* Next */}
        <motion.button
          onClick={nextTrack}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-2.5 bg-white rounded-lg shadow-sm border hover:shadow-md hover:border-emerald-300 w-12 h-12 flex items-center justify-center"
        >
          <SkipForward className="w-5 h-5 text-gray-700" />
        </motion.button>

        {/* Track Name + Volume */}
        <div className="flex-1 flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-900 truncate max-w-[120px]">
            {calmTracks[currentTrack].title}
          </span>
          <div className="flex items-center gap-1">
            <Volume2 className="w-3.5 h-3.5 text-gray-500" />
            <input
              type="range"
              min="0" max="1" step="0.1"
              value={volume}
              onChange={handleVolumeChange}
              className="w-16 h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-600"
            />
            <span className="text-xs text-gray-500 w-6 text-right">
              {(volume * 100).toFixed(0)}%
            </span>
          </div>
        </div>
      </div>

      <audio ref={audioRef} loop preload="metadata" className="hidden" />
    </motion.div>
  );
}
