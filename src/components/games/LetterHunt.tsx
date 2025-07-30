import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Target, Zap, Clock, Eye, Star, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

const LetterHunt = ({ onBack, onStatsUpdate }) => {
  const [gameState, setGameState] = useState("ready"); // ready, playing, gameOver
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentTarget, setCurrentTarget] = useState("");
  const [foundLetters, setFoundLetters] = useState(new Set());
  const [grid, setGrid] = useState([]);
  const [targetPositions, setTargetPositions] = useState([]);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [totalFound, setTotalFound] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [highlightedCells, setHighlightedCells] = useState(new Set());
  const [particles, setParticles] = useState([]);
  const [celebrationMode, setCelebrationMode] = useState(false);

  const inputRef = useRef(null);
  const audioContextRef = useRef(null);
  const gameLoopRef = useRef(null);

  const GRID_SIZE = 12;
  const GAME_DURATION = 90; // seconds

  // Initialize audio context
  useEffect(() => {
    try {
      audioContextRef.current = new (window.AudioContext ||
        window.webkitAudioContext)();
    } catch (error) {
      console.log("Web Audio API not supported");
    }
  }, []);

  // Sound effects
  const playSuccessSound = (frequency = 800, duration = 150) => {
    if (!audioContextRef.current) return;

    const oscillator = audioContextRef.current.createOscillator();
    const gainNode = audioContextRef.current.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContextRef.current.destination);

    oscillator.frequency.setValueAtTime(
      frequency,
      audioContextRef.current.currentTime
    );
    oscillator.frequency.exponentialRampToValueAtTime(
      frequency * 1.4,
      audioContextRef.current.currentTime + duration / 1000
    );

    gainNode.gain.setValueAtTime(0.12, audioContextRef.current.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContextRef.current.currentTime + duration / 1000
    );

    oscillator.start(audioContextRef.current.currentTime);
    oscillator.stop(audioContextRef.current.currentTime + duration / 1000);
  };

  const playFindSound = (comboLevel) => {
    const baseFreq = 600 + comboLevel * 80;
    playSuccessSound(baseFreq, 200);
  };

  const playCompletionSound = () => {
    if (!audioContextRef.current) return;

    const frequencies = [523, 659, 784, 1047];
    frequencies.forEach((freq, index) => {
      setTimeout(() => playSuccessSound(freq, 300), index * 120);
    });
  };

  // Generate random grid
  const generateGrid = () => {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const newGrid = [];
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
      newGrid.push(letters[Math.floor(Math.random() * letters.length)]);
    }
    return newGrid;
  };

  // Generate target letter/pattern
  const generateTarget = (difficulty = 1) => {
    const commonLetters = ["A", "E", "I", "O", "U", "R", "S", "T", "L", "N"];
    const allLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    if (difficulty === 1) {
      // Single common letter
      return commonLetters[Math.floor(Math.random() * commonLetters.length)];
    } else if (difficulty === 2) {
      // Single any letter
      return allLetters[Math.floor(Math.random() * allLetters.length)];
    } else {
      // Two letter pattern
      const letter1 = allLetters[Math.floor(Math.random() * allLetters.length)];
      const letter2 = allLetters[Math.floor(Math.random() * allLetters.length)];
      return letter1 + letter2;
    }
  };

  // Find target positions in grid
  const findTargetPositions = (gridArray, target) => {
    const positions = [];
    if (target.length === 1) {
      // Single letter
      gridArray.forEach((letter, index) => {
        if (letter === target) {
          positions.push(index);
        }
      });
    } else if (target.length === 2) {
      // Two letter pattern (horizontal and vertical)
      for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
          const index = i * GRID_SIZE + j;
          // Horizontal
          if (j < GRID_SIZE - 1) {
            const horizontalPattern = gridArray[index] + gridArray[index + 1];
            if (horizontalPattern === target) {
              positions.push([index, index + 1]);
            }
          }
          // Vertical
          if (i < GRID_SIZE - 1) {
            const verticalPattern =
              gridArray[index] + gridArray[index + GRID_SIZE];
            if (verticalPattern === target) {
              positions.push([index, index + GRID_SIZE]);
            }
          }
        }
      }
    }
    return positions;
  };

  // Create particle effect
  const createParticle = (x, y) => {
    const particle = {
      id: Date.now() + Math.random(),
      x: x + Math.random() * 40 - 20,
      y: y + Math.random() * 40 - 20,
      color: "#10B981",
    };

    setParticles((prev) => [...prev, particle]);

    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== particle.id));
    }, 1000);
  };

  // Start game
  const startGame = () => {
    setGameState("playing");
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setCombo(0);
    setMaxCombo(0);
    setTotalFound(0);
    setFoundLetters(new Set());
    setHighlightedCells(new Set());
    setUserInput("");

    const newGrid = generateGrid();
    setGrid(newGrid);

    const target = generateTarget(1);
    setCurrentTarget(target);
    setTargetPositions(findTargetPositions(newGrid, target));

    inputRef.current?.focus();

    // Start timer
    gameLoopRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // End game
  const endGame = () => {
    setGameState("gameOver");
    clearInterval(gameLoopRef.current);
    setCelebrationMode(true);
    playCompletionSound();

    // Award XP
    const xpGained = Math.round(score * 2 + maxCombo * 5 + totalFound * 3);

    onStatsUpdate((prev) => ({
      ...prev,
      xp: prev.xp + xpGained,
      totalGames: prev.totalGames + 1,
      totalWords: prev.totalWords + totalFound,
    }));

    setTimeout(() => setCelebrationMode(false), 3000);
  };

  // Handle input
  const handleInputChange = (e) => {
    const input = e.target.value.toUpperCase();
    setUserInput(input);

    if (input === currentTarget) {
      // Found the target!
      const points = currentTarget.length === 1 ? 10 : 20;
      const comboBonus = combo * 2;
      const timeBonus = Math.floor(timeLeft / 10);

      setScore((prev) => prev + points + comboBonus + timeBonus);
      setCombo((prev) => prev + 1);
      setMaxCombo((prev) => Math.max(prev, combo + 1));
      setTotalFound((prev) => prev + 1);

      // Highlight found positions
      const newHighlighted = new Set(highlightedCells);
      targetPositions.forEach((pos) => {
        if (Array.isArray(pos)) {
          pos.forEach((p) => newHighlighted.add(p));
        } else {
          newHighlighted.add(pos);
        }
      });
      setHighlightedCells(newHighlighted);

      // Play sound and create particles
      playFindSound(combo + 1);

      // Create particles at multiple positions
      targetPositions.slice(0, 3).forEach((pos, index) => {
        setTimeout(() => {
          const cellIndex = Array.isArray(pos) ? pos[0] : pos;
          const row = Math.floor(cellIndex / GRID_SIZE);
          const col = cellIndex % GRID_SIZE;
          createParticle(300 + col * 35, 200 + row * 35);
        }, index * 100);
      });

      // Generate new target
      setUserInput("");
      const difficulty = totalFound < 5 ? 1 : totalFound < 15 ? 2 : 3;
      const newTarget = generateTarget(difficulty);
      setCurrentTarget(newTarget);
      setTargetPositions(findTargetPositions(grid, newTarget));
    } else if (!currentTarget.startsWith(input)) {
      // Wrong input
      setCombo(0);
      setUserInput("");
    }
  };

  useEffect(() => {
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, []);

  const progress = ((GAME_DURATION - timeLeft) / GAME_DURATION) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Floating Particles */}
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="fixed w-3 h-3 rounded-full animate-ping pointer-events-none z-50"
            style={{
              left: particle.x,
              top: particle.y,
              backgroundColor: particle.color,
              animation: "float-up 1s ease-out forwards",
            }}
          />
        ))}

        {/* Celebration Overlay */}
        {celebrationMode && (
          <div className="fixed inset-0 bg-gradient-to-r from-green-400/20 via-blue-400/20 to-purple-400/20 animate-pulse pointer-events-none z-40" />
        )}

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            onClick={onBack}
            variant="outline"
            size="icon"
            className="bg-white/10 border-white/20 text-white hover:bg-white/20 transition-all hover:scale-110"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-3xl font-bold">🎯 Letter Hunt</h1>
        </div>

        {gameState === "ready" && (
          <Card className="bg-white/5 backdrop-blur border-white/20">
            <CardContent className="p-8 text-center">
              <div className="text-6xl mb-4">🔍</div>
              <h2 className="text-3xl font-bold mb-4">Ready to Hunt?</h2>
              <p className="text-xl text-blue-200 mb-8">
                Find and type the target letters in the grid as fast as
                possible!
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white/5 p-4 rounded-lg">
                  <Eye className="w-8 h-8 mx-auto mb-2 text-blue-400" />
                  <h3 className="font-bold text-white mb-2">
                    Spot the Letters
                  </h3>
                  <p className="text-blue-200 text-sm">
                    Look for the target letter or pattern in the grid
                  </p>
                </div>
                <div className="bg-white/5 p-4 rounded-lg">
                  <Zap className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
                  <h3 className="font-bold text-white mb-2">Type Fast</h3>
                  <p className="text-blue-200 text-sm">
                    Speed and combos multiply your score
                  </p>
                </div>
                <div className="bg-white/5 p-4 rounded-lg">
                  <Target className="w-8 h-8 mx-auto mb-2 text-green-400" />
                  <h3 className="font-bold text-white mb-2">Build Combos</h3>
                  <p className="text-blue-200 text-sm">
                    Consecutive finds increase bonus points
                  </p>
                </div>
              </div>

              <Button
                onClick={startGame}
                size="lg"
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
              >
                Start Hunting!
              </Button>
            </CardContent>
          </Card>
        )}

        {(gameState === "playing" || gameState === "gameOver") && (
          <>
            {/* Game Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="p-4 text-center">
                  <Target className="w-6 h-6 mx-auto mb-2 text-yellow-400" />
                  <div className="text-2xl font-bold">{score}</div>
                  <div className="text-sm text-blue-200">Score</div>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="p-4 text-center">
                  <Clock className="w-6 h-6 mx-auto mb-2 text-red-400" />
                  <div className="text-2xl font-bold">{timeLeft}s</div>
                  <div className="text-sm text-blue-200">Time Left</div>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="p-4 text-center">
                  <Zap className="w-6 h-6 mx-auto mb-2 text-purple-400" />
                  <div className="text-2xl font-bold">{combo}</div>
                  <div className="text-sm text-blue-200">Combo</div>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="p-4 text-center">
                  <Eye className="w-6 h-6 mx-auto mb-2 text-green-400" />
                  <div className="text-2xl font-bold">{totalFound}</div>
                  <div className="text-sm text-blue-200">Found</div>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="p-4 text-center">
                  <Star className="w-6 h-6 mx-auto mb-2 text-blue-400" />
                  <div className="text-2xl font-bold">{maxCombo}</div>
                  <div className="text-sm text-blue-200">Best</div>
                </CardContent>
              </Card>
            </div>

            {/* Progress Bar */}
            <Card className="mb-6 bg-white/10 backdrop-blur border-white/20">
              <CardContent className="p-4">
                <div className="flex justify-between text-sm text-blue-200 mb-2">
                  <span>Time Progress</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-3" />
              </CardContent>
            </Card>

            {/* Current Target */}
            <Card className="mb-6 bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border-yellow-500/50">
              <CardContent className="p-6 text-center">
                <h3 className="text-lg font-bold text-white mb-2">
                  Find This:
                </h3>
                <div className="text-6xl font-bold text-yellow-300 mb-2 font-mono tracking-wider">
                  {currentTarget}
                </div>
                <p className="text-yellow-200">
                  {currentTarget.length === 1
                    ? "Find this letter in the grid"
                    : "Find this letter pattern (horizontal or vertical)"}
                </p>
                <Badge className="mt-2 bg-yellow-500/20 text-yellow-300">
                  {targetPositions.length} available
                </Badge>
              </CardContent>
            </Card>

            {/* Letter Grid */}
            <Card className="mb-6 bg-white/5 backdrop-blur border-white/20">
              <CardContent className="p-6">
                <div className="grid grid-cols-12 gap-1 max-w-3xl mx-auto">
                  {grid.map((letter, index) => (
                    <div
                      key={index}
                      className={`
                        aspect-square flex items-center justify-center text-lg font-bold border rounded transition-all duration-200
                        ${
                          highlightedCells.has(index)
                            ? "bg-green-500/30 border-green-400 text-green-200 animate-pulse scale-110"
                            : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                        }
                      `}
                    >
                      {letter}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Input Area */}
            <Card className="mb-6 bg-white/10 backdrop-blur border-white/20">
              <CardContent className="p-6">
                <input
                  ref={inputRef}
                  type="text"
                  value={userInput}
                  onChange={handleInputChange}
                  className="w-full h-16 bg-black/30 border border-white/20 rounded-lg px-6 text-white text-2xl font-mono text-center focus:outline-none focus:ring-2 focus:ring-blue-400 uppercase"
                  placeholder="Type what you found..."
                  disabled={gameState === "gameOver"}
                  maxLength={currentTarget.length}
                />
                <div className="text-center mt-2 text-blue-200 text-sm">
                  Looking for:{" "}
                  <span className="font-mono font-bold text-yellow-300">
                    {currentTarget}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Combo Display */}
            {combo > 2 && gameState === "playing" && (
              <div className="fixed top-20 right-8 z-50">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 px-6 py-3 rounded-full border-2 border-purple-300 animate-bounce shadow-2xl">
                  <div className="text-xl font-bold text-white">
                    🔥 {combo} STREAK!
                  </div>
                </div>
              </div>
            )}

            {/* Game Over */}
            {gameState === "gameOver" && (
              <Card className="bg-gradient-to-r from-green-600 to-blue-600 border-green-500/50 animate-bounce">
                <CardHeader>
                  <CardTitle className="text-white text-2xl flex items-center gap-2">
                    <Trophy className="w-8 h-8 animate-spin" />
                    Hunt Complete! 🎉
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    <div className="animate-pulse">
                      <div className="text-3xl font-bold text-white">
                        {score}
                      </div>
                      <div className="text-green-100">Final Score</div>
                    </div>
                    <div className="animate-pulse">
                      <div className="text-3xl font-bold text-white">
                        {totalFound}
                      </div>
                      <div className="text-green-100">Letters Found</div>
                    </div>
                    <div className="animate-pulse">
                      <div className="text-3xl font-bold text-white">
                        {maxCombo}
                      </div>
                      <div className="text-green-100">Best Streak</div>
                    </div>
                    <div className="animate-pulse">
                      <div className="text-3xl font-bold text-white">
                        {Math.round(score * 2 + maxCombo * 5 + totalFound * 3)}
                      </div>
                      <div className="text-green-100">XP Earned</div>
                    </div>
                  </div>

                  <div className="mt-6 flex gap-4 justify-center">
                    <Button
                      onClick={startGame}
                      className="bg-white/20 hover:bg-white/30 text-white transition-all hover:scale-110"
                    >
                      Hunt Again
                    </Button>
                    <Button
                      onClick={onBack}
                      variant="outline"
                      className="border-white/50 text-white hover:bg-white/10 transition-all hover:scale-110"
                    >
                      Back to Menu
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* Instructions */}
        <Card className="mt-6 bg-white/5 backdrop-blur border-white/20">
          <CardContent className="p-4">
            <h3 className="text-lg font-bold mb-2">How to Play:</h3>
            <ul className="text-blue-200 space-y-1">
              <li>• Look for the target letter or pattern in the grid</li>
              <li>• Type exactly what you found to score points</li>
              <li>• Build streaks for bonus multipliers</li>
              <li>• Patterns can be horizontal or vertical</li>
              <li>• Speed matters - faster finds = higher scores!</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <style jsx>{`
        @keyframes float-up {
          0% {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translateY(-150px) scale(0);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default LetterHunt;
