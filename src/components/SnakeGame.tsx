import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Play } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const MOVE_SPEED = 150;

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
  currentScore: number;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ onScoreChange, currentScore }) => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);

  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const generateFood = useCallback((currentSnake: { x: number; y: number }[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const onSnake = currentSnake.some(
        (segment) => segment.x === newFood?.x && segment.y === newFood?.y
      );
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setIsGameOver(false);
    setIsPaused(false);
    onScoreChange(0);
  };

  const moveSnake = useCallback(() => {
    if (isPaused || isGameOver) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      // Collision check with self
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        setIsPaused(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Food check
      if (newHead.x === food.x && newHead.y === food.y) {
        onScoreChange(currentScore + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, generateFood, isGameOver, isPaused, onScoreChange, currentScore]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
        case ' ': // Space to pause/play
          if (!isGameOver) setIsPaused((p) => !p);
          else resetGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, isGameOver]);

  useEffect(() => {
    if (!isPaused && !isGameOver) {
      gameLoopRef.current = setInterval(moveSnake, MOVE_SPEED);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isPaused, isGameOver, moveSnake]);

  return (
    <div 
      className="relative p-1 overflow-hidden z-10 select-none"
      style={{
        width: GRID_SIZE * 20 + 8,
        height: GRID_SIZE * 20 + 8,
        display: 'grid',
        gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
      }}
      id="game-board"
    >
      {/* Render Cells */}
      {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
        const x = i % GRID_SIZE;
        const y = Math.floor(i / GRID_SIZE);
        const isFood = food.x === x && food.y === y;
        const snakeIndex = snake.findIndex((s) => s.x === x && s.y === y);
        const isSnakeHead = snakeIndex === 0;
        const isSnakeBody = snakeIndex > 0;

        return (
          <div
            key={i}
            className={`w-5 h-5 rounded-[2px] transition-all duration-300 ${
              isSnakeHead 
                ? 'bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,1)] z-20 scale-110' 
                : isSnakeBody 
                ? 'bg-cyan-400/80 shadow-[0_0_8px_rgba(34,211,238,0.4)] z-10' 
                : isFood 
                ? 'bg-fuchsia-500 shadow-[0_0_20px_rgba(217,70,239,1)] animate-pulse rounded-full scale-75' 
                : 'bg-white/[0.02]'
            }`}
          />
        );
      })}

      {/* Overlay for State */}
      <AnimatePresence>
        {(isPaused || isGameOver) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#020205]/80 backdrop-blur-sm flex flex-col items-center justify-center z-30"
            id="game-overlay"
          >
            {isGameOver ? (
              <div className="flex flex-col items-center gap-4">
                <h2 className="text-4xl font-black text-fuchsia-500 uppercase tracking-tighter italic drop-shadow-[0_0_10px_rgba(217,70,239,0.8)]">
                  System Failure
                </h2>
                <button
                  onClick={resetGame}
                  className="mt-4 px-8 py-3 bg-white text-black font-black rounded-xl hover:bg-cyan-400 transition-all flex items-center gap-2 group shadow-xl active:scale-95 cursor-pointer uppercase tracking-widest text-xs"
                >
                  <RefreshCw size={18} className="group-hover:rotate-180 transition-transform duration-500" />
                  Reload Core
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-6">
                <div 
                  className="w-20 h-20 rounded-full border-2 border-cyan-500/40 flex items-center justify-center cursor-pointer hover:bg-cyan-500/10 transition-all group scale-110" 
                  onClick={() => setIsPaused(false)}
                >
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="w-16 h-16 rounded-full bg-cyan-500/20 flex items-center justify-center group-hover:bg-cyan-500/40"
                  >
                    <Play size={32} className="text-cyan-400 fill-cyan-400 ml-1" />
                  </motion.div>
                </div>
                <p className="text-white/40 font-mono text-[10px] uppercase tracking-[0.4em] animate-pulse">
                  System Idle. Press Space
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
