
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Bug, FileText, BarChart3, Shield, Package } from "lucide-react";
import DataOverview from "./parasite/DataOverview";
import SampleTracking from "./parasite/SampleTracking";
import Reports from "./parasite/Reports";
import GRCReports from "./parasite/GRCReports";
import StorageOverview from "./parasite/StorageOverview";
import DashboardNavigation from "./DashboardNavigation";
import Footer from "../Footer";

interface ParasiteDashboardProps {
  onBack: () => void;
  onNavigate: (dashboard: "main" | "parasite" | "vector" | "settings") => void;
}

const ParasiteDashboard = ({ onBack, onNavigate }: ParasiteDashboardProps) => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Button variant="ghost" onClick={onBack} className="p-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <img 
                src="/lovable-uploads/3c616f43-43da-4f78-b1cc-ad2e0fd6e07f.png" 
                alt="WACCBIP and University of Ghana"
                className="h-8 w-auto"
              />
              <div>
                <h1 className="text-xl font-bold text-gray-900">WACCBIP - Parasite Dashboard</h1>
                <p className="text-sm text-gray-500">Sample Management & Analysis</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <DashboardNavigation 
                currentDashboard="parasite" 
                onNavigate={onNavigate}
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4" />
              <span>Data Overview</span>
            </TabsTrigger>
            <TabsTrigger value="tracking" className="flex items-center space-x-2">
              <Bug className="w-4 h-4" />
              <span>Sample Tracking</span>
            </TabsTrigger>
            <TabsTrigger value="grc" className="flex items-center space-x-2">
              <Shield className="w-4 h-4" />
              <span>GRC Reports</span>
            </TabsTrigger>
            <TabsTrigger value="storage" className="flex items-center space-x-2">
              <Package className="w-4 h-4" />
              <span>Storage Overview</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>Reports</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <DataOverview />
          </TabsContent>

          <TabsContent value="tracking">
            <SampleTracking />
          </TabsContent>

          <TabsContent value="grc">
            <GRCReports />
          </TabsContent>

          <TabsContent value="storage">
            <StorageOverview />
          </TabsContent>

          <TabsContent value="reports">
            <Reports />
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
};

export default ParasiteDashboard;
