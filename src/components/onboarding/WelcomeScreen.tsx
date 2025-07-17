
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Target, Trophy, Users } from 'lucide-react';

interface WelcomeScreenProps {
  onContinue: () => void;
  userName: string;
}

const WelcomeScreen = ({ onContinue, userName }: WelcomeScreenProps) => {
  const features = [
    {
      icon: <Zap className="w-8 h-8 text-yellow-500" />,
      title: "Boost Your Speed",
      description: "Increase your typing speed with fun exercises and games"
    },
    {
      icon: <Target className="w-8 h-8 text-green-500" />,
      title: "Improve Accuracy",
      description: "Build precision and eliminate common typing errors"
    },
    {
      icon: <Trophy className="w-8 h-8 text-purple-500" />,
      title: "Earn Achievements",
      description: "Unlock badges and level up as you progress"
    },
    {
      icon: <Users className="w-8 h-8 text-blue-500" />,
      title: "Compete with Others",
      description: "Challenge friends and climb the leaderboards"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl bg-white/10 backdrop-blur border-white/20">
        <CardHeader className="text-center">
          <div className="text-6xl mb-4">⌨️</div>
          <CardTitle className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-purple-400 bg-clip-text text-transparent">
            Welcome to TypingMaster!
          </CardTitle>
          <p className="text-xl text-blue-200 mt-2">
            Hi {userName}! Let's transform your typing skills into superpowers
          </p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-3 p-4 bg-white/5 rounded-lg">
                {feature.icon}
                <div>
                  <h3 className="font-semibold text-white">{feature.title}</h3>
                  <p className="text-sm text-blue-200">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center space-y-4 pt-6">
            <p className="text-blue-200">
              Ready to start your typing journey? Let's assess your current skills first!
            </p>
            <Button 
              onClick={onContinue}
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-3 text-lg"
            >
              Let's Begin! 🚀
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WelcomeScreen;
