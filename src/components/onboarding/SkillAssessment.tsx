
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Clock, Target, Zap } from 'lucide-react';

interface SkillAssessmentProps {
  onComplete: (results: AssessmentResults) => void;
}

interface AssessmentResults {
  wpm: number;
  accuracy: number;
  level: 'beginner' | 'intermediate' | 'advanced';
}

const SkillAssessment = ({ onComplete }: SkillAssessmentProps) => {
  const [currentPhase, setCurrentPhase] = useState<'intro' | 'typing' | 'results'>('intro');
  const [timeLeft, setTimeLeft] = useState(60);
  const [typedText, setTypedText] = useState('');
  const [errors, setErrors] = useState(0);
  const [isActive, setIsActive] = useState(false);

  const assessmentText = "The quick brown fox jumps over the lazy dog. This pangram contains every letter of the alphabet at least once. Typing practice helps improve both speed and accuracy. Regular practice sessions can significantly boost your typing skills over time.";

  const [results, setResults] = useState<AssessmentResults | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      completeAssessment();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const startAssessment = () => {
    setCurrentPhase('typing');
    setIsActive(true);
  };

  const handleTyping = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    
    // Calculate errors
    let errorCount = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] !== assessmentText[i]) {
        errorCount++;
      }
    }
    
    setErrors(errorCount);
    setTypedText(value);
  };

  const completeAssessment = () => {
    setIsActive(false);
    
    const minutes = (60 - timeLeft) / 60;
    const words = typedText.length / 5;
    const grossWPM = words / minutes;
    const accuracy = Math.max(0, ((typedText.length - errors) / typedText.length) * 100);
    const netWPM = Math.max(0, grossWPM - (errors / minutes));
    
    let level: 'beginner' | 'intermediate' | 'advanced' = 'beginner';
    if (netWPM >= 60 && accuracy >= 95) {
      level = 'advanced';
    } else if (netWPM >= 35 && accuracy >= 85) {
      level = 'intermediate';
    }
    
    const assessmentResults = {
      wpm: Math.round(netWPM),
      accuracy: Math.round(accuracy),
      level
    };
    
    setResults(assessmentResults);
    setCurrentPhase('results');
  };

  const finishAssessment = () => {
    if (results) {
      onComplete(results);
    }
  };

  const progress = ((60 - timeLeft) / 60) * 100;

  if (currentPhase === 'intro') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white flex items-center justify-center p-4">
        <Card className="w-full max-w-xl bg-white/10 backdrop-blur border-white/20">
          <CardHeader className="text-center">
            <div className="text-4xl mb-4">📊</div>
            <CardTitle className="text-2xl font-bold text-white">
              Skill Assessment
            </CardTitle>
            <p className="text-blue-200 mt-2">
              Let's measure your current typing abilities
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
                <Clock className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="text-white font-medium">Duration: 60 seconds</p>
                  <p className="text-sm text-blue-200">Type as much as you can</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
                <Target className="w-5 h-5 text-green-400" />
                <div>
                  <p className="text-white font-medium">Focus on accuracy</p>
                  <p className="text-sm text-blue-200">Quality over speed</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
                <Zap className="w-5 h-5 text-yellow-400" />
                <div>
                  <p className="text-white font-medium">Stay relaxed</p>
                  <p className="text-sm text-blue-200">This helps us personalize your experience</p>
                </div>
              </div>
            </div>

            <Button 
              onClick={startAssessment}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
              size="lg"
            >
              Start Assessment
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (currentPhase === 'typing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white flex items-center justify-center p-4">
        <Card className="w-full max-w-4xl bg-white/10 backdrop-blur border-white/20">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-xl text-white">Typing Assessment</CardTitle>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">{timeLeft}s</div>
                  <div className="text-sm text-blue-200">Time left</div>
                </div>
              </div>
            </div>
            <Progress value={progress} className="mt-4" />
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="bg-white/5 p-4 rounded-lg">
              <p className="text-lg leading-relaxed text-white font-mono">
                {assessmentText}
              </p>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-blue-200">Type the text above:</span>
                <span className="text-blue-200">
                  {typedText.length}/{assessmentText.length} characters
                </span>
              </div>
              <textarea
                value={typedText}
                onChange={handleTyping}
                className="w-full h-32 p-4 bg-white/10 border border-white/20 rounded-lg text-white font-mono resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Start typing here..."
                disabled={!isActive}
                autoFocus
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-3 rounded-lg text-center">
                <div className="text-2xl font-bold text-white">{errors}</div>
                <div className="text-sm text-blue-200">Errors</div>
              </div>
              <div className="bg-white/5 p-3 rounded-lg text-center">
                <div className="text-2xl font-bold text-white">
                  {Math.round(((typedText.length - errors) / Math.max(1, typedText.length)) * 100)}%
                </div>
                <div className="text-sm text-blue-200">Accuracy</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (currentPhase === 'results' && results) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white flex items-center justify-center p-4">
        <Card className="w-full max-w-xl bg-white/10 backdrop-blur border-white/20">
          <CardHeader className="text-center">
            <div className="text-4xl mb-4">🎉</div>
            <CardTitle className="text-2xl font-bold text-white">
              Assessment Complete!
            </CardTitle>
            <p className="text-blue-200 mt-2">
              Here are your results
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-4 rounded-lg text-center">
                <div className="text-3xl font-bold text-yellow-400">{results.wpm}</div>
                <div className="text-sm text-blue-200">Words per minute</div>
              </div>
              <div className="bg-white/5 p-4 rounded-lg text-center">
                <div className="text-3xl font-bold text-green-400">{results.accuracy}%</div>
                <div className="text-sm text-blue-200">Accuracy</div>
              </div>
            </div>
            
            <div className="bg-white/5 p-4 rounded-lg text-center">
              <div className="text-xl font-bold text-white mb-2">
                Your Level: {results.level.charAt(0).toUpperCase() + results.level.slice(1)}
              </div>
              <div className="text-sm text-blue-200">
                {results.level === 'beginner' && "Perfect starting point! We'll help you build strong foundations."}
                {results.level === 'intermediate' && "Great job! You're ready for more advanced challenges."}
                {results.level === 'advanced' && "Impressive! You're ready for our most challenging content."}
              </div>
            </div>

            <Button 
              onClick={finishAssessment}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
              size="lg"
            >
              Continue to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
};

export default SkillAssessment;
