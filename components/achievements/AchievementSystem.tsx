import { Badge, Trophy, Target, Zap, Clock, Star, Award } from 'lucide-react';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: any;
  category: 'speed' | 'accuracy' | 'consistency' | 'milestone' | 'special';
  requirement: {
    type: string;
    value: number;
    comparison?: 'gte' | 'lte' | 'eq';
  };
  xpReward: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlocked?: boolean;
  progress?: number;
}

export const achievements: Achievement[] = [
  // Speed Achievements
  {
    id: 'speed-10',
    title: 'Getting Started',
    description: 'Type at 10 WPM',
    icon: Zap,
    category: 'speed',
    requirement: { type: 'wpm', value: 10, comparison: 'gte' },
    xpReward: 50,
    rarity: 'common'
  },
  {
    id: 'speed-25',
    title: 'Picking Up Speed',
    description: 'Reach 25 WPM',
    icon: Zap,
    category: 'speed',
    requirement: { type: 'wpm', value: 25, comparison: 'gte' },
    xpReward: 100,
    rarity: 'common'
  },
  {
    id: 'speed-40',
    title: 'Average Typist',
    description: 'Type at 40 WPM',
    icon: Zap,
    category: 'speed',
    requirement: { type: 'wpm', value: 40, comparison: 'gte' },
    xpReward: 200,
    rarity: 'rare'
  },
  {
    id: 'speed-60',
    title: 'Fast Fingers',
    description: 'Achieve 60 WPM',
    icon: Zap,
    category: 'speed',
    requirement: { type: 'wpm', value: 60, comparison: 'gte' },
    xpReward: 400,
    rarity: 'epic'
  },
  {
    id: 'speed-80',
    title: 'Speed Demon',
    description: 'Blaze through at 80 WPM',
    icon: Zap,
    category: 'speed',
    requirement: { type: 'wpm', value: 80, comparison: 'gte' },
    xpReward: 800,
    rarity: 'legendary'
  },
  {
    id: 'speed-100',
    title: 'Typing Master',
    description: 'Reach the elite 100 WPM',
    icon: Trophy,
    category: 'speed',
    requirement: { type: 'wpm', value: 100, comparison: 'gte' },
    xpReward: 1500,
    rarity: 'legendary'
  },

  // Accuracy Achievements
  {
    id: 'accuracy-90',
    title: 'Precise Typist',
    description: 'Maintain 90% accuracy',
    icon: Target,
    category: 'accuracy',
    requirement: { type: 'accuracy', value: 90, comparison: 'gte' },
    xpReward: 100,
    rarity: 'common'
  },
  {
    id: 'accuracy-95',
    title: 'Sharp Shooter',
    description: 'Achieve 95% accuracy',
    icon: Target,
    category: 'accuracy',
    requirement: { type: 'accuracy', value: 95, comparison: 'gte' },
    xpReward: 250,
    rarity: 'rare'
  },
  {
    id: 'accuracy-98',
    title: 'Perfectionist',
    description: 'Nearly perfect with 98% accuracy',
    icon: Target,
    category: 'accuracy',
    requirement: { type: 'accuracy', value: 98, comparison: 'gte' },
    xpReward: 500,
    rarity: 'epic'
  },
  {
    id: 'accuracy-100',
    title: 'Flawless Victory',
    description: 'Perfect 100% accuracy',
    icon: Star,
    category: 'accuracy',
    requirement: { type: 'accuracy', value: 100, comparison: 'gte' },
    xpReward: 1000,
    rarity: 'legendary'
  },

  // Milestone Achievements
  {
    id: 'lessons-5',
    title: 'Student',
    description: 'Complete 5 lessons',
    icon: Badge,
    category: 'milestone',
    requirement: { type: 'lessonsCompleted', value: 5, comparison: 'gte' },
    xpReward: 200,
    rarity: 'common'
  },
  {
    id: 'lessons-10',
    title: 'Graduate',
    description: 'Complete all 10 lessons',
    icon: Trophy,
    category: 'milestone',
    requirement: { type: 'lessonsCompleted', value: 10, comparison: 'gte' },
    xpReward: 500,
    rarity: 'epic'
  },
  {
    id: 'total-words-1000',
    title: 'Word Warrior',
    description: 'Type 1,000 words total',
    icon: Award,
    category: 'milestone',
    requirement: { type: 'totalWords', value: 1000, comparison: 'gte' },
    xpReward: 300,
    rarity: 'rare'
  },
  {
    id: 'total-words-5000',
    title: 'Typing Champion',
    description: 'Type 5,000 words total',
    icon: Trophy,
    category: 'milestone',
    requirement: { type: 'totalWords', value: 5000, comparison: 'gte' },
    xpReward: 750,
    rarity: 'epic'
  },

  // Consistency Achievements
  {
    id: 'streak-3',
    title: 'Getting Into Habit',
    description: 'Practice 3 days in a row',
    icon: Clock,
    category: 'consistency',
    requirement: { type: 'streak', value: 3, comparison: 'gte' },
    xpReward: 150,
    rarity: 'common'
  },
  {
    id: 'streak-7',
    title: 'Week Warrior',
    description: 'Practice for 7 consecutive days',
    icon: Clock,
    category: 'consistency',
    requirement: { type: 'streak', value: 7, comparison: 'gte' },
    xpReward: 400,
    rarity: 'rare'
  },
  {
    id: 'streak-30',
    title: 'Dedication Master',
    description: 'Practice for 30 days straight',
    icon: Award,
    category: 'consistency',
    requirement: { type: 'streak', value: 30, comparison: 'gte' },
    xpReward: 1200,
    rarity: 'legendary'
  },

  // Special Achievements
  {
    id: 'first-lesson',
    title: 'First Steps',
    description: 'Complete your first lesson',
    icon: Star,
    category: 'special',
    requirement: { type: 'lessonsCompleted', value: 1, comparison: 'gte' },
    xpReward: 100,
    rarity: 'common'
  },
  {
    id: 'no-errors',
    title: 'Error-Free',
    description: 'Complete a lesson with zero errors',
    icon: Target,
    category: 'special',
    requirement: { type: 'perfectLesson', value: 1, comparison: 'gte' },
    xpReward: 300,
    rarity: 'rare'
  },
  {
    id: 'speed-improvement',
    title: 'Rapid Improvement',
    description: 'Improve WPM by 20 points in one session',
    icon: Zap,
    category: 'special',
    requirement: { type: 'wpmImprovement', value: 20, comparison: 'gte' },
    xpReward: 250,
    rarity: 'rare'
  }
];

