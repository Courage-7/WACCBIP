import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, UserPlus, Trash2, Shield, Mail, User } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import DashboardNavigation from "./DashboardNavigation";
import AppearanceSettings from "./AppearanceSettings";
import Footer from "../Footer";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  dateAdded: string;
  status: "active" | "inactive";
}

interface SettingsPageProps {
  onBack: () => void;
  onNavigate: (dashboard: "main" | "parasite" | "vector" | "settings") => void;
}

const SettingsPage = ({ onBack, onNavigate }: SettingsPageProps) => {
  const [users, setUsers] = useState<User[]>([
    {
      id: "1",
      name: "Dr. Kwame Asante",
      email: "k.asante@waccbip.org",
      role: "Administrator",
      dateAdded: "2024-01-15",
      status: "active"
    },
    {
      id: "2", 
      name: "Dr. Sarah Johnson",
      email: "s.johnson@waccbip.org",
      role: "Researcher",
      dateAdded: "2024-02-20",
      status: "active"
    },
    {
      id: "3",
      name: "Dr. Michael Brown",
      email: "m.brown@waccbip.org", 
      role: "Lab Technician",
      dateAdded: "2024-03-10",
      status: "inactive"
    }
  ]);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "Researcher"
  });

  const handleAddUser = () => {
    if (newUser.name && newUser.email) {
      const user: User = {
        id: Date.now().toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        dateAdded: new Date().toISOString().split('T')[0],
        status: "active"
      };
      setUsers([...users, user]);
      setNewUser({ name: "", email: "", role: "Researcher" });
    }
  };

  const handleRevokeAccess = (userId: string) => {
    setUsers(users.map(user => 
      user.id === userId 
        ? { ...user, status: "inactive" as const }
        : user
    ));
  };

  const handleDeleteUser = (userId: string) => {
    setUsers(users.filter(user => user.id !== userId));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Button variant="ghost" onClick={onBack} className="mr-2">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Settings</h1>
                <p className="text-sm text-gray-500">Manage users and system preferences</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <DashboardNavigation 
                currentDashboard="settings" 
                onNavigate={onNavigate}
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Appearance Settings */}
        <div className="mb-8">
          <AppearanceSettings />
        </div>

        {/* Add New User Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <UserPlus className="w-5 h-5" />
              <span>Add New User</span>
            </CardTitle>
            <CardDescription>
              Grant access to new researchers and lab personnel
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="Dr. John Doe"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="j.doe@waccbip.org"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="role">Role</Label>
                <select
                  id="role"
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                >
                  <option value="Researcher">Researcher</option>
                  <option value="Lab Technician">Lab Technician</option>
                  <option value="Administrator">Administrator</option>
                  <option value="Data Analyst">Data Analyst</option>
                </select>
              </div>
            </div>
            <Button onClick={handleAddUser} className="bg-blue-600 hover:bg-blue-700">
              <UserPlus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          </CardContent>
        </Card>

        {/* User Management Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="w-5 h-5" />
              <span>User Management</span>
            </CardTitle>
            <CardDescription>
              Manage existing users and their access permissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {users.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-gray-900">{user.name}</h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          user.status === "active" 
                            ? "bg-green-100 text-green-800" 
                            : "bg-red-100 text-red-800"
                        }`}>
                          {user.status}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center">
                          <Mail className="w-4 h-4 mr-1" />
                          {user.email}
                        </span>
                        <span>{user.role}</span>
                        <span>Added: {user.dateAdded}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {user.status === "active" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRevokeAccess(user.id)}
                        className="text-orange-600 hover:text-orange-700"
                      >
                        Revoke Access
                      </Button>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete User</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete {user.name}? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDeleteUser(user.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
};

export default SettingsPage;
