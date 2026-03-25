/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const handleScoreChange = (newScore: number) => {
    setScore(newScore);
    if (newScore > highScore) setHighScore(newScore);
  };

  return (
    <div className="min-h-screen flex flex-col font-digital selection:bg-neon-pink selection:text-black bg-black text-white relative">
      <div className="static-noise"></div>
      <div className="scanlines"></div>

      {/* Header */}
      <header className="p-4 flex justify-between items-end border-b-4 border-neon-cyan bg-black z-10 tear">
        <div className="flex flex-col">
          <span className="text-xl text-neon-pink tracking-widest uppercase">SYS.ID: 0x00F9</span>
          <h1 className="text-4xl md:text-6xl font-pixel tracking-tighter uppercase neon-text-cyan mt-2 glitch-effect">
            NEON_SNAKE.EXE
          </h1>
        </div>
        <div className="flex gap-8 text-2xl">
          <div className="flex flex-col items-end">
            <span className="text-xl text-neon-cyan uppercase tracking-widest">DATA_COLLECTED</span>
            <span className="text-neon-green neon-text-green font-digital text-6xl glitch-effect">{score}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xl text-neon-cyan uppercase tracking-widest">MAX_CAPACITY</span>
            <span className="text-neon-pink neon-text-pink font-digital text-6xl glitch-effect">{highScore}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center relative p-4 overflow-hidden">
        <div className="absolute inset-0 bg-black -z-10" />
        <div className="absolute inset-0 opacity-40 bg-[linear-gradient(rgba(0,255,255,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(255,0,255,0.3)_1px,transparent_1px)] bg-[size:30px_30px] -z-10" />

        <div className="tear border-4 border-neon-pink p-1 bg-black shadow-[0_0_30px_#ff00ff]">
          <SnakeGame onScoreChange={handleScoreChange} />
        </div>
      </main>

      {/* Footer / Music Player */}
      <footer className="border-t-4 border-neon-green bg-black p-4 z-10 tear">
        <MusicPlayer />
      </footer>
    </div>
  );
}
