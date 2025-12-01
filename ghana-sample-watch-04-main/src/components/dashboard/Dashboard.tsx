import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import Plot from 'react-plotly.js';
import { Bug, MapPin, TrendingUp, Users, Calendar, Settings, Building2, UserCheck, LogOut } from "lucide-react";
import ParasiteDashboard from "./ParasiteDashboard";
import VectorDashboard from "./VectorDashboard";
import SettingsPage from "./SettingsPage";
import DashboardNavigation from "./DashboardNavigation";
import Footer from "../Footer";
import { MapContainer, TileLayer, Marker, Tooltip } from "react-leaflet";

interface DashboardProps {
  onLogout?: () => void;
}

const Dashboard = ({ onLogout }: DashboardProps) => {
  const [currentView, setCurrentView] = useState<"main" | "parasite" | "vector" | "settings">("main");

  // Sample data for charts
  const sampleData = [
    { name: "Parasite", value: 412, color: "#3b82f6" },
    { name: "Vector", value: 298, color: "#10b981" },
  ];

  const regionData = [
    { region: "Greater Accra", parasite: 120, vector: 80 },
    { region: "Ashanti", parasite: 95, vector: 65 },
    { region: "Northern", parasite: 87, vector: 72 },
    { region: "Western", parasite: 65, vector: 45 },
    { region: "Eastern", parasite: 45, vector: 36 },
  ];

  const activeSites = [
    { name: "Tumu", location: "Upper West Region", samples: 156 },
    { name: "Cape Coast", location: "Central Region", samples: 142 },
    { name: "Lekma", location: "Greater Accra Region", samples: 98 },
    { name: "Ewim Polyclinic", location: "Western Region", samples: 87 },
  ];

  const researchers = [
    { name: "Dr. Lucas Amenga-Etego", role: "Principal Investigator", specialization: "Malaria Genomics", institution: "WACCBIP", expertise: "Genomics" },
    { name: "Prof. Gordon Awandare", role: "Director/Co Principal Investigator", specialization: "Parasitology", institution: "WACCBIP", expertise: "Parasitology" },
    { name: "Dr. Isaiah Debrah", role: "PostDoc Fellow", specialization: "Vector Biology", institution: "WACCBIP", expertise: "Vector Biology" },
  ];

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (currentView === "parasite") {
    return <ParasiteDashboard onBack={() => setCurrentView("main")} onNavigate={setCurrentView} />;
  }

  if (currentView === "vector") {
    return <VectorDashboard onBack={() => setCurrentView("main")} onNavigate={setCurrentView} />;
  }

  if (currentView === "settings") {
    return <SettingsPage onBack={() => setCurrentView("main")} onNavigate={setCurrentView} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <img 
                src="/lovable-uploads/3c616f43-43da-4f78-b1cc-ad2e0fd6e07f.png" 
                alt="WACCBIP and University of Ghana"
                className="h-8 w-auto"
              />
              <div>
                <h1 className="text-xl font-bold text-gray-900">WACCBIP</h1>
                <p className="text-sm text-gray-500">Sample Management Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <DashboardNavigation 
                currentDashboard="main" 
                onNavigate={setCurrentView}
              />
              <Button 
                variant="ghost" 
                onClick={() => setCurrentView("settings")}
                className="flex items-center space-x-2"
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </Button>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">Dr. Lucas Amenga-Etego</p>
                <p className="text-xs text-gray-500">Lab Administrator</p>
              </div>
              {onLogout && (
                <Button 
                  variant="ghost" 
                  onClick={onLogout}
                  className="flex items-center space-x-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="bg-blue-100 p-3 rounded-full">
                  <Bug className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Samples</p>
                  <p className="text-2xl font-bold text-gray-900">710</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="bg-green-100 p-3 rounded-full">
                  <Bug className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Studies</p>
                  <p className="text-2xl font-bold text-gray-900">12</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="bg-purple-100 p-3 rounded-full">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Researchers</p>
                  <p className="text-2xl font-bold text-gray-900">24</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="bg-orange-100 p-3 rounded-full">
                  <Calendar className="w-6 h-6 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">This Month</p>
                  <p className="text-2xl font-bold text-gray-900">156</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Ghana Map with Sample Counts */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="w-5 h-5" />
                <span>Sample Distribution - Ghana</span>
              </CardTitle>
              <CardDescription>Geographic distribution of collected samples</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 rounded-lg overflow-hidden">
          {typeof window !== "undefined" && (
            <div style={{ height: "100%", width: "100%" }}>
              {/* Import Leaflet CSS in your main entry file or here if not already imported */}
              {/* import 'leaflet/dist/leaflet.css'; */}
              <MapContainer
                center={[7.9465, -1.0232]} // Ghana center
                zoom={6}
                style={{ height: "100%", width: "100%" }}
                scrollWheelZoom={false}
              >
                <TileLayer
            attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[5.614818, -0.205874]}>
            <Tooltip direction="top" offset={[0, -10]} opacity={1} permanent>
              <div>
                <strong>Accra</strong>
                <br />
                Samples: 120
              </div>
            </Tooltip>
                </Marker>
                <Marker position={[6.690746, -1.630579]}>
            <Tooltip direction="top" offset={[0, -10]} opacity={1} permanent>
              <div>
                <strong>Kumasi</strong>
                <br />
                Samples: 95
              </div>
            </Tooltip>
                </Marker>
                <Marker position={[9.400789, -0.8393]}>
            <Tooltip direction="top" offset={[0, -10]} opacity={1} permanent>
              <div>
                <strong>Tamale</strong>
                <br />
                Samples: 87
              </div>
            </Tooltip>
                </Marker>
                <Marker position={[4.9517, -1.7066]}>
            <Tooltip direction="top" offset={[0, -10]} opacity={1} permanent>
              <div>
                <strong>Takoradi</strong>
                <br />
                Samples: 65
              </div>
            </Tooltip>
                </Marker>
            <Marker position={[6.0941, -0.2591]}>
              <Tooltip direction="top" offset={[0, -10]} opacity={1} permanent>
                <div>
                  <strong>Koforidua</strong>
                  <br />
                  Samples: 45
                </div>
              </Tooltip>
            </Marker>
              </MapContainer>
            </div>
          )}
              </div>
            </CardContent>
          </Card>

          {/* Sample Distribution Pie Chart */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
          <TrendingUp className="w-5 h-5" />
          <span>Sample Types</span>
              </CardTitle>
              <CardDescription>Distribution of parasite vs vector samples</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
          <Plot
            data={[
              {
                labels: sampleData.map(d => d.name),
                values: sampleData.map(d => d.value),
                type: 'pie',
                marker: { colors: sampleData.map(d => d.color) },
                textinfo: 'label+value',
                hole: 0.3,
                hovertemplate: '<b>%{label}</b><br>Count: %{value}<extra></extra>',
                domain: { x: [0, 1], y: [0, 1] },
              },
            ]}
            layout={{
              autosize: true,
              margin: { l: 20, r: 20, t: 20, b: 20 },
              showlegend: false,
            }}
            style={{ width: '100%', height: '100%' }}
            config={{ responsive: true, displayModeBar: true }}
            useResizeHandler={true}
          />
              </div>
            </CardContent>
          </Card>

          {/* Regional Distribution */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Regional Sample Distribution</CardTitle>
              <CardDescription>Sample counts across different regions of Ghana</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <Plot
                  data={[
                    {
                      x: regionData.map(d => d.region),
                      y: regionData.map(d => d.parasite),
                      name: 'Parasite',
                      type: 'bar',
                      marker: { color: '#3b82f6' }
                    },
                    {
                      x: regionData.map(d => d.region),
                      y: regionData.map(d => d.vector),
                      name: 'Vector',
                      type: 'bar',
                      marker: { color: '#10b981' }
                    }
                  ]}
                  layout={{
                    xaxis: { title: '', tickangle: -30 },
                    yaxis: { title: 'Sample Count' },
                    autosize: true,
                    margin: { l: 60, r: 30, t: 20, b: 80 },
                    barmode: 'group',
                    legend: { orientation: 'h', y: 1.1 },
                    hovermode: 'closest'
                  }}
                  style={{ width: '100%', height: '100%' }}
                  config={{ responsive: true, displayModeBar: true }}
                  useResizeHandler={true}
                />
              </div>
            </CardContent>
          </Card>
        </div>
        </div>

        {/* Active Sites and Researchers */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Active Sites */}
          <Card id="active-sites">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="w-5 h-5" />
                <span>Active Research Sites</span>
              </CardTitle>
              <CardDescription>Current field collection sites across Ghana</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-80">
                <div className="space-y-4 pr-4">
                  {activeSites.map((site) => (
                    <Card key={site.name} className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold text-gray-900">{site.name}</h4>
                            <p className="text-sm text-gray-600">{site.location}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-blue-600">{site.samples}</p>
                            <p className="text-xs text-gray-500">samples</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Researchers */}
          <Card id="researchers">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <UserCheck className="w-5 h-5" />
                <span>Research Team</span>
              </CardTitle>
              <CardDescription>Key researchers and investigators</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-80">
                <div className="space-y-4 pr-4">
                  {researchers.map((researcher) => (
                    <Card key={researcher.name} className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="p-4">
                        <div>
                          <h4 className="font-semibold text-gray-900">{researcher.name}</h4>
                          <p className="text-sm text-gray-600">{researcher.role}</p>
                          <p className="text-xs text-gray-500 mt-1">{researcher.institution}</p>
                          <div className="mt-2">
                            <Badge variant="secondary" className="text-xs">{researcher.expertise}</Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Dashboard Navigation */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setCurrentView("parasite")}>
            <CardContent className="p-8">
              <div className="flex items-center space-x-4">
                <div className="bg-blue-600 p-4 rounded-full">
                  <Bug className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Parasite Dashboard</h3>
                  <p className="text-gray-600 mb-4">Manage and track parasite samples, view analysis reports, and monitor research progress.</p>
                  <div className="flex space-x-2">
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      Enter Dashboard
                    </Button>
                    <Button variant="outline" onClick={(e) => { e.stopPropagation(); scrollToSection('active-sites'); }}>
                      View Sites
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setCurrentView("vector")}>
            <CardContent className="p-8">
              <div className="flex items-center space-x-4">
                <div className="bg-green-600 p-4 rounded-full">
                  <Bug className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Vector Dashboard</h3>
                  <p className="text-gray-600 mb-4">Manage and track vector samples, analyze distribution patterns, and generate insights.</p>
                  <div className="flex space-x-2">
                    <Button className="bg-green-600 hover:bg-green-700">
                      Enter Dashboard
                    </Button>
                    <Button variant="outline" onClick={(e) => { e.stopPropagation(); scrollToSection('researchers'); }}>
                      View Team
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

      <Footer />
    </div>
  );
};

export default Dashboard;
