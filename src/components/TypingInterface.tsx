
import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Target, Zap, Clock, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const TypingInterface = ({ onBack, onStatsUpdate }) => {
  const [currentText, setCurrentText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [isComplete, setIsComplete] = useState(false);
  const [errors, setErrors] = useState(0);
  const inputRef = useRef(null);

  const sampleTexts = [
    "The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet.",
    "Practice makes perfect when it comes to typing. The more you type, the faster you become.",
    "Technology has revolutionized the way we communicate. Typing skills are more important than ever.",
    "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "The only way to do great work is to love what you do. Stay hungry, stay foolish."
  ];

  useEffect(() => {
    const randomText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
    setCurrentText(randomText);
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (userInput.length === 1 && !startTime) {
      setStartTime(Date.now());
    }

    if (userInput.length > 0 && startTime) {
      const timeElapsed = (Date.now() - startTime) / 1000 / 60; // in minutes
      const wordsTyped = userInput.length / 5; // standard word length
      const currentWPM = Math.round(wordsTyped / timeElapsed);
      setWpm(isNaN(currentWPM) ? 0 : currentWPM);

      // Calculate accuracy
      let correctChars = 0;
      let totalErrors = 0;
      for (let i = 0; i < userInput.length; i++) {
        if (userInput[i] === currentText[i]) {
          correctChars++;
        } else {
          totalErrors++;
        }
      }
      setErrors(totalErrors);
      const currentAccuracy = userInput.length > 0 ? Math.round((correctChars / userInput.length) * 100) : 100;
      setAccuracy(currentAccuracy);

      // Check if complete
      if (userInput === currentText) {
        setIsComplete(true);
        // Award XP based on performance
        const xpGained = Math.round(currentWPM * (currentAccuracy / 100) * 10);
        onStatsUpdate(prev => ({
          ...prev,
          xp: prev.xp + xpGained,
          wpm: Math.max(prev.wpm, currentWPM),
          accuracy: Math.round((prev.accuracy + currentAccuracy) / 2),
          totalWords: prev.totalWords + Math.round(userInput.length / 5)
        }));
      }
    }
  }, [userInput, startTime, currentText, onStatsUpdate]);

  const getCharacterClass = (index) => {
    if (index < userInput.length) {
      return userInput[index] === currentText[index] ? 'bg-green-500/30 text-green-200' : 'bg-red-500/30 text-red-200';
    }
    if (index === userInput.length) {
      return 'bg-blue-500/50 animate-pulse';
    }
    return 'text-gray-400';
  };

  const resetTest = () => {
    setUserInput('');
    setCurrentIndex(0);
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    setIsComplete(false);
    setErrors(0);
    const randomText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
    setCurrentText(randomText);
    inputRef.current?.focus();
  };

  const progress = (userInput.length / currentText.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button onClick={onBack} variant="outline" size="icon" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-3xl font-bold">🎯 Typing Practice</h1>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4 text-center">
              <Zap className="w-6 h-6 mx-auto mb-2 text-yellow-400" />
              <div className="text-2xl font-bold">{wpm}</div>
              <div className="text-sm text-blue-200">WPM</div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4 text-center">
              <Target className="w-6 h-6 mx-auto mb-2 text-green-400" />
              <div className="text-2xl font-bold">{accuracy}%</div>
              <div className="text-sm text-blue-200">Accuracy</div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4 text-center">
              <Clock className="w-6 h-6 mx-auto mb-2 text-blue-400" />
              <div className="text-2xl font-bold">{errors}</div>
              <div className="text-sm text-blue-200">Errors</div>
            </CardContent>
          </Card>
        </div>

        {/* Progress */}
        <Card className="mb-8 bg-white/10 backdrop-blur border-white/20">
          <CardContent className="p-4">
            <div className="flex justify-between text-sm text-blue-200 mb-2">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </CardContent>
        </Card>

        {/* Typing Area */}
        <Card className="mb-8 bg-white/5 backdrop-blur border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center justify-between">
              Type the text below
              <Button onClick={resetTest} variant="outline" size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-black/30 p-6 rounded-lg mb-4 min-h-[200px]">
              <div className="text-xl leading-relaxed font-mono">
                {currentText.split('').map((char, index) => (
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
              className="w-full h-32 bg-black/30 border border-white/20 rounded-lg p-4 text-white text-lg font-mono resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Start typing here..."
              disabled={isComplete}
            />
          </CardContent>
        </Card>

        {/* Results */}
        {isComplete && (
          <Card className="bg-gradient-to-r from-green-600 to-blue-600 border-green-500/50 animate-fade-in">
            <CardHeader>
              <CardTitle className="text-white text-2xl">🎉 Congratulations!</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-3xl font-bold text-white">{wpm}</div>
                  <div className="text-green-100">Words per minute</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">{accuracy}%</div>
                  <div className="text-green-100">Accuracy</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">{Math.round(wpm * (accuracy / 100) * 10)}</div>
                  <div className="text-green-100">XP Earned</div>
                </div>
              </div>
              <div className="mt-6 flex gap-4 justify-center">
                <Button onClick={resetTest} className="bg-white/20 hover:bg-white/30 text-white">
                  Practice Again
                </Button>
                <Button onClick={onBack} variant="outline" className="border-white/50 text-white hover:bg-white/10">
                  Back to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TypingInterface;
