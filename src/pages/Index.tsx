
import { useState, useEffect } from 'react';
import { Play, Trophy, Target, Zap, Clock, Award, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import TypingInterface from '@/components/TypingInterface';
import LessonSelector from '@/components/lessons/LessonSelector';
import LessonInterface from '@/components/lessons/LessonInterface';
import WordWarrior from '@/components/games/WordWarrior';
import TypeRacer from '@/components/games/TypeRacer';
import StatsModal from '@/components/StatsModal';
import AchievementsModal from '@/components/AchievementsModal';
import AuthPage from '@/components/auth/AuthPage';
import { getLessonById } from '@/data/lessons';

const Index = () => {
  const [currentView, setCurrentView] = useState('auth');
  const [user, setUser] = useState<any>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [userStats, setUserStats] = useState({
    level: 1,
    xp: 750,
    xpToNext: 1000,
    wpm: 45,
    accuracy: 92,
    streak: 7,
    totalGames: 23,
    totalWords: 1247,
    lessons: {},
    achievements: [],
    goals: []
  });

  const [showStats, setShowStats] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);

  // Check if user is already logged in (in real app, this would check localStorage or token)
  useEffect(() => {
    const savedUser = localStorage.getItem('typingmaster_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setCurrentView('dashboard');
      
      // If user has assessment data, update stats
      if (userData.assessment) {
        setUserStats(prev => ({
          ...prev,
          wpm: userData.assessment.wpm,
          accuracy: userData.assessment.accuracy,
          level: userData.assessment.level === 'beginner' ? 1 : userData.assessment.level === 'intermediate' ? 3 : 5
        }));
      }
    }
  }, []);

  const handleAuthComplete = (userData: any) => {
    setUser(userData);
    localStorage.setItem('typingmaster_user', JSON.stringify(userData));
    setCurrentView('dashboard');
    
    // If user completed assessment, update stats
    if (userData.assessment) {
      setUserStats(prev => ({
        ...prev,
        wpm: userData.assessment.wpm,
        accuracy: userData.assessment.accuracy,
        level: userData.assessment.level === 'beginner' ? 1 : userData.assessment.level === 'intermediate' ? 3 : 5
      }));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('typingmaster_user');
    setUser(null);
    setCurrentView('auth');
  };

  // Calculate level progress percentage
  const levelProgress = (userStats.xp / userStats.xpToNext) * 100;

  const miniGames = [
    {
      id: 'word-warrior',
      title: 'Word Warrior',
      description: 'Defend against falling words!',
      icon: '⚔️',
      difficulty: 'Medium',
      estimatedTime: '3-5 min'
    },
    {
      id: 'type-racer',
      title: 'Type Racer',
      description: 'Race against time and opponents',
      icon: '🏎️',
      difficulty: 'Hard',
      estimatedTime: '2-4 min'
    },
    {
      id: 'coming-soon',
      title: 'Letter Hunt',
      description: 'Find patterns in the grid',
      icon: '🎯',
      difficulty: 'Easy',
      estimatedTime: '1-3 min',
      comingSoon: true
    }
  ];

  const quickStats = [
    {
      label: 'Current WPM',
      value: userStats.wpm,
      icon: Zap,
      color: 'text-yellow-500'
    },
    {
      label: 'Accuracy',
      value: `${userStats.accuracy}%`,
      icon: Target,
      color: 'text-green-500'
    },
    {
      label: 'Streak',
      value: `${userStats.streak} days`,
      icon: Clock,
      color: 'text-blue-500'
    },
    {
      label: 'Level',
      value: userStats.level,
      icon: Trophy,
      color: 'text-purple-500'
    }
  ];

  const renderDashboard = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-yellow-400 to-purple-400 bg-clip-text text-transparent">
              ⌨️ TypingMaster
            </h1>
            <div className="flex items-center space-x-4">
              <span className="text-blue-200">Welcome, {user?.name}</span>
              <Button onClick={handleLogout} variant="outline" size="sm">
                Logout
              </Button>
            </div>
          </div>
          <p className="text-xl text-blue-200">Level up your typing skills through epic challenges!</p>
        </div>

        {/* User Progress Card */}
        <Card className="mb-8 bg-white/10 backdrop-blur border-white/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Award className="w-6 h-6 text-yellow-400" />
              Level {userStats.level} Typist
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm text-blue-200 mb-1">
                  <span>Progress to Level {userStats.level + 1}</span>
                  <span>{userStats.xp}/{userStats.xpToNext} XP</span>
                </div>
                <Progress value={levelProgress} className="h-3" />
              </div>
              
              {/* Quick Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                {quickStats.map((stat, index) => (
                  <div key={index} className="text-center p-3 bg-white/5 rounded-lg border border-white/10">
                    <stat.icon className={`w-6 h-6 mx-auto mb-2 ${stat.color}`} />
                    <div className="text-2xl font-bold text-white">{stat.value}</div>
                    <div className="text-sm text-blue-200">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-green-600 to-green-700 border-green-500/50 hover:scale-105 transition-transform cursor-pointer"
                onClick={() => setCurrentView('lessons')}>
            <CardContent className="p-6 text-center">
              <Play className="w-12 h-12 mx-auto mb-4 text-white" />
              <h3 className="text-xl font-bold text-white mb-2">Structured Lessons</h3>
              <p className="text-green-100">Learn with guided curriculum</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-600 to-purple-700 border-purple-500/50 hover:scale-105 transition-transform cursor-pointer"
                onClick={() => setShowStats(true)}>
            <CardContent className="p-6 text-center">
              <TrendingUp className="w-12 h-12 mx-auto mb-4 text-white" />
              <h3 className="text-xl font-bold text-white mb-2">View Stats</h3>
              <p className="text-purple-100">Track your progress over time</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-600 to-orange-600 border-yellow-500/50 hover:scale-105 transition-transform cursor-pointer"
                onClick={() => setShowAchievements(true)}>
            <CardContent className="p-6 text-center">
              <Trophy className="w-12 h-12 mx-auto mb-4 text-white" />
              <h3 className="text-xl font-bold text-white mb-2">Achievements</h3>
              <p className="text-yellow-100">View your earned badges</p>
            </CardContent>
          </Card>
        </div>

        {/* Mini Games Section */}
        <Card className="bg-white/10 backdrop-blur border-white/20">
          <CardHeader>
            <CardTitle className="text-white text-2xl">🎮 Mini Games</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              {miniGames.map((game) => (
                <Card key={game.id} 
                      className={`bg-white/5 border-white/20 hover:bg-white/10 transition-colors ${
                        game.comingSoon ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:scale-105 transition-transform'
                      }`}
                      onClick={() => !game.comingSoon && setCurrentView(game.id)}>
                  <CardContent className="p-6 text-center">
                    <div className="text-4xl mb-4">{game.icon}</div>
                    <h3 className="text-xl font-bold text-white mb-2">{game.title}</h3>
                    <p className="text-blue-200 mb-4">{game.description}</p>
                    <div className="space-y-2">
                      <div className="text-sm text-blue-300">
                        <span className="inline-block bg-blue-500/20 px-2 py-1 rounded">
                          {game.difficulty}
                        </span>
                      </div>
                      <div className="text-sm text-blue-300">{game.estimatedTime}</div>
                      {game.comingSoon && (
                        <div className="text-sm text-yellow-400 font-semibold">Coming Soon!</div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <StatsModal open={showStats} onClose={() => setShowStats(false)} stats={userStats} />
      <AchievementsModal open={showAchievements} onClose={() => setShowAchievements(false)} />
    </div>
  );

  if (currentView === 'auth') {
    return <AuthPage onAuthComplete={handleAuthComplete} />;
  }

  if (currentView === 'lessons') {
    return (
      <LessonSelector 
        onBack={() => setCurrentView('dashboard')} 
        onSelectLesson={(lessonId) => {
          setSelectedLessonId(lessonId);
          setCurrentView('lesson');
        }}
        userStats={userStats}
      />
    );
  }

  if (currentView === 'lesson' && selectedLessonId) {
    const lesson = getLessonById(selectedLessonId);
    if (!lesson) {
      setCurrentView('lessons');
      return null;
    }
    
    return (
      <LessonInterface 
        lesson={lesson}
        onBack={() => setCurrentView('lessons')} 
        onComplete={() => setCurrentView('lessons')}
        onStatsUpdate={setUserStats}
      />
    );
  }

  if (currentView === 'practice') {
    return <TypingInterface onBack={() => setCurrentView('dashboard')} onStatsUpdate={setUserStats} />;
  }

  if (currentView === 'word-warrior') {
    return <WordWarrior onBack={() => setCurrentView('dashboard')} onStatsUpdate={setUserStats} />;
  }

  if (currentView === 'type-racer') {
    return <TypeRacer onBack={() => setCurrentView('dashboard')} onStatsUpdate={setUserStats} />;
  }

  return renderDashboard();
};

export default Index;
