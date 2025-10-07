'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

// Define types for our game
type Position = {
  x: number;
  y: number;
};

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150; // milliseconds
const MIN_SPEED = 50; // minimum speed (higher number = slower)

export default function SnakeGame() {
  // Game state
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const directionRef = useRef(direction);
  const gameOverRef = useRef(gameOver);
  const isPausedRef = useRef(isPaused);
  const isPlayingRef = useRef(isPlaying);

  // Generate random food position
  const generateFood = useCallback((): Position => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };

    // Make sure food doesn't appear on snake
    const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    if (isOnSnake) {
      return generateFood();
    }

    return newFood;
  }, [snake]);

  // Initialize game
  const startGame = useCallback(() => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setGameOver(false);
    gameOverRef.current = false;
    setIsPaused(false);
    isPausedRef.current = false;
    setScore(0);
    setSpeed(INITIAL_SPEED);
    setFood(generateFood());
    setIsPlaying(true);
    isPlayingRef.current = true;
  }, [generateFood]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlayingRef.current) return;

      // Pause/unpause with spacebar
      if (e.key === ' ') {
        const newPausedState = !isPausedRef.current;
        setIsPaused(newPausedState);
        isPausedRef.current = newPausedState;
        return;
      }

      if (isPausedRef.current || gameOverRef.current) return;

      // Set direction based on key pressed (WASD and arrow keys)
      switch (e.key.toLowerCase()) {
        case 'arrowup':
        case 'w':
          if (directionRef.current !== 'DOWN') {
            setDirection('UP');
            directionRef.current = 'UP';
          }
          break;
        case 'arrowdown':
        case 's':
          if (directionRef.current !== 'UP') {
            setDirection('DOWN');
            directionRef.current = 'DOWN';
          }
          break;
        case 'arrowleft':
        case 'a':
          if (directionRef.current !== 'RIGHT') {
            setDirection('LEFT');
            directionRef.current = 'LEFT';
          }
          break;
        case 'arrowright':
        case 'd':
          if (directionRef.current !== 'LEFT') {
            setDirection('RIGHT');
            directionRef.current = 'RIGHT';
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Game loop
  useEffect(() => {
    if (!isPlaying || isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };

        // Move head based on direction
        switch (directionRef.current) {
          case 'UP':
            head.y -= 1;
            break;
          case 'DOWN':
            head.y += 1;
            break;
          case 'LEFT':
            head.x -= 1;
            break;
          case 'RIGHT':
            head.x += 1;
            break;
        }

        // Check for collision with walls
        if (
          head.x < 0 || 
          head.x >= GRID_SIZE || 
          head.y < 0 || 
          head.y >= GRID_SIZE
        ) {
          setGameOver(true);
          gameOverRef.current = true;
          setIsPlaying(false);
          isPlayingRef.current = false;
          return prevSnake;
        }

        // Check for collision with self
        if (prevSnake.some((segment, index) => index > 0 && segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          gameOverRef.current = true;
          setIsPlaying(false);
          isPlayingRef.current = false;
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Check if snake ate food
        if (head.x === food.x && head.y === food.y) {
          setFood(generateFood());
          setScore(prev => prev + 10);
          
          // Increase speed as score increases (up to a limit)
          if (speed > MIN_SPEED) {
            setSpeed(prev => Math.max(MIN_SPEED, prev - 2));
          }
        } else {
          // Remove tail if no food was eaten
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, speed);
    return () => clearInterval(gameInterval);
  }, [food, generateFood, isPlaying, isPaused, gameOver, speed]);

  // Update refs when state changes
  useEffect(() => {
    directionRef.current = direction;
    gameOverRef.current = gameOver;
    isPausedRef.current = isPaused;
    isPlayingRef.current = isPlaying;
  }, [direction, gameOver, isPaused, isPlaying]);

  // Initialize food position on first render
  useEffect(() => {
    setFood(generateFood());
  }, [generateFood]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white p-4">
      <h1 className="text-4xl font-bold mb-2 text-green-400">Snake Game</h1>
      <p className="text-lg mb-6">Use WASD or Arrow Keys to move | Space to pause</p>
      
      <div className="flex items-center justify-between w-full max-w-md mb-4">
        <div className="text-xl font-semibold">Score: <span className="text-yellow-400">{score}</span></div>
        <div className="flex space-x-2">
          {!isPlaying ? (
            <button
              onClick={startGame}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition-colors"
            >
              {gameOver ? 'Play Again' : 'Start Game'}
            </button>
          ) : (
            <button
              onClick={() => {
                const newPausedState = !isPaused;
                setIsPaused(newPausedState);
                isPausedRef.current = newPausedState;
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors"
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
          )}
        </div>
      </div>

      {/* Game Board */}
      <div 
        className="relative grid bg-gray-800 border-4 border-gray-700 rounded-lg overflow-hidden"
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
          width: `${GRID_SIZE * CELL_SIZE}px`,
          height: `${GRID_SIZE * CELL_SIZE}px`,
        }}
      >
        {/* Render game grid */}
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
          const x = index % GRID_SIZE;
          const y = Math.floor(index / GRID_SIZE);
          const isSnake = snake.some(segment => segment.x === x && segment.y === y);
          const isHead = snake[0]?.x === x && snake[0]?.y === y;
          const isFood = food.x === x && food.y === y;

          return (
            <div
              key={index}
              className={`border border-gray-700 ${
                isFood 
                  ? 'bg-red-500' 
                  : isHead
                    ? 'bg-green-400'
                    : isSnake 
                      ? 'bg-green-600' 
                      : 'bg-gray-800'
              }`}
            />
          );
        })}
        
        {/* Game Over Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center">
            <div className="text-center p-4">
              <h2 className="text-2xl font-bold text-red-500 mb-2">Game Over!</h2>
              <p className="text-xl mb-4">Final Score: <span className="text-yellow-400">{score}</span></p>
              <button
                onClick={startGame}
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
        
        {/* Pause Overlay */}
        {isPaused && isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-yellow-400">PAUSED</h2>
              <p className="mt-2">Press Resume to continue</p>
            </div>
          </div>
        )}
      </div>
      
      {/* Mobile Controls */}
      <div className="mt-8 grid grid-cols-3 gap-2 max-w-[200px] md:hidden">
        <div></div>
        <button
          onClick={() => !isPaused && !gameOver && directionRef.current !== 'DOWN' && setDirection('UP')}
          className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded"
          aria-label="Move Up"
        >
          ↑
        </button>
        <div></div>
        
        <button
          onClick={() => !isPaused && !gameOver && directionRef.current !== 'RIGHT' && setDirection('LEFT')}
          className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded"
          aria-label="Move Left"
        >
          ←
        </button>
        <div></div>
        <button
          onClick={() => !isPaused && !gameOver && directionRef.current !== 'LEFT' && setDirection('RIGHT')}
          className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded"
          aria-label="Move Right"
        >
          →
        </button>
        
        <div></div>
        <button
          onClick={() => !isPaused && !gameOver && directionRef.current !== 'UP' && setDirection('DOWN')}
          className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded"
          aria-label="Move Down"
        >
          ↓
        </button>
        <div></div>
      </div>
    </div>
  );
}