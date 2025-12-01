
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Plot from 'react-plotly.js';
import { TrendingUp, Calendar, MapPin, Activity, Users, UserCheck, MapIcon, Target } from "lucide-react";
import { MapContainer, TileLayer, Marker, Tooltip } from "react-leaflet";

const DataOverview = () => {
  const monthlyData = [
    { month: "Jan", samples: 45, positive: 12 },
    { month: "Feb", samples: 52, positive: 18 },
    { month: "Mar", samples: 38, positive: 8 },
    { month: "Apr", samples: 67, positive: 22 },
    { month: "May", samples: 73, positive: 28 },
    { month: "Jun", samples: 81, positive: 31 },
  ];

  const surveillanceSites = [
    { id: "1", name: "Accra Health Center", lat: 5.6037, lng: -0.1870, type: "surveillance" as const, data: { samples: 145, positive: 28 } },
    { id: "2", name: "Kumasi Medical Center", lat: 6.6885, lng: -1.6244, type: "surveillance" as const, data: { samples: 178, positive: 45 } },
    { id: "3", name: "Tamale Hospital", lat: 9.4034, lng: -0.8424, type: "surveillance" as const, data: { samples: 98, positive: 18 } },
    { id: "4", name: "Cape Coast Clinic", lat: 5.1057, lng: -1.2461, type: "surveillance" as const, data: { samples: 67, positive: 12 } },
    { id: "5", name: "Ho Regional Hospital", lat: 6.6112, lng: 0.4720, type: "surveillance" as const, data: { samples: 89, positive: 21 } },
    { id: "6", name: "Bolgatanga Clinic", lat: 10.7856, lng: -0.8513, type: "surveillance" as const, data: { samples: 76, positive: 16 } },
    { id: "7", name: "Takoradi Medical Center", lat: 4.8845, lng: -1.7554, type: "surveillance" as const, data: { samples: 112, positive: 28 } },
    { id: "8", name: "Sunyani Health Post", lat: 7.3397, lng: -2.3265, type: "surveillance" as const, data: { samples: 54, positive: 9 } }
  ];

  const parasiteTypes = [
    { name: "P. falciparum", value: 5, color: "#ef4444" },
    { name: "Negative", value: 2, color: "#22c55e" },
    { name: "Not Available", value: 1, color: "#94a3b8" },
  ];

  // Age distribution data based on dataset
  const ageDistribution = [
    { ageGroup: "0-10", count: 2 },
    { ageGroup: "11-20", count: 1 },
    { ageGroup: "21-30", count: 3 },
    { ageGroup: "31-40", count: 2 },
  ];

  // Gender distribution
  const genderData = [
    { name: "Female", value: 5, color: "#ec4899" },
    { name: "Male", value: 3, color: "#3b82f6" },
  ];

  // Regional distribution based on dataset
  const regionalData = [
    { region: "Upper West", samples: 1, positive: 1 },
    { region: "Western", samples: 1, positive: 0 },
    { region: "Eastern", samples: 1, positive: 0 },
    { region: "Volta", samples: 1, positive: 1 },
    { region: "Greater Accra", samples: 1, positive: 1 },
    { region: "Northern", samples: 1, positive: 1 },
    { region: "Oti", samples: 1, positive: 0 },
    { region: "Savannah", samples: 1, positive: 1 },
  ];

  // Ethnicity distribution with expanded color palette
  const rawEthnicityData = [
    { name: "Dagaaba", value: 15 },
    { name: "Wassa", value: 8 },
    { name: "Krobo", value: 12 },
    { name: "Ewe", value: 25 },
    { name: "Akan", value: 45 },
    { name: "Dagomba", value: 20 },
    { name: "Fante", value: 3 },
    { name: "Gonja", value: 18 },
    { name: "Mamprusi", value: 2 },
    { name: "Ga", value: 8 },
    { name: "Adangbe", value: 4 },
    { name: "Konkomba", value: 1 },
  ];

  // Enhanced color palette for ethnicities
  const ethnicityColors = [
    "#3b82f6", // Blue
    "#ef4444", // Red
    "#10b981", // Green
    "#f59e0b", // Amber
    "#8b5cf6", // Purple
    "#06b6d4", // Cyan
    "#f97316", // Orange
    "#84cc16", // Lime
    "#ec4899", // Pink
    "#6366f1", // Indigo
    "#14b8a6", // Teal
    "#f43f5e", // Rose
    "#a855f7", // Violet
    "#0ea5e9", // Sky
    "#22c55e", // Emerald
    "#eab308", // Yellow
  ];

  // Function to group ethnicities below 5% as "Others"
  const processEthnicityData = (data: typeof rawEthnicityData) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const threshold = total * 0.05; // 5% threshold
    
    let majorEthnicities: Array<{ name: string; value: number; color: string }> = [];
    let othersValue = 0;
    
    data.forEach((item, index) => {
      if (item.value >= threshold) {
        majorEthnicities.push({
          ...item,
          color: ethnicityColors[index % ethnicityColors.length]
        });
      } else {
        othersValue += item.value;
      }
    });
    
    // Add "Others" category if there are grouped ethnicities
    if (othersValue > 0) {
      majorEthnicities.push({
        name: "Others",
        value: othersValue,
        color: "#6b7280" // Gray color for Others
      });
    }
    
    return majorEthnicities;
  };

  const ethnicityData = processEthnicityData(rawEthnicityData);

  // Phase distribution
  const phaseData = [
    { name: "GSM 1", value: 4, color: "#3b82f6" },
    { name: "GSM 2", value: 3, color: "#10b981" },
    { name: "IMPAVES", value: 1, color: "#f59e0b" },
  ];

  // Parasitemia levels (filtered out NA values)
  const parasitemiaData = [
    { range: "0.0001-0.001", count: 2 },
    { range: "0.001-0.003", count: 2 },
    { range: "0.003-0.005", count: 1 },
    { range: "0.005+", count: 1 },
  ];

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-full">
                <Activity className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Samples</p>
                <p className="text-2xl font-bold text-gray-900">412</p>
                <p className="text-xs text-green-600">+12% from last month</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-red-100 p-3 rounded-full">
                <TrendingUp className="w-6 h-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Positive Cases</p>
                <p className="text-2xl font-bold text-gray-900">119</p>
                <p className="text-xs text-red-600">28.9% positive rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-full">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-2xl font-bold text-gray-900">81</p>
                <p className="text-xs text-green-600">31 positive</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-full">
                <MapPin className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Sites</p>
                <p className="text-2xl font-bold text-gray-900">8</p>
                <p className="text-xs text-gray-500">Collection points</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Sample Trends</CardTitle>
            <CardDescription>Sample collection and positive case trends over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <Plot
                data={[
                  {
                    x: monthlyData.map(d => d.month),
                    y: monthlyData.map(d => d.samples),
                    name: 'Samples',
                    type: 'scatter',
                    mode: 'lines',
                    fill: 'tozeroy',
                    line: { color: '#3b82f6' }
                  },
                  {
                    x: monthlyData.map(d => d.month),
                    y: monthlyData.map(d => d.positive),
                    name: 'Positive',
                    type: 'scatter',
                    mode: 'lines',
                    fill: 'tozeroy',
                    line: { color: '#ef4444' }
                  }
                ]}
                layout={{
                  xaxis: { title: 'Month' },
                  yaxis: { title: 'Count' },
                  autosize: true,
                  margin: { l: 50, r: 30, t: 20, b: 40 },
                  legend: { orientation: 'h', y: 1.1 }
                }}
                style={{ width: '100%', height: '100%' }}
                config={{ responsive: true, displayModeBar: true }}
                useResizeHandler={true}
              />
            </div>
          </CardContent>
        </Card>

        {/* Parasite Species Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Parasite Species Distribution</CardTitle>
            <CardDescription>Breakdown of identified parasite species</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <Plot
                data={[{
                  type: 'pie',
                  labels: parasiteTypes.map(d => d.name),
                  values: parasiteTypes.map(d => d.value),
                  marker: {
                    colors: parasiteTypes.map(d => d.color)
                  },
                  textinfo: 'value',
                  hovertemplate: '%{label}: %{value}<extra></extra>'
                }]}
                layout={{
                  height: 256,
                  margin: { t: 20, b: 20, l: 20, r: 20 },
                  showlegend: false,
                  paper_bgcolor: 'transparent',
                  plot_bgcolor: 'transparent'
                }}
                config={{ responsive: true, displayModeBar: false }}
                style={{ width: '100%', height: '100%' }}
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {parasiteTypes.map((type, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color }}></div>
                  <span className="text-xs text-gray-600">{type.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Interactive Ghana Map */}
      <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="w-5 h-5" />
                  <span>Sample Distribution - Ghana</span>
                </CardTitle>
                <CardDescription>Geographic distribution of collected samples</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 rounded-lg overflow-hidden">
                  {/* Dummy sample location data */}
                  {typeof window !== "undefined" && (
                    <div style={{ height: "100%", width: "100%" }}>
                      {/* @ts-ignore */}
                      <MapContainer
                        center={[7.9465, -1.0232]} // Ghana center
                        zoom={6}
                        style={{ height: "100%", width: "100%" }}
                        scrollWheelZoom={false}
                      >
                        <TileLayer
                          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        {/* Dummy sample locations with counts */}
                        <Marker position={[5.614818, -0.205874]}>
                          <Tooltip direction="top" offset={[0, 0]} opacity={1} permanent>
                            <div>
                              <strong>Accra</strong>
                              <br />
                              Samples: 120
                            </div>
                          </Tooltip>
                        </Marker>
                        <Marker position={[6.690746, -1.630579]}>
                          <Tooltip direction="top" offset={[0, 0]} opacity={1} permanent>
                            <div>
                              <strong>Kumasi</strong>
                              <br />
                              Samples: 95
                            </div>
                          </Tooltip>
                        </Marker>
                        <Marker position={[9.400789, -0.8393]}>
                          <Tooltip direction="top" offset={[0, 0]} opacity={1} permanent>
                            <div>
                              <strong>Tamale</strong>
                              <br />
                              Samples: 87
                            </div>
                          </Tooltip>
                        </Marker>
                        <Marker position={[4.9517, -1.7066]}>
                          <Tooltip direction="top" offset={[0, 0]} opacity={1} permanent>
                            <div>
                              <strong>Takoradi</strong>
                              <br />
                              Samples: 65
                            </div>
                          </Tooltip>
                        </Marker>
                        <Marker position={[6.0941, -0.2591]}>
                          <Tooltip direction="top" offset={[0, 0]} opacity={1} permanent>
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

      {/* Additional Demographics and Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Age Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Age Distribution
            </CardTitle>
            <CardDescription>Patient age groups in sample collection</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <Plot
                data={[{
                  type: 'bar',
                  x: ageDistribution.map(d => d.ageGroup),
                  y: ageDistribution.map(d => d.count),
                  marker: { color: '#3b82f6' },
                  hovertemplate: '%{x}: %{y}<extra></extra>'
                }]}
                layout={{
                  height: 192,
                  margin: { t: 20, b: 40, l: 40, r: 20 },
                  xaxis: { title: '' },
                  yaxis: { title: '' },
                  paper_bgcolor: 'transparent',
                  plot_bgcolor: 'transparent'
                }}
                config={{ responsive: true, displayModeBar: false }}
                style={{ width: '100%', height: '100%' }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Gender Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="w-5 h-5" />
              Gender Distribution
            </CardTitle>
            <CardDescription>Male vs Female sample distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <Plot
                data={[{
                  type: 'pie',
                  labels: genderData.map(d => d.name),
                  values: genderData.map(d => d.value),
                  marker: {
                    colors: genderData.map(d => d.color)
                  },
                  texttemplate: '%{label}: %{value}',
                  hovertemplate: '%{label}: %{value}<extra></extra>'
                }]}
                layout={{
                  height: 192,
                  margin: { t: 20, b: 20, l: 20, r: 20 },
                  showlegend: false,
                  paper_bgcolor: 'transparent',
                  plot_bgcolor: 'transparent'
                }}
                config={{ responsive: true, displayModeBar: false }}
                style={{ width: '100%', height: '100%' }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Study Phase Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Study Phase Distribution
            </CardTitle>
            <CardDescription>Sample distribution across study phases</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <Plot
                data={[{
                  type: 'pie',
                  labels: phaseData.map(d => d.name),
                  values: phaseData.map(d => d.value),
                  marker: {
                    colors: phaseData.map(d => d.color)
                  },
                  texttemplate: '%{label}: %{value}',
                  hovertemplate: '%{label}: %{value}<extra></extra>'
                }]}
                layout={{
                  height: 192,
                  margin: { t: 20, b: 20, l: 20, r: 20 },
                  showlegend: false,
                  paper_bgcolor: 'transparent',
                  plot_bgcolor: 'transparent'
                }}
                config={{ responsive: true, displayModeBar: false }}
                style={{ width: '100%', height: '100%' }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Regional Analysis and Ethnicity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Regional Mutation Comparison */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapIcon className="w-5 h-5" />
              Regional Mutation Comparison
            </CardTitle>
            <CardDescription>Drug resistance patterns across Ghana regions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <Plot
                data={[
                  {
                    type: 'bar',
                    name: 'PFCRT',
                    x: ["Ashanti", "Greater Accra", "Western", "Upper East", "Northern"],
                    y: [92, 75, 68, 82, 71],
                    marker: { color: '#ef4444' }
                  },
                  {
                    type: 'bar',
                    name: 'PFDHFR',
                    x: ["Ashanti", "Greater Accra", "Western", "Upper East", "Northern"],
                    y: [78, 65, 72, 69, 58],
                    marker: { color: '#f97316' }
                  },
                  {
                    type: 'bar',
                    name: 'PFDHPS',
                    x: ["Ashanti", "Greater Accra", "Western", "Upper East", "Northern"],
                    y: [52, 48, 45, 51, 43],
                    marker: { color: '#8b5cf6' }
                  },
                  {
                    type: 'bar',
                    name: 'PFMDR1',
                    x: ["Ashanti", "Greater Accra", "Western", "Upper East", "Northern"],
                    y: [44, 38, 42, 39, 35],
                    marker: { color: '#06b6d4' }
                  },
                  {
                    type: 'bar',
                    name: 'Kelch',
                    x: ["Ashanti", "Greater Accra", "Western", "Upper East", "Northern"],
                    y: [8, 12, 15, 6, 9],
                    marker: { color: '#10b981' }
                  }
                ]}
                layout={{
                  height: 320,
                  margin: { t: 20, b: 80, l: 40, r: 20 },
                  barmode: 'stack',
                  xaxis: { tickangle: -45 },
                  yaxis: { range: [0, 280] },
                  paper_bgcolor: 'transparent',
                  plot_bgcolor: 'transparent',
                  showlegend: false
                }}
                config={{ responsive: true, displayModeBar: false }}
                style={{ width: '100%', height: '100%' }}
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
                <span>PFCRT</span>
                <span className="ml-auto font-medium">92</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded-sm"></div>
                <span>PFDHFR</span>
                <span className="ml-auto font-medium">78</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-500 rounded-sm"></div>
                <span>PFDHPS</span>
                <span className="ml-auto font-medium">52</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-cyan-500 rounded-sm"></div>
                <span>PFMDR1</span>
                <span className="ml-auto font-medium">44</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                <span>Kelch</span>
                <span className="ml-auto font-medium">8</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ethnicity Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Ethnicity Distribution</CardTitle>
            <CardDescription>Ethnic groups represented in sample collection</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <Plot
                data={[{
                  type: 'pie',
                  labels: ethnicityData.map(d => d.name),
                  values: ethnicityData.map(d => d.value),
                  marker: {
                    colors: ethnicityData.map(d => d.color)
                  },
                  texttemplate: '%{percent:.1%}',
                  hovertemplate: '%{label}: %{value} samples<extra></extra>'
                }]}
                layout={{
                  height: 256,
                  margin: { t: 20, b: 20, l: 20, r: 20 },
                  showlegend: false,
                  paper_bgcolor: 'transparent',
                  plot_bgcolor: 'transparent'
                }}
                config={{ responsive: true, displayModeBar: false }}
                style={{ width: '100%', height: '100%' }}
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {ethnicityData.map((ethnicity, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ethnicity.color }}></div>
                  <span className="text-xs text-gray-600">{ethnicity.name} ({ethnicity.value})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Parasitemia Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Parasitemia Level Distribution</CardTitle>
          <CardDescription>Distribution of parasite density levels in positive samples</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <Plot
              data={[{
                type: 'bar',
                x: parasitemiaData.map(d => d.range),
                y: parasitemiaData.map(d => d.count),
                marker: { color: '#f59e0b' },
                hovertemplate: '%{x}: %{y}<extra></extra>'
              }]}
              layout={{
                height: 256,
                margin: { t: 20, b: 60, l: 40, r: 20 },
                xaxis: { title: '' },
                yaxis: { title: '' },
                paper_bgcolor: 'transparent',
                plot_bgcolor: 'transparent'
              }}
              config={{ responsive: true, displayModeBar: false }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DataOverview;