export const checkAchievements = (userStats: any, previousStats?: any): Achievement[] => {
  const newAchievements: Achievement[] = [];
  const unlockedAchievements = userStats.achievements || [];
  
  for (const achievement of achievements) {
    // Skip if already unlocked
    if (unlockedAchievements.includes(achievement.id)) {
      continue;
    }

    let isUnlocked = false;
    const { type, value, comparison = 'gte' } = achievement.requirement;

    switch (type) {
      case 'wpm':
        isUnlocked = checkComparison(userStats.wpm || 0, value, comparison);
        break;
      case 'accuracy':
        isUnlocked = checkComparison(userStats.accuracy || 0, value, comparison);
        break;
      case 'lessonsCompleted':
        const completedLessons = Object.values(userStats.lessons || {}).filter(
          (lesson: any) => lesson.completed
        ).length;
        isUnlocked = checkComparison(completedLessons, value, comparison);
        break;
      case 'totalWords':
        isUnlocked = checkComparison(userStats.totalWords || 0, value, comparison);
        break;
      case 'streak':
        isUnlocked = checkComparison(userStats.streak || 0, value, comparison);
        break;
      case 'perfectLesson':
        const perfectLessons = Object.values(userStats.lessons || {}).filter(
          (lesson: any) => lesson.bestAccuracy === 100
        ).length;
        isUnlocked = checkComparison(perfectLessons, value, comparison);
        break;
      case 'wpmImprovement':
        if (previousStats) {
          const improvement = (userStats.wpm || 0) - (previousStats.wpm || 0);
          isUnlocked = checkComparison(improvement, value, comparison);
        }
        break;
    }

    if (isUnlocked) {
      newAchievements.push(achievement);
    }
  }

  return newAchievements;
};

const checkComparison = (actual: number, target: number, comparison: string): boolean => {
  switch (comparison) {
    case 'gte': return actual >= target;
    case 'lte': return actual <= target;
    case 'eq': return actual === target;
    default: return false;
  }
};

export const getAchievementProgress = (achievement: Achievement, userStats: any): number => {
  const { type, value } = achievement.requirement;
  
  switch (type) {
    case 'wpm':
      return Math.min((userStats.wpm || 0) / value, 1) * 100;
    case 'accuracy':
      return Math.min((userStats.accuracy || 0) / value, 1) * 100;
    case 'lessonsCompleted':
      const completedLessons = Object.values(userStats.lessons || {}).filter(
        (lesson: any) => lesson.completed
      ).length;
      return Math.min(completedLessons / value, 1) * 100;
    case 'totalWords':
      return Math.min((userStats.totalWords || 0) / value, 1) * 100;
    case 'streak':
      return Math.min((userStats.streak || 0) / value, 1) * 100;
    default:
      return 0;
  }
};

export const getRarityColor = (rarity: string) => {
  switch (rarity) {
    case 'common': return 'text-gray-400 border-gray-400/50 bg-gray-500/10';
    case 'rare': return 'text-blue-400 border-blue-400/50 bg-blue-500/10';
    case 'epic': return 'text-purple-400 border-purple-400/50 bg-purple-500/10';
    case 'legendary': return 'text-yellow-400 border-yellow-400/50 bg-yellow-500/10';
    default: return 'text-gray-400 border-gray-400/50 bg-gray-500/10';
  }
};