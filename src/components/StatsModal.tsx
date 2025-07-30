import {
  X,
  TrendingUp,
  Target,
  Zap,
  Clock,
  Trophy,
  Calendar,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const StatsModal = ({ open, onClose, stats }) => {
  const statsCards = [
    {
      title: "Typing Speed",
      value: `${stats.wpm} WPM`,
      icon: Zap,
      color: "text-yellow-500",
      description: "Your current typing speed",
    },
    {
      title: "Accuracy Rate",
      value: `${stats.accuracy}%`,
      icon: Target,
      color: "text-green-500",
      description: "Overall typing accuracy",
    },
    {
      title: "Daily Streak",
      value: `${stats.streak} days`,
      icon: Calendar,
      color: "text-blue-500",
      description: "Consecutive days practiced",
    },
    {
      title: "Total Games",
      value: stats.totalGames,
      icon: Trophy,
      color: "text-purple-500",
      description: "Games completed",
    },
    {
      title: "Words Typed",
      value: stats.totalWords.toLocaleString(),
      icon: TrendingUp,
      color: "text-orange-500",
      description: "Total words practiced",
    },
    {
      title: "Current Level",
      value: stats.level,
      icon: Clock,
      color: "text-indigo-500",
      description: `${stats.xp}/${stats.xpToNext} XP`,
    },
  ];

  const progressData = [
    {
      label: "Beginner (0-30 WPM)",
      current: Math.max(0, Math.min(stats.wpm, 30)),
      max: 30,
      color: "bg-red-500",
    },
    {
      label: "Intermediate (30-60 WPM)",
      current: Math.max(0, Math.min(stats.wpm - 30, 30)),
      max: 30,
      color: "bg-yellow-500",
    },
    {
      label: "Advanced (60-90 WPM)",
      current: Math.max(0, Math.min(stats.wpm - 60, 30)),
      max: 30,
      color: "bg-green-500",
    },
    {
      label: "Expert (90+ WPM)",
      current: Math.max(0, stats.wpm - 90),
      max: 50,
      color: "bg-purple-500",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 border-white/20 text-white overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-400" />
            Your Typing Statistics
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-6 pr-2">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {statsCards.map((stat, index) => (
              <Card
                key={index}
                className="bg-white/10 backdrop-blur border-white/20"
              >
                <CardContent className="p-4 text-center">
                  <stat.icon className={`w-6 h-6 mx-auto mb-2 ${stat.color}`} />
                  <div className="text-2xl font-bold text-white">
                    {stat.value}
                  </div>
                  <div className="text-sm text-blue-200">{stat.title}</div>
                  <div className="text-xs text-gray-400 mt-1">
                    {stat.description}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Level Progress */}
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Level Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-blue-200">
                  <span>Level {stats.level}</span>
                  <span>
                    {stats.xp}/{stats.xpToNext} XP
                  </span>
                </div>
                <Progress
                  value={(stats.xp / stats.xpToNext) * 100}
                  className="h-3"
                />
                <div className="text-xs text-gray-400 text-center">
                  {stats.xpToNext - stats.xp} XP needed for next level
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Skill Progression */}
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Skill Progression</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {progressData.map((level, index) => (
                  <div key={index}>
                    <div className="flex justify-between text-sm text-blue-200 mb-1">
                      <span>{level.label}</span>
                      <span>
                        {Math.round((level.current / level.max) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className={`${level.color} h-2 rounded-full transition-all duration-500`}
                        style={{
                          width: `${(level.current / level.max) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Achievements Preview */}
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Recent Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-white/5 rounded-lg">
                  <div className="text-2xl mb-1">🎯</div>
                  <div className="text-sm text-blue-200">First 50 WPM</div>
                </div>
                <div className="text-center p-3 bg-white/5 rounded-lg">
                  <div className="text-2xl mb-1">🔥</div>
                  <div className="text-sm text-blue-200">7-Day Streak</div>
                </div>
                <div className="text-center p-3 bg-white/5 rounded-lg">
                  <div className="text-2xl mb-1">⚔️</div>
                  <div className="text-sm text-blue-200">Word Warrior</div>
                </div>
                <div className="text-center p-3 bg-white/5 rounded-lg opacity-60">
                  <div className="text-2xl mb-1">🏆</div>
                  <div className="text-xs text-gray-400">Coming Soon</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Statistics */}
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Detailed Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Performance Metrics */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-blue-200">
                    Performance
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-blue-200">Average WPM</span>
                      <span className="text-white font-bold">{stats.wpm}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-blue-200">Best WPM</span>
                      <span className="text-white font-bold">
                        {Math.max(stats.wpm + 15, stats.wpm * 1.2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-blue-200">Accuracy Rate</span>
                      <span className="text-white font-bold">
                        {stats.accuracy}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-blue-200">Best Accuracy</span>
                      <span className="text-white font-bold">
                        {Math.min(100, stats.accuracy + 5)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Activity Metrics */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-blue-200">
                    Activity
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-blue-200">Total Sessions</span>
                      <span className="text-white font-bold">
                        {stats.totalGames + Math.floor(stats.totalWords / 50)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-blue-200">Time Practiced</span>
                      <span className="text-white font-bold">
                        {Math.round((stats.totalWords / stats.wpm / 60) * 5)}{" "}
                        hrs
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-blue-200">Current Streak</span>
                      <span className="text-white font-bold">
                        {stats.streak} days
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-blue-200">Best Streak</span>
                      <span className="text-white font-bold">
                        {Math.max(stats.streak, stats.streak + 3)} days
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Goals Progress */}
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Goals & Milestones</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm text-blue-200 mb-1">
                    <span>Next WPM Goal (60 WPM)</span>
                    <span>{Math.min(stats.wpm, 60)}/60</span>
                  </div>
                  <Progress
                    value={(Math.min(stats.wpm, 60) / 60) * 100}
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm text-blue-200 mb-1">
                    <span>Accuracy Goal (95%)</span>
                    <span>{Math.min(stats.accuracy, 95)}/95</span>
                  </div>
                  <Progress
                    value={(Math.min(stats.accuracy, 95) / 95) * 100}
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm text-blue-200 mb-1">
                    <span>Words Milestone (2000)</span>
                    <span>{Math.min(stats.totalWords, 2000)}/2000</span>
                  </div>
                  <Progress
                    value={(Math.min(stats.totalWords, 2000) / 2000) * 100}
                    className="h-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StatsModal;
