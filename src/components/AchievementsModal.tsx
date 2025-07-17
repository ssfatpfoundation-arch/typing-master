
import React, { useState } from 'react';
import { Trophy, Target, Zap, Calendar, Award, Star } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const AchievementsModal = ({ open, onClose }) => {
  const achievements = [
    {
      id: 'first-words',
      title: 'First Steps',
      description: 'Type your first 100 words',
      icon: '🎯',
      unlocked: true,
      progress: 100,
      category: 'Progress'
    },
    {
      id: 'speed-demon',
      title: 'Speed Demon',
      description: 'Reach 50 WPM',
      icon: '⚡',
      unlocked: true,
      progress: 100,
      category: 'Speed'
    },
    {
      id: 'week-streak',
      title: 'Dedicated Typist',
      description: 'Maintain a 7-day streak',
      icon: '🔥',
      unlocked: true,
      progress: 100,
      category: 'Consistency'
    },
    {
      id: 'word-warrior',
      title: 'Word Warrior',
      description: 'Complete your first mini-game',
      icon: '⚔️',
      unlocked: true,
      progress: 100,
      category: 'Games'
    },
    {
      id: 'accuracy-master',
      title: 'Accuracy Master',
      description: 'Achieve 95% accuracy',
      icon: '🎪',
      unlocked: false,
      progress: 92,
      category: 'Accuracy'
    },
    {
      id: 'lightning-fast',
      title: 'Lightning Fast',
      description: 'Reach 80 WPM',
      icon: '⚡',
      unlocked: false,
      progress: 56,
      category: 'Speed'
    },
    {
      id: 'month-streak',
      title: 'Consistent Champion',
      description: 'Maintain a 30-day streak',
      icon: '📅',
      unlocked: false,
      progress: 23,
      category: 'Consistency'
    },
    {
      id: 'game-master',
      title: 'Game Master',
      description: 'Win 50 mini-games',
      icon: '🏆',
      unlocked: false,
      progress: 8,
      category: 'Games'
    },
    {
      id: 'perfect-round',
      title: 'Perfectionist',
      description: 'Complete a round with 100% accuracy',
      icon: '💎',
      unlocked: false,
      progress: 0,
      category: 'Accuracy'
    },
    {
      id: 'typing-god',
      title: 'Typing God',
      description: 'Reach 120 WPM',
      icon: '👑',
      unlocked: false,
      progress: 0,
      category: 'Speed'
    }
  ];

  const categories = ['All', 'Progress', 'Speed', 'Accuracy', 'Consistency', 'Games'];
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredAchievements = selectedCategory === 'All' 
    ? achievements 
    : achievements.filter(achievement => achievement.category === selectedCategory);

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalCount = achievements.length;

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Speed': return Zap;
      case 'Accuracy': return Target;
      case 'Consistency': return Calendar;
      case 'Games': return Trophy;
      case 'Progress': return Star;
      default: return Award;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 border-white/20 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-400" />
            Achievements ({unlockedCount}/{totalCount})
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress Overview */}
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4">
              <div className="flex justify-between text-sm text-blue-200 mb-2">
                <span>Overall Progress</span>
                <span>{unlockedCount}/{totalCount} Unlocked</span>
              </div>
              <Progress value={(unlockedCount / totalCount) * 100} className="h-3" />
            </CardContent>
          </Card>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const IconComponent = getCategoryIcon(category);
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/10 text-blue-200 hover:bg-white/20'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  {category}
                </button>
              );
            })}
          </div>

          {/* Achievements Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
            {filteredAchievements.map((achievement) => (
              <Card 
                key={achievement.id} 
                className={`${
                  achievement.unlocked 
                    ? 'bg-gradient-to-br from-yellow-600/20 to-orange-600/20 border-yellow-500/30' 
                    : 'bg-white/5 border-white/20'
                } backdrop-blur transition-all hover:scale-105`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className={`text-3xl ${achievement.unlocked ? '' : 'grayscale opacity-50'}`}>
                      {achievement.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-bold ${achievement.unlocked ? 'text-yellow-400' : 'text-white'}`}>
                        {achievement.title}
                      </h3>
                      <p className="text-sm text-blue-200 mb-2">{achievement.description}</p>
                      
                      {!achievement.unlocked && (
                        <div>
                          <div className="flex justify-between text-xs text-blue-300 mb-1">
                            <span>Progress</span>
                            <span>{achievement.progress}%</span>
                          </div>
                          <Progress value={achievement.progress} className="h-2" />
                        </div>
                      )}

                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-xs px-2 py-1 rounded ${
                          achievement.unlocked ? 'bg-green-500/20 text-green-300' : 'bg-gray-500/20 text-gray-400'
                        }`}>
                          {achievement.unlocked ? 'Unlocked' : 'Locked'}
                        </span>
                        <span className="text-xs text-blue-300 bg-blue-500/20 px-2 py-1 rounded">
                          {achievement.category}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Achievement Categories Summary */}
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4">
              <h3 className="text-lg font-bold text-white mb-3">Category Progress</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {categories.slice(1).map((category) => {
                  const categoryAchievements = achievements.filter(a => a.category === category);
                  const unlockedInCategory = categoryAchievements.filter(a => a.unlocked).length;
                  const IconComponent = getCategoryIcon(category);
                  
                  return (
                    <div key={category} className="text-center p-3 bg-white/5 rounded-lg">
                      <IconComponent className="w-6 h-6 mx-auto mb-2 text-blue-400" />
                      <div className="text-sm font-semibold text-white">
                        {unlockedInCategory}/{categoryAchievements.length}
                      </div>
                      <div className="text-xs text-blue-200">{category}</div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AchievementsModal;
