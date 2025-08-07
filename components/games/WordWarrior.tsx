
import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Heart, Zap, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const WordWarrior = ({ onBack, onStatsUpdate }) => {
  const [gameState, setGameState] = useState('ready'); // ready, playing, gameOver
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [currentWord, setCurrentWord] = useState('');
  const [userInput, setUserInput] = useState('');
  const [fallingWords, setFallingWords] = useState([]);
  const [gameSpeed, setGameSpeed] = useState(1);
  const [combo, setCombo] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const inputRef = useRef(null);
  const gameLoopRef = useRef(null);
  const startTimeRef = useRef(null);

  const words = [
    'cat', 'dog', 'house', 'tree', 'water', 'fire', 'earth', 'wind',
    'light', 'dark', 'happy', 'quick', 'brown', 'jumps', 'over',
    'hello', 'world', 'code', 'type', 'fast', 'game', 'warrior',
    'speed', 'power', 'magic', 'sword', 'shield', 'brave', 'hero'
  ];

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setLives(3);
    setCombo(0);
    setTimeElapsed(0);
    setFallingWords([]);
    setGameSpeed(1);
    startTimeRef.current = Date.now();
    inputRef.current?.focus();
    
    // Start game loop
    gameLoopRef.current = setInterval(() => {
      // Add new words
      if (Math.random() < 0.3) {
        const newWord = {
          id: Date.now() + Math.random(),
          text: words[Math.floor(Math.random() * words.length)],
          x: Math.random() * 80 + 10,
          y: 0,
          speed: 1 + Math.random()
        };
        setFallingWords(prev => [...prev, newWord]);
      }

      // Update word positions
      setFallingWords(prev => 
        prev.map(word => ({
          ...word,
          y: word.y + word.speed * gameSpeed
        })).filter(word => {
          if (word.y > 100) {
            setLives(l => l - 1);
            return false;
          }
          return true;
        })
      );

      // Update time
      if (startTimeRef.current) {
        setTimeElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }

      // Increase difficulty
      setGameSpeed(prev => Math.min(prev + 0.001, 3));
    }, 50);
  };

  useEffect(() => {
    if (lives <= 0) {
      setGameState('gameOver');
      clearInterval(gameLoopRef.current);
      
      // Calculate stats
      const wpm = Math.round((score / 5) / (timeElapsed / 60));
      const xpGained = Math.round(score * 5 + combo * 10);
      
      onStatsUpdate(prev => ({
        ...prev,
        xp: prev.xp + xpGained,
        totalGames: prev.totalGames + 1,
        wpm: Math.max(prev.wpm, wpm),
        totalWords: prev.totalWords + Math.round(score / 5)
      }));
    }
  }, [lives, score, combo, timeElapsed, onStatsUpdate]);

  useEffect(() => {
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, []);

  const handleInputChange = (e) => {
    const input = e.target.value;
    setUserInput(input);

    // Check if input matches any falling word
    const matchedWord = fallingWords.find(word => word.text === input);
    if (matchedWord) {
      // Remove the matched word
      setFallingWords(prev => prev.filter(word => word.id !== matchedWord.id));
      setScore(prev => prev + matchedWord.text.length * 10);
      setCombo(prev => prev + 1);
      setUserInput('');
    }
  };

  const renderGame = () => (
    <div className="relative w-full h-96 bg-black/30 rounded-lg overflow-hidden border border-white/20">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 to-blue-900/20" />
      
      {/* Falling words */}
      {fallingWords.map(word => (
        <div
          key={word.id}
          className="absolute text-white font-bold text-lg bg-blue-600/80 px-3 py-1 rounded-full shadow-lg animate-pulse"
          style={{
            left: `${word.x}%`,
            top: `${word.y}%`,
            transform: 'translateX(-50%)'
          }}
        >
          {word.text}
        </div>
      ))}

      {/* Combo indicator */}
      {combo > 0 && (
        <div className="absolute top-4 right-4 text-yellow-400 font-bold text-xl">
          🔥 Combo x{combo}
        </div>
      )}

      {/* Game over overlay */}
      {gameState === 'gameOver' && (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-4">💀</div>
            <div className="text-xl font-bold text-white mb-2">Game Over!</div>
            <div className="text-lg text-blue-200">Final Score: {score}</div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button onClick={onBack} variant="outline" size="icon" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-3xl font-bold">⚔️ Word Warrior</h1>
        </div>

        {/* Game Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4 text-center">
              <Target className="w-6 h-6 mx-auto mb-2 text-yellow-400" />
              <div className="text-2xl font-bold">{score}</div>
              <div className="text-sm text-blue-200">Score</div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4 text-center">
              <Heart className="w-6 h-6 mx-auto mb-2 text-red-400" />
              <div className="text-2xl font-bold">{lives}</div>
              <div className="text-sm text-blue-200">Lives</div>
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
              <div className="text-xl font-bold">{timeElapsed}s</div>
              <div className="text-sm text-blue-200">Time</div>
            </CardContent>
          </Card>
        </div>

        {/* Game Area */}
        <Card className="mb-8 bg-white/5 backdrop-blur border-white/20">
          <CardContent className="p-6">
            {gameState === 'ready' && (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">⚔️</div>
                <h2 className="text-3xl font-bold mb-4">Word Warrior</h2>
                <p className="text-xl text-blue-200 mb-8">Type the falling words to defend your castle!</p>
                <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  Start Battle
                </Button>
              </div>
            )}

            {(gameState === 'playing' || gameState === 'gameOver') && (
              <>
                {renderGame()}
                
                <div className="mt-6">
                  <input
                    ref={inputRef}
                    type="text"
                    value={userInput}
                    onChange={handleInputChange}
                    className="w-full h-16 bg-black/30 border border-white/20 rounded-lg px-6 text-white text-xl font-mono text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Type the falling words..."
                    disabled={gameState === 'gameOver'}
                  />
                </div>
              </>
            )}

            {gameState === 'gameOver' && (
              <div className="mt-6 flex gap-4 justify-center">
                <Button onClick={startGame} className="bg-green-600 hover:bg-green-700">
                  Play Again
                </Button>
                <Button onClick={onBack} variant="outline" className="border-white/50 text-white hover:bg-white/10">
                  Back to Menu
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="bg-white/5 backdrop-blur border-white/20">
          <CardContent className="p-4">
            <h3 className="text-lg font-bold mb-2">How to Play:</h3>
            <ul className="text-blue-200 space-y-1">
              <li>• Words will fall from the top of the screen</li>
              <li>• Type each word exactly and press enter to destroy it</li>
              <li>• Don't let words reach the bottom or you'll lose a life</li>
              <li>• Build combos for bonus points</li>
              <li>• Game speed increases over time</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default WordWarrior;
