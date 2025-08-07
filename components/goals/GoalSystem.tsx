import { useState } from 'react';
import { Target, Zap, Clock, Calendar, Plus, Edit2, Trash2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface Goal {
  id: string;
  title: string;
  description: string;
  type: 'wpm' | 'accuracy' | 'practice_time' | 'lessons';
  target: number;
  current: number;
  deadline: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  createdAt: string;
}

interface GoalSystemProps {
  userStats: any;
  goals: Goal[];
  onUpdateGoals: (goals: Goal[]) => void;
}

const GoalSystem = ({ userStats, goals, onUpdateGoals }: GoalSystemProps) => {
  const [showCreateGoal, setShowCreateGoal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    type: 'wpm' as Goal['type'],
    target: 0,
    deadline: '',
    priority: 'medium' as Goal['priority']
  });

  const getGoalIcon = (type: string) => {
    switch (type) {
      case 'wpm': return Zap;
      case 'accuracy': return Target;
      case 'practice_time': return Clock;
      case 'lessons': return Check;
      default: return Target;
    }
  };

  const getGoalProgress = (goal: Goal) => {
    switch (goal.type) {
      case 'wpm':
        return Math.min((userStats.wpm || 0) / goal.target, 1) * 100;
      case 'accuracy':
        return Math.min((userStats.accuracy || 0) / goal.target, 1) * 100;
      case 'practice_time':
        return Math.min((userStats.practiceTime || 0) / goal.target, 1) * 100;
      case 'lessons':
        const completedLessons = Object.values(userStats.lessons || {}).filter(
          (lesson: any) => lesson.completed
        ).length;
        return Math.min(completedLessons / goal.target, 1) * 100;
      default:
        return 0;
    }
  };

  const getCurrentValue = (goal: Goal) => {
    switch (goal.type) {
      case 'wpm':
        return userStats.wpm || 0;
      case 'accuracy':
        return userStats.accuracy || 0;
      case 'practice_time':
        return userStats.practiceTime || 0;
      case 'lessons':
        return Object.values(userStats.lessons || {}).filter(
          (lesson: any) => lesson.completed
        ).length;
      default:
        return 0;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'high': return 'bg-red-500/20 text-red-300 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getDaysUntilDeadline = (deadline: string) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleCreateGoal = () => {
    if (!newGoal.title || !newGoal.target || !newGoal.deadline) return;

    const goal: Goal = {
      id: `goal-${Date.now()}`,
      title: newGoal.title,
      description: newGoal.description,
      type: newGoal.type,
      target: newGoal.target,
      current: getCurrentValue({ type: newGoal.type } as Goal),
      deadline: newGoal.deadline,
      priority: newGoal.priority,
      completed: false,
      createdAt: new Date().toISOString()
    };

    onUpdateGoals([...goals, goal]);
    setNewGoal({
      title: '',
      description: '',
      type: 'wpm',
      target: 0,
      deadline: '',
      priority: 'medium'
    });
    setShowCreateGoal(false);
  };

  const handleDeleteGoal = (goalId: string) => {
    onUpdateGoals(goals.filter(goal => goal.id !== goalId));
  };

  const handleCompleteGoal = (goalId: string) => {
    onUpdateGoals(goals.map(goal => 
      goal.id === goalId ? { ...goal, completed: true } : goal
    ));
  };

  const activeGoals = goals.filter(goal => !goal.completed);
  const completedGoals = goals.filter(goal => goal.completed);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Personal Goals</h2>
        <Dialog open={showCreateGoal} onOpenChange={setShowCreateGoal}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
              <Plus className="w-4 h-4 mr-2" />
              Set New Goal
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-gray-900 border-gray-700">
            <DialogHeader>
              <DialogTitle className="text-white">Create New Goal</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title" className="text-white">Goal Title</Label>
                <Input
                  id="title"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                  placeholder="e.g., Reach 50 WPM"
                  className="bg-gray-800 border-gray-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="description" className="text-white">Description (Optional)</Label>
                <Input
                  id="description"
                  value={newGoal.description}
                  onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                  placeholder="Additional details about your goal"
                  className="bg-gray-800 border-gray-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="type" className="text-white">Goal Type</Label>
                <Select value={newGoal.type} onValueChange={(value) => setNewGoal({ ...newGoal, type: value as Goal['type'] })}>
                  <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-600">
                    <SelectItem value="wpm">Typing Speed (WPM)</SelectItem>
                    <SelectItem value="accuracy">Accuracy (%)</SelectItem>
                    <SelectItem value="practice_time">Practice Time (minutes)</SelectItem>
                    <SelectItem value="lessons">Lessons Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="target" className="text-white">Target Value</Label>
                <Input
                  id="target"
                  type="number"
                  value={newGoal.target}
                  onChange={(e) => setNewGoal({ ...newGoal, target: parseInt(e.target.value) })}
                  placeholder="Enter target value"
                  className="bg-gray-800 border-gray-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="deadline" className="text-white">Deadline</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={newGoal.deadline}
                  onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                  className="bg-gray-800 border-gray-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="priority" className="text-white">Priority</Label>
                <Select value={newGoal.priority} onValueChange={(value) => setNewGoal({ ...newGoal, priority: value as Goal['priority'] })}>
                  <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-600">
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCreateGoal} className="flex-1">
                  Create Goal
                </Button>
                <Button variant="outline" onClick={() => setShowCreateGoal(false)} className="border-gray-600">
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Active Goals</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeGoals.map((goal) => {
              const IconComponent = getGoalIcon(goal.type);
              const progress = getGoalProgress(goal);
              const currentValue = getCurrentValue(goal);
              const daysLeft = getDaysUntilDeadline(goal.deadline);
              const isCompleted = progress >= 100;

              return (
                <Card key={goal.id} className="bg-white/10 backdrop-blur border-white/20">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <IconComponent className="w-5 h-5 text-blue-400" />
                        <CardTitle className="text-white text-lg">{goal.title}</CardTitle>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getPriorityColor(goal.priority)}>
                          {goal.priority}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteGoal(goal.id)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    {goal.description && (
                      <p className="text-blue-200 text-sm">{goal.description}</p>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Progress */}
                      <div>
                        <div className="flex justify-between text-sm text-blue-200 mb-1">
                          <span>Progress</span>
                          <span>{currentValue} / {goal.target}</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                        <div className="text-xs text-blue-300 mt-1">
                          {Math.round(progress)}% complete
                        </div>
                      </div>

                      {/* Deadline */}
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className={`${
                          daysLeft < 0 ? 'text-red-400' : 
                          daysLeft <= 7 ? 'text-yellow-400' : 
                          'text-blue-200'
                        }`}>
                          {daysLeft < 0 
                            ? `Overdue by ${Math.abs(daysLeft)} days`
                            : daysLeft === 0
                            ? 'Due today'
                            : `${daysLeft} days left`
                          }
                        </span>
                      </div>

                      {/* Action Button */}
                      {isCompleted && (
                        <Button
                          onClick={() => handleCompleteGoal(goal.id)}
                          className="w-full bg-green-600 hover:bg-green-700"
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Mark Complete
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Completed Goals</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {completedGoals.map((goal) => {
              const IconComponent = getGoalIcon(goal.type);

              return (
                <Card key={goal.id} className="bg-green-500/20 backdrop-blur border-green-500/50">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <IconComponent className="w-5 h-5 text-green-400" />
                        <CardTitle className="text-white text-lg">{goal.title}</CardTitle>
                      </div>
                      <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                        Completed
                      </Badge>
                    </div>
                    {goal.description && (
                      <p className="text-green-200 text-sm">{goal.description}</p>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm text-green-200">
                      <span>Target: {goal.target}</span>
                      <span>✅ Goal Achieved!</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {goals.length === 0 && (
        <Card className="bg-white/10 backdrop-blur border-white/20">
          <CardContent className="p-8 text-center">
            <Target className="w-12 h-12 mx-auto mb-4 text-blue-400" />
            <h3 className="text-xl font-semibold text-white mb-2">No Goals Set</h3>
            <p className="text-blue-200 mb-4">
              Set personal goals to stay motivated and track your typing improvement!
            </p>
            <Button
              onClick={() => setShowCreateGoal(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Goal
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GoalSystem;