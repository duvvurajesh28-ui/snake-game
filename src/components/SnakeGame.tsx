import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const CANVAS_SIZE = 400;
const GRID_SIZE = 20;
const TILE_COUNT = CANVAS_SIZE / GRID_SIZE;
const INITIAL_SPEED = 10;

type Point = { x: number; y: number };

export default function SnakeGame({ onScoreChange }: { onScoreChange: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const snake = useRef<Point[]>([{ x: 10, y: 10 }]);
  const food = useRef<Point>({ x: 15, y: 15 });
  const velocity = useRef<Point>({ x: 0, y: 0 });
  const nextVelocity = useRef<Point>({ x: 0, y: 0 });
  const score = useRef(0);
  const speed = useRef(INITIAL_SPEED);

  const requestRef = useRef<number>(0);
  const lastRenderTime = useRef<number>(0);

  const resetGame = () => {
    snake.current = [{ x: 10, y: 10 }];
    food.current = { x: Math.floor(Math.random() * TILE_COUNT), y: Math.floor(Math.random() * TILE_COUNT) };
    velocity.current = { x: 0, y: 0 };
    nextVelocity.current = { x: 0, y: 0 };
    score.current = 0;
    speed.current = INITIAL_SPEED;
    setGameOver(false);
    setHasStarted(false);
    onScoreChange(0);
  };

  const checkCollision = (head: Point) => {
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) return true;
    for (let i = 1; i < snake.current.length; i++) {
      if (head.x === snake.current[i].x && head.y === snake.current[i].y) return true;
    }
    return false;
  };

  const gameLoop = (time: number) => {
    requestRef.current = requestAnimationFrame(gameLoop);

    const secondsSinceLastRender = (time - lastRenderTime.current) / 1000;
    if (secondsSinceLastRender < 1 / speed.current) return;

    lastRenderTime.current = time;

    if (gameOver || isPaused || !hasStarted) {
      draw();
      return;
    }

    velocity.current = nextVelocity.current;

    const head = { ...snake.current[0] };
    head.x += velocity.current.x;
    head.y += velocity.current.y;

    if (checkCollision(head)) {
      setGameOver(true);
      return;
    }

    snake.current.unshift(head);

    if (head.x === food.current.x && head.y === food.current.y) {
      score.current += 10;
      speed.current = Math.min(INITIAL_SPEED + Math.floor(score.current / 50), 25);
      onScoreChange(score.current);
      food.current = {
        x: Math.floor(Math.random() * TILE_COUNT),
        y: Math.floor(Math.random() * TILE_COUNT),
      };
    } else {
      snake.current.pop();
    }

    draw();
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw Grid
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= CANVAS_SIZE; i += GRID_SIZE) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, CANVAS_SIZE); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(CANVAS_SIZE, i); ctx.stroke();
    }

    // Draw Food (Cyan)
    ctx.fillStyle = '#00ffff';
    ctx.fillRect(food.current.x * GRID_SIZE, food.current.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);

    // Draw Snake (Magenta)
    snake.current.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#ffffff' : '#ff00ff';
      ctx.fillRect(segment.x * GRID_SIZE, segment.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
    });
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameOver, isPaused, hasStarted]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (gameOver) {
        if (e.key === 'Enter' || e.key === ' ') resetGame();
        return;
      }

      if (e.key === ' ' || e.key === 'Escape') {
        setIsPaused(p => !p);
        return;
      }

      if (!hasStarted && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
        setHasStarted(true);
      }

      const { x, y } = velocity.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y === 0) nextVelocity.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y === 0) nextVelocity.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x === 0) nextVelocity.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x === 0) nextVelocity.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, hasStarted]);

  return (
    <div className="relative bg-black overflow-hidden">
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        className="block glitch-effect"
      />

      <AnimatePresence>
        {!hasStarted && !gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/80"
          >
            <p className="text-neon-cyan neon-text-cyan font-pixel text-xl mb-4 glitch-effect">AWAITING_INPUT //</p>
            <p className="text-neon-pink text-xl">INITIATE_SEQUENCE: [ARROWS]</p>
          </motion.div>
        )}

        {isPaused && hasStarted && !gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/80"
          >
            <p className="text-neon-pink neon-text-pink font-pixel text-2xl tracking-widest glitch-effect">SYS.HALT</p>
            <p className="text-neon-cyan text-xl mt-4">OVERRIDE: [SPACE]</p>
          </motion.div>
        )}

        {gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/90"
          >
            <h2 className="text-4xl font-pixel text-red-500 mb-4 glitch-effect" style={{ textShadow: '4px 0 0 #00ffff, -4px 0 0 #ff00ff' }}>CRITICAL_FAILURE</h2>
            <p className="text-2xl text-white mb-8 font-digital">DATA_FRAGMENTS: <span className="text-neon-green neon-text-green">{score.current}</span></p>
            <button
              onClick={resetGame}
              className="px-8 py-4 border-4 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all font-pixel uppercase tracking-widest text-xl"
            >
              REBOOT
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
