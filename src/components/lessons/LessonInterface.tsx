import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Target, Zap, Clock, RotateCcw, Star, Trophy, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lesson } from '@/data/lessons';

interface LessonInterfaceProps {
  lesson: Lesson;
  onBack: () => void;
  onComplete: (results: any) => void;
  onStatsUpdate: (updateFn: (prev: any) => any) => void;
}

const LessonInterface = ({ lesson, onBack, onComplete, onStatsUpdate }: LessonInterfaceProps) => {
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [isComplete, setIsComplete] = useState(false);
  const [errors, setErrors] = useState(0);
  const [errorPositions, setErrorPositions] = useState<Set<number>>(new Set());
  const [currentErrors, setCurrentErrors] = useState<string[]>([]);
  const [keystrokes, setKeystrokes] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const currentText = lesson.texts[currentTextIndex];

  useEffect(() => {
    inputRef.current?.focus();
  }, [currentTextIndex]);

  useEffect(() => {
    if (userInput.length === 1 && !startTime) {
      setStartTime(Date.now());
    }

    if (userInput.length > 0 && startTime) {
      const timeElapsed = (Date.now() - startTime) / 1000 / 60;
      const wordsTyped = userInput.length / 5;
      const currentWPM = Math.round(wordsTyped / timeElapsed);
      setWpm(isNaN(currentWPM) ? 0 : currentWPM);

      // Real-time error tracking
      let correctChars = 0;
      let totalErrors = 0;
      const newErrorPositions = new Set<number>();
      const newCurrentErrors: string[] = [];

      for (let i = 0; i < userInput.length; i++) {
        if (userInput[i] === currentText[i]) {
          correctChars++;
        } else {
          totalErrors++;
          newErrorPositions.add(i);
          if (i === userInput.length - 1) {
            newCurrentErrors.push(`Expected "${currentText[i]}", got "${userInput[i]}"`);
          }
        }
      }

      setErrors(totalErrors);
      setErrorPositions(newErrorPositions);
      setCurrentErrors(newCurrentErrors);
      setKeystrokes(userInput.length);

      const currentAccuracy = userInput.length > 0 ? Math.round((correctChars / userInput.length) * 100) : 100;
      setAccuracy(currentAccuracy);

      // Check if current text is complete
      if (userInput === currentText) {
        if (currentTextIndex < lesson.texts.length - 1) {
          // Move to next text
          setCurrentTextIndex(prev => prev + 1);
          setUserInput('');
          setStartTime(null);
        } else {
          // Lesson complete
          setIsComplete(true);
          const results = {
            wpm: currentWPM,
            accuracy: currentAccuracy,
            errors: totalErrors,
            keystrokes,
            timeElapsed: timeElapsed * 60,
            passed: currentWPM >= lesson.minWPM && currentAccuracy >= lesson.minAccuracy
          };

          // Calculate stars (1-3 based on performance)
          let stars = 1;
          if (currentWPM >= lesson.minWPM * 1.5 && currentAccuracy >= lesson.minAccuracy + 5) {
            stars = 3;
          } else if (currentWPM >= lesson.minWPM * 1.2 && currentAccuracy >= lesson.minAccuracy + 2) {
            stars = 2;
          }

          const xpGained = Math.round(currentWPM * (currentAccuracy / 100) * stars * 5);
          
          onStatsUpdate(prev => ({
            ...prev,
            xp: prev.xp + xpGained,
            lessons: {
              ...prev.lessons,
              [lesson.id]: {
                completed: true,
                bestWPM: Math.max(prev.lessons?.[lesson.id]?.bestWPM || 0, currentWPM),
                bestAccuracy: Math.max(prev.lessons?.[lesson.id]?.bestAccuracy || 0, currentAccuracy),
                stars: Math.max(prev.lessons?.[lesson.id]?.stars || 0, stars),
                attempts: (prev.lessons?.[lesson.id]?.attempts || 0) + 1
              }
            }
          }));

          onComplete({ ...results, stars, xpGained });
        }
      }
    }
  }, [userInput, startTime, currentText, lesson, currentTextIndex, onComplete, onStatsUpdate, keystrokes]);

  const getCharacterClass = (index: number) => {
    if (index < userInput.length) {
      if (errorPositions.has(index)) {
        return 'bg-destructive/30 text-destructive-foreground animate-pulse';
      }
      return 'bg-green-500/30 text-green-200';
    }
    if (index === userInput.length) {
      return 'bg-primary/50 animate-pulse';
    }
    return 'text-muted-foreground';
  };

  const resetCurrentText = () => {
    setUserInput('');
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    setErrors(0);
    setErrorPositions(new Set());
    setCurrentErrors([]);
    setKeystrokes(0);
    inputRef.current?.focus();
  };

  const progress = (userInput.length / currentText.length) * 100;
  const overallProgress = ((currentTextIndex + (userInput.length / currentText.length)) / lesson.texts.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button 
            onClick={onBack} 
            variant="outline" 
            size="icon" 
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{lesson.title}</h1>
            <p className="text-blue-200">{lesson.description}</p>
          </div>
          <Badge variant="secondary" className="text-sm">
            {lesson.difficulty.charAt(0).toUpperCase() + lesson.difficulty.slice(1)}
          </Badge>
        </div>

        {/* Target Keys */}
        {lesson.targetKeys.length > 0 && (
          <Card className="mb-6 bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4 text-yellow-400" />
                <span className="text-sm font-semibold">Focus Keys:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {lesson.targetKeys.map((key, index) => (
                  <span 
                    key={index}
                    className="bg-yellow-500/20 text-yellow-200 px-3 py-1 rounded-lg font-mono text-sm border border-yellow-500/30"
                  >
                    {key === ' ' ? 'Space' : key}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Real-time Errors */}
        {currentErrors.length > 0 && (
          <Alert className="mb-4 bg-destructive/20 border-destructive/50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Correction needed:</strong> {currentErrors[currentErrors.length - 1]}
            </AlertDescription>
          </Alert>
        )}

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4 text-center">
              <Zap className="w-6 h-6 mx-auto mb-2 text-yellow-400" />
              <div className="text-2xl font-bold">{wpm}</div>
              <div className="text-sm text-blue-200">WPM</div>
              <div className="text-xs text-muted-foreground">Target: {lesson.minWPM}</div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4 text-center">
              <Target className="w-6 h-6 mx-auto mb-2 text-green-400" />
              <div className="text-2xl font-bold">{accuracy}%</div>
              <div className="text-sm text-blue-200">Accuracy</div>
              <div className="text-xs text-muted-foreground">Target: {lesson.minAccuracy}%</div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4 text-center">
              <Clock className="w-6 h-6 mx-auto mb-2 text-red-400" />
              <div className="text-2xl font-bold">{errors}</div>
              <div className="text-sm text-blue-200">Errors</div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4 text-center">
              <Trophy className="w-6 h-6 mx-auto mb-2 text-purple-400" />
              <div className="text-2xl font-bold">{currentTextIndex + 1}/{lesson.texts.length}</div>
              <div className="text-sm text-blue-200">Progress</div>
            </CardContent>
          </Card>
        </div>

        {/* Overall Progress */}
        <Card className="mb-6 bg-white/10 backdrop-blur border-white/20">
          <CardContent className="p-4">
            <div className="flex justify-between text-sm text-blue-200 mb-2">
              <span>Lesson Progress</span>
              <span>{Math.round(overallProgress)}%</span>
            </div>
            <Progress value={overallProgress} className="h-3" />
          </CardContent>
        </Card>

        {/* Typing Area */}
        <Card className="mb-8 bg-white/5 backdrop-blur border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center justify-between">
              <span>Text {currentTextIndex + 1} of {lesson.texts.length}</span>
              <Button 
                onClick={resetCurrentText} 
                variant="outline" 
                size="sm" 
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-black/30 p-6 rounded-lg mb-4 min-h-[120px]">
              <div className="text-xl leading-relaxed font-mono">
                {currentText.split('').map((char, index) => (
                  <span key={index} className={`${getCharacterClass(index)} px-0.5 rounded`}>
                    {char === ' ' ? '\u00A0' : char}
                  </span>
                ))}
              </div>
            </div>
            
            <div className="mb-4">
              <div className="flex justify-between text-sm text-blue-200 mb-1">
                <span>Current Text Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
            
            <textarea
              ref={inputRef}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              className="w-full h-24 bg-black/30 border border-white/20 rounded-lg p-4 text-white text-lg font-mono resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Start typing here..."
              disabled={isComplete}
            />
          </CardContent>
        </Card>

        {/* Results */}
        {isComplete && (
          <Card className="bg-gradient-to-r from-green-600 to-blue-600 border-green-500/50 animate-fade-in">
            <CardHeader>
              <CardTitle className="text-white text-2xl flex items-center gap-2">
                <Trophy className="w-8 h-8" />
                Lesson Complete!
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                <div>
                  <div className="text-3xl font-bold text-white">{wpm}</div>
                  <div className="text-green-100">Words per minute</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">{accuracy}%</div>
                  <div className="text-green-100">Accuracy</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">{errors}</div>
                  <div className="text-green-100">Total errors</div>
                </div>
                <div className="flex items-center justify-center">
                  <div className="flex gap-1">
                    {[1, 2, 3].map((star) => (
                      <Star 
                        key={star} 
                        className={`w-8 h-8 ${
                          star <= (wpm >= lesson.minWPM * 1.5 && accuracy >= lesson.minAccuracy + 5 ? 3 :
                                  wpm >= lesson.minWPM * 1.2 && accuracy >= lesson.minAccuracy + 2 ? 2 : 1)
                            ? 'text-yellow-400 fill-yellow-400' 
                            : 'text-gray-400'
                        }`} 
                      />
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="mt-6 text-center">
                {wpm >= lesson.minWPM && accuracy >= lesson.minAccuracy ? (
                  <div className="mb-4">
                    <Badge className="bg-green-500 text-white mb-2">✅ Lesson Passed!</Badge>
                    {lesson.badge && (
                      <div className="text-yellow-200">🏆 Badge Earned: {lesson.badge}</div>
                    )}
                  </div>
                ) : (
                  <div className="mb-4">
                    <Badge variant="destructive" className="mb-2">📈 Keep Practicing</Badge>
                    <div className="text-blue-100 text-sm">
                      Need: {lesson.minWPM} WPM and {lesson.minAccuracy}% accuracy to pass
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-4 justify-center">
                <Button 
                  onClick={() => {
                    setIsComplete(false);
                    setCurrentTextIndex(0);
                    resetCurrentText();
                  }} 
                  className="bg-white/20 hover:bg-white/30 text-white"
                >
                  Practice Again
                </Button>
                <Button 
                  onClick={onBack} 
                  variant="outline" 
                  className="border-white/50 text-white hover:bg-white/10"
                >
                  Back to Lessons
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default LessonInterface;