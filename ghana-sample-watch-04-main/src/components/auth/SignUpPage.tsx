import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Activity } from "lucide-react";

interface SignUpPageProps {
  onSignUp: () => void;
  onToggleToLogin: () => void;
}

const SignUpPage = ({ onSignUp, onToggleToLogin }: SignUpPageProps) => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    // For demo purposes, accept any valid form data
    if (formData.password === formData.confirmPassword) {
      onSignUp();
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen relative bg-gradient-to-br from-cyan-900/20 via-blue-900/30 to-teal-900/20 flex items-center justify-center p-4 overflow-hidden">
      {/* Animated Tech Background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 border-2 border-cyan-400/50 rounded-full animate-spin"></div>
        <div className="absolute top-1/3 right-1/4 w-24 h-24 border border-blue-400/40 rounded-full animate-pulse"></div>
        <div className="absolute bottom-1/4 left-1/3 w-16 h-16 border border-teal-400/40 rounded-full animate-bounce"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-cyan-300/30 rounded-full animate-ping"></div>
        
        {/* Floating Data Points */}
        <div className="absolute top-20 left-20 text-cyan-400/60 text-xs animate-pulse">DATA LIST</div>
        <div className="absolute bottom-32 right-32 text-blue-400/60 text-lg font-bold animate-pulse">73%</div>
        <div className="absolute top-32 right-20 text-teal-400/60 text-xs animate-bounce">01</div>
        <div className="absolute bottom-20 left-32 text-cyan-400/60 text-xs animate-pulse">SEARCH</div>
        
        {/* Connecting Lines */}
        <svg className="absolute inset-0 w-full h-full">
          <line x1="25%" y1="25%" x2="75%" y2="33%" stroke="rgba(34, 211, 238, 0.3)" strokeWidth="1" className="animate-pulse" />
          <line x1="33%" y1="75%" x2="50%" y2="50%" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="1" className="animate-pulse" />
          <line x1="75%" y1="33%" x2="67%" y2="75%" stroke="rgba(20, 184, 166, 0.3)" strokeWidth="1" className="animate-pulse" />
        </svg>
      </div>
      
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center items-center mb-4">
            <img 
              src="/lovable-uploads/3c616f43-43da-4f78-b1cc-ad2e0fd6e07f.png" 
              alt="WACCBIP and University of Ghana"
              className="h-16 w-auto"
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">WACCBIP</h1>
          <p className="text-gray-600">Sample Management System</p>
        </div>
        
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Create Account</CardTitle>
            <CardDescription className="text-center">
              Enter your details to create a new account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    type="text"
                    placeholder="First name"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    type="text"
                    placeholder="Last name"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                Create Account
              </Button>
            </form>
            
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={onToggleToLogin}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Sign in
                </button>
              </p>
            </div>
          </CardContent>
        </Card>
        
        <div className="flex justify-center items-center mt-8 space-x-6 text-sm text-gray-500">
          <div className="flex items-center space-x-1">
            <Shield className="w-4 h-4" />
            <span>Secure</span>
          </div>
          <div className="flex items-center space-x-1">
            <Activity className="w-4 h-4" />
            <span>Real-time</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;