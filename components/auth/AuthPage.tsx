
import React, { useState } from 'react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import WelcomeScreen from '../onboarding/WelcomeScreen';
import SkillAssessment from '../onboarding/SkillAssessment';

interface AuthPageProps {
  onAuthComplete: (userData: any) => void;
}

interface AssessmentResults {
  wpm: number;
  accuracy: number;
  level: 'beginner' | 'intermediate' | 'advanced';
}

const AuthPage = ({ onAuthComplete }: AuthPageProps) => {
  const [currentView, setCurrentView] = useState<'login' | 'register' | 'welcome' | 'assessment'>('login');
  const [userData, setUserData] = useState<any>(null);

  const handleLogin = (email: string, password: string) => {
    // Check for demo accounts and set appropriate user data
    let mockUserData;
    
    if (email === 'demo.beginner@typingmaster.com') {
      mockUserData = {
        id: 'demo-beginner',
        name: 'Demo Beginner',
        email: email,
        isNewUser: false,
        isDemoAccount: true,
        assessment: {
          wpm: 20,
          accuracy: 85,
          level: 'beginner' as const
        }
      };
    } else if (email === 'demo.expert@typingmaster.com') {
      mockUserData = {
        id: 'demo-expert',
        name: 'Demo Expert',
        email: email,
        isNewUser: false,
        isDemoAccount: true,
        assessment: {
          wpm: 80,
          accuracy: 98,
          level: 'advanced' as const
        }
      };
    } else {
      // Regular user login
      mockUserData = {
        id: '1',
        name: 'John Doe',
        email: email,
        isNewUser: false,
        isDemoAccount: false
      };
    }
    
    setUserData(mockUserData);
    onAuthComplete(mockUserData);
  };

  const handleRegister = (name: string, email: string, password: string) => {
    // Mock registration - in real app, this would call an API
    const newUserData = {
      id: '2',
      name: name,
      email: email,
      isNewUser: true,
      isDemoAccount: false
    };
    
    setUserData(newUserData);
    setCurrentView('welcome');
  };

  const handleWelcomeContinue = () => {
    setCurrentView('assessment');
  };

  const handleAssessmentComplete = (results: AssessmentResults) => {
    const completeUserData = {
      ...userData,
      assessment: results,
      onboardingComplete: true
    };
    
    onAuthComplete(completeUserData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      {currentView === 'login' && (
        <div className="flex items-center justify-center min-h-screen p-4">
          <LoginForm 
            onSwitchToRegister={() => setCurrentView('register')} 
            onLogin={handleLogin}
          />
        </div>
      )}
      
      {currentView === 'register' && (
        <div className="flex items-center justify-center min-h-screen p-4">
          <RegisterForm 
            onSwitchToLogin={() => setCurrentView('login')} 
            onRegister={handleRegister}
          />
        </div>
      )}
      
      {currentView === 'welcome' && userData && (
        <WelcomeScreen 
          userName={userData.name} 
          onContinue={handleWelcomeContinue}
        />
      )}
      
      {currentView === 'assessment' && (
        <SkillAssessment onComplete={handleAssessmentComplete} />
      )}
    </div>
  );
};

export default AuthPage;
