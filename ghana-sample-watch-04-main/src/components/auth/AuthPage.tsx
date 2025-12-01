import { useState } from "react";
import LoginPage from "./LoginPage";
import SignUpPage from "./SignUpPage";

interface AuthPageProps {
  onLogin: () => void;
}

const AuthPage = ({ onLogin }: AuthPageProps) => {
  const [isSignUp, setIsSignUp] = useState(false);

  const handleSignUp = () => {
    // For demo purposes, treat sign up the same as login
    onLogin();
  };

  const toggleAuthMode = () => {
    setIsSignUp(!isSignUp);
  };

  return (
    <div className="relative overflow-hidden">
      <div 
        className={`transition-transform duration-500 ease-in-out ${
          isSignUp ? '-translate-x-full' : 'translate-x-0'
        }`}
      >
        <LoginPage 
          onLogin={onLogin}
          onToggleToSignUp={() => setIsSignUp(true)}
        />
      </div>
      
      <div 
        className={`absolute inset-0 transition-transform duration-500 ease-in-out ${
          isSignUp ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <SignUpPage 
          onSignUp={handleSignUp}
          onToggleToLogin={() => setIsSignUp(false)}
        />
      </div>
    </div>
  );
};

export default AuthPage;