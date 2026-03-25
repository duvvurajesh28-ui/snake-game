import React, { useState, useRef, useEffect } from 'react';

const TRACKS = [
  { id: 1, title: 'SYS.AUDIO.01', artist: 'UNKNOWN_ENTITY', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'MEM.LEAK.WAV', artist: 'CORRUPTED_SECTOR', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'NULL_POINTER', artist: 'VOID_PROTOCOL', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleEnded = () => {
    playNext();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const bounds = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - bounds.left;
    const percentage = x / bounds.width;
    if (audioRef.current) {
      audioRef.current.currentTime = percentage * audioRef.current.duration;
      setProgress(percentage * 100);
    }
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-8 font-digital text-2xl">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {/* Track Info */}
      <div className="flex flex-col w-full md:w-1/3 border-l-4 border-neon-pink pl-4">
        <span className="text-neon-cyan uppercase glitch-effect">AUDIO_STREAM // ACTIVE</span>
        <span className="text-white truncate">FILE: {currentTrack.title}</span>
        <span className="text-neon-green truncate">SRC: {currentTrack.artist}</span>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-4 w-full md:w-1/3">
        <div className="flex items-center gap-8">
          <button onClick={playPrev} className="text-neon-cyan hover:text-white transition-colors hover:glitch-effect">
            [PREV]
          </button>
          <button
            onClick={togglePlay}
            className="text-neon-pink hover:text-white transition-colors text-3xl hover:glitch-effect"
          >
            {isPlaying ? '[PAUSE]' : '[EXECUTE]'}
          </button>
          <button onClick={playNext} className="text-neon-cyan hover:text-white transition-colors hover:glitch-effect">
            [NEXT]
          </button>
        </div>
        {/* Progress Bar */}
        <div
          className="w-full h-4 bg-gray-900 border-2 border-neon-cyan cursor-pointer relative"
          onClick={handleProgressClick}
        >
          <div
            className="absolute top-0 left-0 h-full bg-neon-pink"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Extra */}
      <div className="hidden md:flex flex-col items-end w-full md:w-1/3 border-r-4 border-neon-green pr-4">
        <span className="text-neon-pink uppercase">STATUS: {isPlaying ? 'STREAMING' : 'IDLE'}</span>
        <span className="text-neon-cyan">VOL: 100%</span>
        <span className="text-white glitch-effect">NO_SIGNAL_DETECTED</span>
      </div>
    </div>
  );
}
