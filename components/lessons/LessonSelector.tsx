import { useState } from 'react';
import { ArrowLeft, Play, Lock, Star, Trophy, Target, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { lessons, getUserProgress } from '@/data/lessons';

interface LessonSelectorProps {
  onBack: () => void;
  onSelectLesson: (lessonId: string) => void;
  userStats: any;
}

const LessonSelector = ({ onBack, onSelectLesson, userStats }: LessonSelectorProps) => {
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  
  const progress = getUserProgress(userStats);
  
  const filteredLessons = lessons.filter(lesson => 
    selectedDifficulty === 'all' || lesson.difficulty === selectedDifficulty
  );

  const isLessonUnlocked = (lessonIndex: number) => {
    if (lessonIndex === 0) return true; // First lesson always unlocked
    
    const previousLesson = lessons[lessonIndex - 1];
    const previousLessonStats = userStats.lessons?.[previousLesson.id];
    
    return previousLessonStats?.completed && 
           previousLessonStats.bestWPM >= previousLesson.minWPM &&
           previousLessonStats.bestAccuracy >= previousLesson.minAccuracy;
  };

  const getLessonStats = (lessonId: string) => {
    return userStats.lessons?.[lessonId] || {
      completed: false,
      bestWPM: 0,
      bestAccuracy: 0,
      stars: 0,
      attempts: 0
    };
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'intermediate': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'advanced': return 'bg-red-500/20 text-red-300 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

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
            <h1 className="text-4xl font-bold">📚 Typing Lessons</h1>
            <p className="text-blue-200">Master touch typing with structured curriculum</p>
          </div>
        </div>

        {/* Progress Overview */}
        <Card className="mb-8 bg-white/10 backdrop-blur border-white/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Trophy className="w-6 h-6 text-yellow-400" />
              Your Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-white">{progress.completed}</div>
                <div className="text-blue-200">Lessons Completed</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">{progress.total}</div>
                <div className="text-blue-200">Total Lessons</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">{Math.round(progress.percentage)}%</div>
                <div className="text-blue-200">Course Progress</div>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-sm text-blue-200 mb-2">
                <span>Overall Progress</span>
                <span>{Math.round(progress.percentage)}%</span>
              </div>
              <Progress value={progress.percentage} className="h-3" />
            </div>
          </CardContent>
        </Card>

        {/* Difficulty Filter */}
        <Card className="mb-6 bg-white/10 backdrop-blur border-white/20">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-3">
              <Button
                variant={selectedDifficulty === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedDifficulty('all')}
                className={selectedDifficulty === 'all' ? '' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}
              >
                All Lessons
              </Button>
              <Button
                variant={selectedDifficulty === 'beginner' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedDifficulty('beginner')}
                className={selectedDifficulty === 'beginner' ? 'bg-green-600' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}
              >
                Beginner
              </Button>
              <Button
                variant={selectedDifficulty === 'intermediate' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedDifficulty('intermediate')}
                className={selectedDifficulty === 'intermediate' ? 'bg-yellow-600' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}
              >
                Intermediate
              </Button>
              <Button
                variant={selectedDifficulty === 'advanced' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedDifficulty('advanced')}
                className={selectedDifficulty === 'advanced' ? 'bg-red-600' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}
              >
                Advanced
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Lessons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLessons.map((lesson, index) => {
            const originalIndex = lessons.findIndex(l => l.id === lesson.id);
            const isUnlocked = isLessonUnlocked(originalIndex);
            const stats = getLessonStats(lesson.id);
            const isPassed = stats.bestWPM >= lesson.minWPM && stats.bestAccuracy >= lesson.minAccuracy;

            return (
              <Card 
                key={lesson.id}
                className={`bg-white/5 backdrop-blur border-white/20 transition-all duration-200 ${
                  isUnlocked 
                    ? 'hover:bg-white/10 hover:scale-105 cursor-pointer' 
                    : 'opacity-60 cursor-not-allowed'
                } ${isPassed ? 'ring-2 ring-green-500/50' : ''}`}
                onClick={() => isUnlocked && onSelectLesson(lesson.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-white text-lg flex items-center gap-2">
                        {isUnlocked ? (
                          <Play className="w-5 h-5 text-green-400" />
                        ) : (
                          <Lock className="w-5 h-5 text-gray-400" />
                        )}
                        {lesson.title}
                      </CardTitle>
                      <p className="text-blue-200 text-sm mt-1">{lesson.description}</p>
                    </div>
                    {isPassed && (
                      <Trophy className="w-6 h-6 text-yellow-400 flex-shrink-0" />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Difficulty Badge */}
                    <Badge className={`${getDifficultyColor(lesson.difficulty)}`}>
                      {lesson.difficulty.charAt(0).toUpperCase() + lesson.difficulty.slice(1)}
                    </Badge>

                    {/* Target Keys */}
                    {lesson.targetKeys.length > 0 && (
                      <div>
                        <div className="text-xs text-blue-300 mb-2">Focus Keys:</div>
                        <div className="flex flex-wrap gap-1">
                          {lesson.targetKeys.slice(0, 8).map((key, idx) => (
                            <span 
                              key={idx}
                              className="bg-yellow-500/20 text-yellow-200 px-2 py-1 rounded text-xs font-mono"
                            >
                              {key === ' ' ? '␣' : key}
                            </span>
                          ))}
                          {lesson.targetKeys.length > 8 && (
                            <span className="text-blue-300 text-xs">+{lesson.targetKeys.length - 8} more</span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Requirements */}
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Target className="w-4 h-4 text-blue-400" />
                        <span className="text-blue-200">{lesson.minWPM} WPM</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-green-400" />
                        <span className="text-blue-200">{lesson.minAccuracy}%</span>
                      </div>
                    </div>

                    {/* Stats if attempted */}
                    {stats.attempts > 0 && (
                      <div className="bg-black/20 p-3 rounded-lg">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <div className="text-yellow-400">{stats.bestWPM} WPM</div>
                            <div className="text-xs text-blue-300">Best Speed</div>
                          </div>
                          <div>
                            <div className="text-green-400">{stats.bestAccuracy}%</div>
                            <div className="text-xs text-blue-300">Best Accuracy</div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex gap-1">
                            {[1, 2, 3].map((star) => (
                              <Star 
                                key={star} 
                                className={`w-4 h-4 ${
                                  star <= stats.stars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-400'
                                }`} 
                              />
                            ))}
                          </div>
                          <div className="text-xs text-blue-300">
                            {stats.attempts} attempt{stats.attempts !== 1 ? 's' : ''}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Badge */}
                    {lesson.badge && isPassed && (
                      <div className="text-center">
                        <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
                          🏆 {lesson.badge}
                        </Badge>
                      </div>
                    )}

                    {/* Action Button */}
                    <Button 
                      className={`w-full ${
                        isUnlocked 
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700' 
                          : 'bg-gray-600 cursor-not-allowed'
                      }`}
                      disabled={!isUnlocked}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isUnlocked) onSelectLesson(lesson.id);
                      }}
                    >
                      {!isUnlocked ? (
                        <>
                          <Lock className="w-4 h-4 mr-2" />
                          Locked
                        </>
                      ) : stats.attempts > 0 ? (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          {isPassed ? 'Practice Again' : 'Continue'}
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Start Lesson
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LessonSelector;