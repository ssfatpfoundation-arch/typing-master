
import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Car, Flag, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const TypeRacer = ({ onBack, onStatsUpdate }) => {
  const [gameState, setGameState] = useState('ready'); // ready, racing, finished
  const [raceText, setRaceText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [position, setPosition] = useState(0);
  const [opponents, setOpponents] = useState([]);
  const [raceResult, setRaceResult] = useState(null);
  const inputRef = useRef(null);

  const raceTexts = [
    "The art of racing is not about going fast, but about going fast consistently. Every keystroke matters when you're fighting for first place.",
    "Speed typing is like driving a race car. You need precision, control, and the ability to maintain your pace under pressure.",
    "In the world of competitive typing, milliseconds can mean the difference between victory and defeat. Practice makes perfect.",
    "Champions are not made overnight. They are forged through countless hours of practice, dedication, and never giving up.",
    "The road to mastery is paved with mistakes, corrections, and the relentless pursuit of improvement."
  ];

  const generateOpponents = () => {
    return [
      { id: 1, name: 'SpeedDemon', car: '🏎️', speed: 0.7, progress: 0 },
      { id: 2, name: 'TypeMaster', car: '🚗', speed: 0.6, progress: 0 },
      { id: 3, name: 'KeyboardKing', car: '🚙', speed: 0.8, progress: 0 },
      { id: 4, name: 'FastFingers', car: '🚘', speed: 0.65, progress: 0 }
    ];
  };

  const startRace = () => {
    const randomText = raceTexts[Math.floor(Math.random() * raceTexts.length)];
    setRaceText(randomText);
    setGameState('racing');
    setUserInput('');
    setStartTime(Date.now());
    setPosition(0);
    setOpponents(generateOpponents());
    setRaceResult(null);
    inputRef.current?.focus();
  };

  useEffect(() => {
    if (userInput.length === 1 && gameState === 'racing') {
      setStartTime(Date.now());
    }

    if (userInput.length > 0 && startTime && gameState === 'racing') {
      // Calculate WPM
      const timeElapsed = (Date.now() - startTime) / 1000 / 60;
      const wordsTyped = userInput.length / 5;
      const currentWPM = Math.round(wordsTyped / timeElapsed);
      setWpm(isNaN(currentWPM) ? 0 : currentWPM);

      // Calculate accuracy
      let correctChars = 0;
      for (let i = 0; i < userInput.length; i++) {
        if (userInput[i] === raceText[i]) {
          correctChars++;
        }
      }
      const currentAccuracy = userInput.length > 0 ? Math.round((correctChars / userInput.length) * 100) : 100;
      setAccuracy(currentAccuracy);

      // Update position
      const progress = (userInput.length / raceText.length) * 100;
      setPosition(progress);

      // Update opponents
      setOpponents(prev => prev.map(opponent => ({
        ...opponent,
        progress: Math.min(opponent.progress + opponent.speed, 99.9)
      })));

      // Check if race finished
      if (userInput === raceText) {
        const finalTime = (Date.now() - startTime) / 1000;
        const finalWPM = Math.round((raceText.length / 5) / (finalTime / 60));
        
        // Determine placement
        const finishedOpponents = opponents.filter(opp => opp.progress >= 99.9).length;
        const placement = finishedOpponents + 1;
        
        setRaceResult({
          placement,
          time: finalTime,
          wpm: finalWPM,
          accuracy: currentAccuracy
        });
        
        setGameState('finished');

        // Award XP
        const placementBonus = Math.max(5 - placement, 1);
        const xpGained = Math.round(finalWPM * (currentAccuracy / 100) * placementBonus * 15);
        
        onStatsUpdate(prev => ({
          ...prev,
          xp: prev.xp + xpGained,
          wpm: Math.max(prev.wpm, finalWPM),
          accuracy: Math.round((prev.accuracy + currentAccuracy) / 2),
          totalGames: prev.totalGames + 1,
          totalWords: prev.totalWords + Math.round(raceText.length / 5)
        }));
      }
    }
  }, [userInput, startTime, raceText, opponents, gameState, onStatsUpdate]);

  const getCharacterClass = (index) => {
    if (index < userInput.length) {
      return userInput[index] === raceText[index] ? 'bg-green-500/30 text-green-200' : 'bg-red-500/30 text-red-200';
    }
    if (index === userInput.length) {
      return 'bg-blue-500/50 animate-pulse';
    }
    return 'text-gray-400';
  };

  const getPlacementEmoji = (placement) => {
    switch (placement) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return '🏁';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button onClick={onBack} variant="outline" size="icon" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-3xl font-bold">🏎️ Type Racer</h1>
        </div>

        {gameState === 'ready' && (
          <Card className="bg-white/5 backdrop-blur border-white/20">
            <CardContent className="p-8 text-center">
              <div className="text-6xl mb-4">🏁</div>
              <h2 className="text-3xl font-bold mb-4">Ready to Race?</h2>
              <p className="text-xl text-blue-200 mb-8">Compete against AI opponents in a high-speed typing challenge!</p>
              <Button onClick={startRace} size="lg" className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
                Start Your Engines!
              </Button>
            </CardContent>
          </Card>
        )}

        {(gameState === 'racing' || gameState === 'finished') && (
          <>
            {/* Race Track */}
            <Card className="mb-6 bg-white/5 backdrop-blur border-white/20">
              <CardContent className="p-6">
                <div className="bg-gray-800 rounded-lg p-4 min-h-[200px] relative overflow-hidden">
                  {/* Track lines */}
                  <div className="absolute inset-0 opacity-20">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="border-b border-white/30 h-8" />
                    ))}
                  </div>

                  {/* Player car */}
                  <div className="relative mb-2 flex items-center">
                    <div 
                      className="text-2xl transition-all duration-300 ease-out"
                      style={{ marginLeft: `${position}%` }}
                    >
                      🏎️
                    </div>
                    <span className="ml-4 text-yellow-400 font-bold">You</span>
                    <span className="ml-auto text-blue-200">{Math.round(position)}%</span>
                  </div>

                  {/* Opponent cars */}
                  {opponents.map((opponent, index) => (
                    <div key={opponent.id} className="relative mb-2 flex items-center">
                      <div 
                        className="text-2xl transition-all duration-500"
                        style={{ marginLeft: `${opponent.progress}%` }}
                      >
                        {opponent.car}
                      </div>
                      <span className="ml-4 text-gray-300">{opponent.name}</span>
                      <span className="ml-auto text-blue-200">{Math.round(opponent.progress)}%</span>
                    </div>
                  ))}

                  {/* Finish line */}
                  <div className="absolute right-0 top-0 bottom-0 w-2 bg-yellow-400 opacity-80">
                    <Flag className="w-4 h-4 text-black mt-2 mx-auto" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-400">{wpm}</div>
                  <div className="text-sm text-blue-200">WPM</div>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-400">{accuracy}%</div>
                  <div className="text-sm text-blue-200">Accuracy</div>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-400">{Math.round(position)}%</div>
                  <div className="text-sm text-blue-200">Progress</div>
                </CardContent>
              </Card>
            </div>

            {/* Text to type */}
            <Card className="mb-6 bg-white/5 backdrop-blur border-white/20">
              <CardContent className="p-6">
                <div className="bg-black/30 p-6 rounded-lg mb-4 min-h-[150px]">
                  <div className="text-lg leading-relaxed font-mono">
                    {raceText.split('').map((char, index) => (
                      <span key={index} className={`${getCharacterClass(index)} px-0.5 rounded`}>
                        {char}
                      </span>
                    ))}
                  </div>
                </div>
                
                <textarea
                  ref={inputRef}
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  className="w-full h-24 bg-black/30 border border-white/20 rounded-lg p-4 text-white text-lg font-mono resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
                  placeholder="Type the text above to race..."
                  disabled={gameState === 'finished'}
                />
              </CardContent>
            </Card>

            {/* Results */}
            {gameState === 'finished' && raceResult && (
              <Card className="bg-gradient-to-r from-green-600 to-blue-600 border-green-500/50 animate-fade-in">
                <CardContent className="p-6 text-center">
                  <div className="text-6xl mb-4">{getPlacementEmoji(raceResult.placement)}</div>
                  <h3 className="text-2xl font-bold text-white mb-4">
                    {raceResult.placement === 1 ? 'Victory!' : `${raceResult.placement}${raceResult.placement === 2 ? 'nd' : raceResult.placement === 3 ? 'rd' : 'th'} Place`}
                  </h3>
                  <div className="grid grid-cols-3 gap-6 mb-6">
                    <div>
                      <div className="text-2xl font-bold text-white">{raceResult.wpm}</div>
                      <div className="text-green-100">Final WPM</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-white">{raceResult.accuracy}%</div>
                      <div className="text-green-100">Accuracy</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-white">{raceResult.time.toFixed(1)}s</div>
                      <div className="text-green-100">Time</div>
                    </div>
                  </div>
                  <div className="flex gap-4 justify-center">
                    <Button onClick={startRace} className="bg-white/20 hover:bg-white/30 text-white">
                      Race Again
                    </Button>
                    <Button onClick={onBack} variant="outline" className="border-white/50 text-white hover:bg-white/10">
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
              <li>• Type the given text as fast and accurately as possible</li>
              <li>• Race against AI opponents to reach the finish line first</li>
              <li>• Your typing speed determines how fast your car moves</li>
              <li>• Higher accuracy gives bonus points</li>
              <li>• Finish in top positions for extra XP rewards</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TypeRacer;
