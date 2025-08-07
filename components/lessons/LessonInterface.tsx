import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Target,
  Zap,
  Clock,
  RotateCcw,
  Star,
  Trophy,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface LessonInterfaceProps {
  lesson: any;
  onBack: () => void;
  onComplete: (results: any) => void;
  onStatsUpdate: (updateFn: (prev: any) => any) => void;
}

const LessonInterface = ({
  lesson,
  onBack,
  onComplete,
  onStatsUpdate,
}: LessonInterfaceProps) => {
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [isComplete, setIsComplete] = useState(false);
  const [errors, setErrors] = useState(0);
  const [errorPositions, setErrorPositions] = useState<Set<number>>(new Set());
  const [currentErrors, setCurrentErrors] = useState<string[]>([]);
  const [keystrokes, setKeystrokes] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [particles, setParticles] = useState<
    Array<{ id: number; x: number; y: number; color: string }>
  >([]);
  const [screenShake, setScreenShake] = useState(false);
  const [lastKeyCorrect, setLastKeyCorrect] = useState<boolean | null>(null);
  const [celebrationMode, setCelebrationMode] = useState(false);
  const [completedWords, setCompletedWords] = useState<
    Array<{ word: string; wpm: number; timestamp: number }>
  >([]);
  const [currentWordStartTime, setCurrentWordStartTime] = useState<
    number | null
  >(null);
  const [currentWordStartIndex, setCurrentWordStartIndex] = useState(0);
  const [wordCompleteEffect, setWordCompleteEffect] = useState<{
    id: number;
    wpm: number;
  } | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const currentText = lesson.texts[currentTextIndex];

  // Initialize audio context
  useEffect(() => {
    try {
      audioContextRef.current = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
    } catch (error) {
      console.log("Web Audio API not supported");
    }
  }, []);

  // Sound generation functions
  const playSuccessSound = (frequency = 800, duration = 100) => {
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
      frequency * 1.5,
      audioContextRef.current.currentTime + duration / 1000
    );

    gainNode.gain.setValueAtTime(0.1, audioContextRef.current.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContextRef.current.currentTime + duration / 1000
    );

    oscillator.start(audioContextRef.current.currentTime);
    oscillator.stop(audioContextRef.current.currentTime + duration / 1000);
  };

  const playComboSound = (comboLevel: number) => {
    const baseFreq = 600 + comboLevel * 50;
    playSuccessSound(baseFreq, 150);
  };

  const playWordCompleteSound = (wordWPM: number) => {
    if (!audioContextRef.current) return;

    // Base frequency starts at 600Hz, increases with WPM
    // Faster typing = higher pitch (more satisfying)
    const baseFreq = 600;
    const maxFreq = 1200;
    const minWPM = 10;
    const maxWPM = 100;

    // Calculate frequency based on word WPM (clamped between min and max)
    const clampedWPM = Math.max(minWPM, Math.min(maxWPM, wordWPM));
    const frequency =
      baseFreq +
      ((clampedWPM - minWPM) / (maxWPM - minWPM)) * (maxFreq - baseFreq);

    // Create a more musical word completion sound
    const oscillator = audioContextRef.current.createOscillator();
    const gainNode = audioContextRef.current.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContextRef.current.destination);

    // Create a pleasant ascending tone
    oscillator.frequency.setValueAtTime(
      frequency,
      audioContextRef.current.currentTime
    );
    oscillator.frequency.exponentialRampToValueAtTime(
      frequency * 1.3,
      audioContextRef.current.currentTime + 0.15
    );

    gainNode.gain.setValueAtTime(0.15, audioContextRef.current.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContextRef.current.currentTime + 0.2
    );

    oscillator.start(audioContextRef.current.currentTime);
    oscillator.stop(audioContextRef.current.currentTime + 0.2);

    // Add a subtle harmonic for richer sound
    setTimeout(() => {
      if (!audioContextRef.current) return;

      const harmonic = audioContextRef.current.createOscillator();
      const harmonicGain = audioContextRef.current.createGain();

      harmonic.connect(harmonicGain);
      harmonicGain.connect(audioContextRef.current.destination);

      harmonic.frequency.setValueAtTime(
        frequency * 1.5,
        audioContextRef.current.currentTime
      );
      harmonicGain.gain.setValueAtTime(
        0.05,
        audioContextRef.current.currentTime
      );
      harmonicGain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContextRef.current.currentTime + 0.1
      );

      harmonic.start(audioContextRef.current.currentTime);
      harmonic.stop(audioContextRef.current.currentTime + 0.1);
    }, 50);
  };

  const playCompletionSound = () => {
    if (!audioContextRef.current) return;

    // Play a celebration chord
    const frequencies = [523, 659, 784, 1047]; // C-E-G-C major chord
    frequencies.forEach((freq, index) => {
      setTimeout(() => playSuccessSound(freq, 300), index * 100);
    });
  };

  // Visual effects
  const createParticle = (x: number, y: number, isCorrect: boolean) => {
    const particle = {
      id: Date.now() + Math.random(),
      x: x + Math.random() * 40 - 20,
      y: y + Math.random() * 40 - 20,
      color: isCorrect ? "#10B981" : "#EF4444",
    };

    setParticles((prev) => [...prev, particle]);

    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== particle.id));
    }, 800);
  };

  const triggerScreenShake = () => {
    setScreenShake(true);
    setTimeout(() => setScreenShake(false), 200);

    // Haptic feedback if available
    if ("vibrate" in navigator) {
      navigator.vibrate(50);
    }
  };

  const triggerCelebration = () => {
    setCelebrationMode(true);
    playCompletionSound();

    // Create multiple celebration particles
    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        createParticle(
          Math.random() * window.innerWidth,
          Math.random() * window.innerHeight,
          true
        );
      }, i * 50);
    }

    setTimeout(() => setCelebrationMode(false), 3000);
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, [currentTextIndex]);

  useEffect(() => {
    if (userInput.length === 1 && !startTime) {
      setStartTime(Date.now());
      setCurrentWordStartTime(Date.now());
      setCurrentWordStartIndex(0);
    }

    if (userInput.length > 0 && startTime) {
      const timeElapsed = (Date.now() - startTime) / 1000 / 60;
      const wordsTyped = userInput.length / 5;
      const currentWPM = Math.round(wordsTyped / timeElapsed);
      setWpm(isNaN(currentWPM) ? 0 : currentWPM);

      // Word completion detection - improved logic for better word boundary detection
      const currentChar = userInput[userInput.length - 1];
      const expectedChar = currentText[userInput.length - 1];

      // Check if we just completed a word (typed a space correctly, reached end of word, or completed the text)
      const isWordBoundary =
        (currentChar === " " && expectedChar === " ") ||
        (userInput.length > 1 &&
          currentText[userInput.length] === " " &&
          currentText[userInput.length - 1] !== " ") ||
        (userInput.length === currentText.length &&
          currentText[userInput.length - 1] !== " ");

      if (
        isWordBoundary &&
        currentWordStartTime &&
        userInput.length > currentWordStartIndex
      ) {
        // Calculate word WPM
        const wordTimeElapsed = (Date.now() - currentWordStartTime) / 1000 / 60;
        const wordLength = userInput.length - currentWordStartIndex;
        const wordWPM = Math.round(wordLength / 5 / wordTimeElapsed);

        // Get the completed word (trim spaces)
        let completedWord = currentText
          .substring(currentWordStartIndex, userInput.length)
          .trim();

        // For space completion, don't include the space in the word
        if (currentChar === " ") {
          completedWord = currentText
            .substring(currentWordStartIndex, userInput.length - 1)
            .trim();
        }

        if (
          completedWord.length > 0 &&
          !isNaN(wordWPM) &&
          wordWPM > 0 &&
          wordTimeElapsed > 0
        ) {
          // Add to completed words
          const newCompletedWord = {
            word: completedWord,
            wpm: Math.min(wordWPM, 200), // Cap at reasonable maximum
            timestamp: Date.now(),
          };

          setCompletedWords((prev) => [...prev, newCompletedWord]);

          // Play word completion sound with dynamic pitch
          playWordCompleteSound(newCompletedWord.wpm);

          // Show visual feedback
          const effectId = Date.now();
          setWordCompleteEffect({ id: effectId, wpm: newCompletedWord.wpm });
          setTimeout(() => setWordCompleteEffect(null), 1500);

          // Create celebration particle
          if (inputRef.current) {
            const rect = inputRef.current.getBoundingClientRect();
            createParticle(
              rect.left + rect.width * 0.9,
              rect.top + rect.height * 0.3,
              true
            );
          }
        }

        // Reset word timing for next word
        setCurrentWordStartTime(Date.now());
        setCurrentWordStartIndex(
          currentChar === " " ? userInput.length : userInput.length
        );
      }

      // Real-time error tracking with immediate feedback
      let correctChars = 0;
      let totalErrors = 0;
      const newErrorPositions = new Set<number>();
      const newCurrentErrors: string[] = [];
      let currentCombo = 0;

      for (let i = 0; i < userInput.length; i++) {
        if (userInput[i] === currentText[i]) {
          correctChars++;
          currentCombo++;
        } else {
          totalErrors++;
          newErrorPositions.add(i);
          currentCombo = 0; // Reset combo on error
          if (i === userInput.length - 1) {
            newCurrentErrors.push(
              `Expected "${currentText[i]}", got "${userInput[i]}"`
            );
          }
        }
      }

      // Check if last character was correct for immediate feedback
      const lastChar = userInput[userInput.length - 1];
      const isLastCharCorrect = lastChar === expectedChar;

      if (lastKeyCorrect !== isLastCharCorrect) {
        setLastKeyCorrect(isLastCharCorrect);

        if (isLastCharCorrect) {
          // Correct keystroke effects
          playSuccessSound(800 + currentCombo * 50, 80);
          if (inputRef.current) {
            const rect = inputRef.current.getBoundingClientRect();
            createParticle(
              rect.left + rect.width * 0.8,
              rect.top + rect.height * 0.5,
              true
            );
          }

          // Combo effects
          if (currentCombo > 0 && currentCombo % 10 === 0) {
            playComboSound(currentCombo / 10);
            setMaxCombo(Math.max(maxCombo, currentCombo));
          }
        } else {
          // Error effects - visual only, no sound
          triggerScreenShake();
          if (inputRef.current) {
            const rect = inputRef.current.getBoundingClientRect();
            createParticle(
              rect.left + rect.width * 0.8,
              rect.top + rect.height * 0.5,
              false
            );
          }
        }
      }

      setCombo(currentCombo);
      setErrors(totalErrors);
      setErrorPositions(newErrorPositions);
      setCurrentErrors(newCurrentErrors);
      setKeystrokes(userInput.length);

      const currentAccuracy =
        userInput.length > 0
          ? Math.round((correctChars / userInput.length) * 100)
          : 100;
      setAccuracy(currentAccuracy);

      // Check if current text is complete
      if (userInput === currentText) {
        if (currentTextIndex < lesson.texts.length - 1) {
          // Move to next text with celebration
          playSuccessSound(1000, 200);
          setCurrentTextIndex((prev) => prev + 1);
          setUserInput("");
          setStartTime(null);
          setCompletedWords([]);
          setCurrentWordStartTime(null);
          setCurrentWordStartIndex(0);
        } else {
          // Lesson complete
          setIsComplete(true);
          triggerCelebration();

          const results = {
            wpm: currentWPM,
            accuracy: currentAccuracy,
            errors: totalErrors,
            keystrokes,
            timeElapsed: timeElapsed * 60,
            maxCombo,
            passed:
              currentWPM >= lesson.minWPM &&
              currentAccuracy >= lesson.minAccuracy,
          };

          // Calculate stars (1-3 based on performance)
          let stars = 1;
          if (
            currentWPM >= lesson.minWPM * 1.5 &&
            currentAccuracy >= lesson.minAccuracy + 5
          ) {
            stars = 3;
          } else if (
            currentWPM >= lesson.minWPM * 1.2 &&
            currentAccuracy >= lesson.minAccuracy + 2
          ) {
            stars = 2;
          }

          const xpGained = Math.round(
            currentWPM * (currentAccuracy / 100) * stars * 5 + maxCombo * 2
          );

          onStatsUpdate((prev) => ({
            ...prev,
            xp: prev.xp + xpGained,
            lessons: {
              ...prev.lessons,
              [lesson.id]: {
                completed: true,
                bestWPM: Math.max(
                  prev.lessons?.[lesson.id]?.bestWPM || 0,
                  currentWPM
                ),
                bestAccuracy: Math.max(
                  prev.lessons?.[lesson.id]?.bestAccuracy || 0,
                  currentAccuracy
                ),
                stars: Math.max(prev.lessons?.[lesson.id]?.stars || 0, stars),
                attempts: (prev.lessons?.[lesson.id]?.attempts || 0) + 1,
              },
            },
          }));

          onComplete({ ...results, stars, xpGained, maxCombo });
        }
      }
    }
  }, [
    userInput,
    startTime,
    currentText,
    lesson,
    currentTextIndex,
    onComplete,
    onStatsUpdate,
    keystrokes,
    maxCombo,
    lastKeyCorrect,
    currentWordStartTime,
    currentWordStartIndex,
  ]);

  const getCharacterClass = (index: number) => {
    const baseClass = "px-0.5 rounded transition-all duration-200";

    if (index < userInput.length) {
      if (errorPositions.has(index)) {
        return `${baseClass} bg-red-500/40 text-red-200 animate-pulse shadow-lg`;
      }
      return `${baseClass} bg-green-500/40 text-green-200 shadow-md`;
    }
    if (index === userInput.length) {
      return `${baseClass} bg-blue-500/60 animate-pulse shadow-lg scale-110`;
    }
    return `${baseClass} text-gray-400`;
  };

  const resetCurrentText = () => {
    setUserInput("");
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    setErrors(0);
    setErrorPositions(new Set());
    setCurrentErrors([]);
    setKeystrokes(0);
    setCombo(0);
    setLastKeyCorrect(null);
    setCompletedWords([]);
    setCurrentWordStartTime(null);
    setCurrentWordStartIndex(0);
    setWordCompleteEffect(null);
    inputRef.current?.focus();
  };

  const progress = (userInput.length / currentText.length) * 100;
  const overallProgress =
    ((currentTextIndex + userInput.length / currentText.length) /
      lesson.texts.length) *
    100;

  return (
    <div
      className={`min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white transition-transform duration-200 ${
        screenShake ? "animate-pulse scale-[0.99]" : ""
      }`}
    >
      <div className="container mx-auto px-4 py-8" ref={containerRef}>
        {/* Word Complete Effect */}
        {wordCompleteEffect && (
          <div className="fixed top-32 right-8 z-50 animate-bounce">
            <div className="bg-gradient-to-r from-green-500 to-blue-500 px-4 py-2 rounded-full border-2 border-green-300 shadow-2xl">
              <div className="text-lg font-bold text-white">
                ✅ Word! {wordCompleteEffect.wpm} WPM
              </div>
            </div>
          </div>
        )}

        {/* Floating Particles */}
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="fixed w-2 h-2 rounded-full animate-ping pointer-events-none z-50"
            style={{
              left: particle.x,
              top: particle.y,
              backgroundColor: particle.color,
              animation: "float-up 0.8s ease-out forwards",
            }}
          />
        ))}

        {/* Celebration Overlay */}
        {celebrationMode && (
          <div className="fixed inset-0 bg-gradient-to-r from-yellow-400/20 via-green-400/20 to-blue-400/20 animate-pulse pointer-events-none z-40" />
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
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{lesson.title}</h1>
            <p className="text-blue-200">{lesson.description}</p>
          </div>
          <Badge variant="secondary" className="text-sm animate-bounce">
            {lesson.difficulty.charAt(0).toUpperCase() +
              lesson.difficulty.slice(1)}
          </Badge>
        </div>

        {/* Combo Display */}
        {combo > 5 && (
          <div className="fixed top-20 right-8 z-50">
            <div className="bg-gradient-to-r from-yellow-500 to-orange-500 px-6 py-3 rounded-full border-2 border-yellow-300 animate-bounce shadow-2xl">
              <div className="text-2xl font-bold text-white">
                🔥 {combo} COMBO!
              </div>
            </div>
          </div>
        )}

        {/* Target Keys */}
        {lesson.targetKeys.length > 0 && (
          <Card className="mb-6 bg-white/10 backdrop-blur border-white/20 transition-all hover:scale-[1.02]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4 text-yellow-400 animate-pulse" />
                <span className="text-sm font-semibold">Focus Keys:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {lesson.targetKeys.map((key, index) => (
                  <span
                    key={index}
                    className="bg-yellow-500/30 text-yellow-200 px-3 py-1 rounded-lg font-mono text-sm border border-yellow-500/50 transition-all hover:scale-110 hover:bg-yellow-500/40 shadow-lg"
                  >
                    {key === " " ? "Space" : key}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Real-time Errors */}
        {currentErrors.length > 0 && (
          <Alert className="mb-4 bg-red-500/20 border-red-500/50 animate-shake">
            <AlertCircle className="h-4 w-4 animate-spin" />
            <AlertDescription>
              <strong className="text-red-300">Correction needed:</strong>
              <span className="text-red-200 ml-2">
                {currentErrors[currentErrors.length - 1]}
              </span>
            </AlertDescription>
          </Alert>
        )}

        {/* Enhanced Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <Card className="bg-white/10 backdrop-blur border-white/20 transition-all hover:scale-105">
            <CardContent className="p-4 text-center">
              <Zap className="w-6 h-6 mx-auto mb-2 text-yellow-400 animate-bounce" />
              <div className="text-2xl font-bold text-yellow-300">{wpm}</div>
              <div className="text-sm text-blue-200">WPM</div>
              <div className="text-xs text-muted-foreground">
                Target: {lesson.minWPM}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur border-white/20 transition-all hover:scale-105">
            <CardContent className="p-4 text-center">
              <Target className="w-6 h-6 mx-auto mb-2 text-green-400 animate-pulse" />
              <div className="text-2xl font-bold text-green-300">
                {accuracy}%
              </div>
              <div className="text-sm text-blue-200">Accuracy</div>
              <div className="text-xs text-muted-foreground">
                Target: {lesson.minAccuracy}%
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur border-white/20 transition-all hover:scale-105">
            <CardContent className="p-4 text-center">
              <Clock className="w-6 h-6 mx-auto mb-2 text-red-400" />
              <div className="text-2xl font-bold text-red-300">{errors}</div>
              <div className="text-sm text-blue-200">Errors</div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur border-white/20 transition-all hover:scale-105">
            <CardContent className="p-4 text-center">
              <Trophy className="w-6 h-6 mx-auto mb-2 text-purple-400 animate-spin" />
              <div className="text-2xl font-bold text-purple-300">
                {maxCombo}
              </div>
              <div className="text-sm text-blue-200">Best Combo</div>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur border-white/20 transition-all hover:scale-105">
            <CardContent className="p-4 text-center">
              <Star className="w-6 h-6 mx-auto mb-2 text-blue-400 animate-pulse" />
              <div className="text-2xl font-bold text-blue-300">
                {completedWords.length}
              </div>
              <div className="text-sm text-blue-200">Words Done</div>
              {completedWords.length > 0 && (
                <div className="text-xs text-green-300">
                  Avg:{" "}
                  {Math.round(
                    completedWords.reduce((sum, word) => sum + word.wpm, 0) /
                      completedWords.length
                  )}{" "}
                  WPM
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Words Display */}
        {completedWords.length > 0 && (
          <Card className="mb-6 bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-400" />
                Recent Words Completed
              </h3>
              <div className="flex flex-wrap gap-2">
                {completedWords.slice(-8).map((wordData, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-r from-green-500/20 to-blue-500/20 px-3 py-1 rounded-full border border-green-500/30 text-sm"
                  >
                    <span className="text-white font-mono">
                      {wordData.word}
                    </span>
                    <span className="text-green-300 ml-2 font-bold">
                      {wordData.wpm} WPM
                    </span>
                  </div>
                ))}
                {completedWords.length > 8 && (
                  <div className="text-blue-300 text-sm self-center">
                    +{completedWords.length - 8} more...
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Enhanced Progress */}
        <Card className="mb-6 bg-white/10 backdrop-blur border-white/20">
          <CardContent className="p-4">
            <div className="flex justify-between text-sm text-blue-200 mb-2">
              <span>Lesson Progress</span>
              <span>{Math.round(overallProgress)}%</span>
            </div>
            <Progress value={overallProgress} className="h-4 shadow-inner">
              <div
                className="absolute inset-0 bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 opacity-75 rounded-full"
                style={{
                  width: `${overallProgress}%`,
                  transition: "width 0.3s ease",
                }}
              />
            </Progress>
          </CardContent>
        </Card>

        {/* Enhanced Typing Area */}
        <Card className="mb-8 bg-white/5 backdrop-blur border-white/20 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-white flex items-center justify-between">
              <span className="animate-pulse">
                Text {currentTextIndex + 1} of {lesson.texts.length}
              </span>
              <Button
                onClick={resetCurrentText}
                variant="outline"
                size="sm"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 transition-all hover:scale-110"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-black/40 p-6 rounded-lg mb-4 min-h-[120px] border border-white/10 shadow-inner">
              <div className="text-xl leading-relaxed font-mono">
                {currentText.split("").map((char, index) => (
                  <span key={index} className={getCharacterClass(index)}>
                    {char === " " ? "\u00A0" : char}
                  </span>
                ))}
              </div>
              {/* Word completion hint */}
              <div className="text-xs text-blue-300 mt-2 opacity-75">
                💡 Complete words faster for higher-pitched celebration sounds!
              </div>
            </div>

            <div className="mb-4">
              <div className="flex justify-between text-sm text-blue-200 mb-1">
                <span>Current Text Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-3">
                <div
                  className="absolute inset-0 bg-gradient-to-r from-blue-400 to-green-400 opacity-75 rounded-full"
                  style={{
                    width: `${progress}%`,
                    transition: "width 0.2s ease",
                  }}
                />
              </Progress>
            </div>

            <textarea
              ref={inputRef}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              className="w-full h-24 bg-black/40 border-2 border-white/20 rounded-lg p-4 text-white text-lg font-mono resize-none focus:outline-none focus:ring-4 focus:ring-blue-400/50 focus:border-blue-400 transition-all"
              placeholder="Start typing here..."
              disabled={isComplete}
            />
          </CardContent>
        </Card>

        {/* Enhanced Results */}
        {isComplete && (
          <Card className="bg-gradient-to-r from-green-600 to-blue-600 border-green-500/50 animate-bounce shadow-2xl">
            <CardHeader>
              <CardTitle className="text-white text-2xl flex items-center gap-2">
                <Trophy className="w-8 h-8 animate-spin" />
                Lesson Complete! 🎉
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
                <div className="animate-pulse">
                  <div className="text-3xl font-bold text-white">{wpm}</div>
                  <div className="text-green-100">Words per minute</div>
                </div>
                <div className="animate-pulse">
                  <div className="text-3xl font-bold text-white">
                    {accuracy}%
                  </div>
                  <div className="text-green-100">Accuracy</div>
                </div>
                <div className="animate-pulse">
                  <div className="text-3xl font-bold text-white">{errors}</div>
                  <div className="text-green-100">Total errors</div>
                </div>
                <div className="animate-pulse">
                  <div className="text-3xl font-bold text-white">
                    {maxCombo}
                  </div>
                  <div className="text-green-100">Best combo</div>
                </div>
                <div className="animate-pulse">
                  <div className="text-3xl font-bold text-white">
                    {completedWords.length}
                  </div>
                  <div className="text-green-100">Words completed</div>
                  {completedWords.length > 0 && (
                    <div className="text-sm text-green-200 mt-1">
                      Fastest: {Math.max(...completedWords.map((w) => w.wpm))}{" "}
                      WPM
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 text-center">
                {wpm >= lesson.minWPM && accuracy >= lesson.minAccuracy ? (
                  <div className="mb-4">
                    <Badge className="bg-green-500 text-white mb-2 animate-bounce">
                      ✅ Lesson Passed!
                    </Badge>
                    {lesson.badge && (
                      <div className="text-yellow-200 animate-pulse">
                        🏆 Badge Earned: {lesson.badge}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mb-4">
                    <Badge variant="destructive" className="mb-2 animate-pulse">
                      📈 Keep Practicing
                    </Badge>
                    <div className="text-blue-100 text-sm">
                      Need: {lesson.minWPM} WPM and {lesson.minAccuracy}%
                      accuracy to pass
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-4 justify-center">
                <Button
                  onClick={() => {
                    setIsComplete(false);
                    setCurrentTextIndex(0);
                    setCompletedWords([]);
                    setCurrentWordStartTime(null);
                    setCurrentWordStartIndex(0);
                    setWordCompleteEffect(null);
                    resetCurrentText();
                  }}
                  className="bg-white/20 hover:bg-white/30 text-white transition-all hover:scale-110"
                >
                  Practice Again
                </Button>
                <Button
                  onClick={onBack}
                  variant="outline"
                  className="border-white/50 text-white hover:bg-white/10 transition-all hover:scale-110"
                >
                  Back to Lessons
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <style jsx>{`
        @keyframes float-up {
          0% {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translateY(-100px) scale(0);
            opacity: 0;
          }
        }

        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-5px);
          }
          75% {
            transform: translateX(5px);
          }
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default LessonInterface;
