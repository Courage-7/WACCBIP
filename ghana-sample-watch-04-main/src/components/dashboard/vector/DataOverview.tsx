
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Plot from 'react-plotly.js';
import { TrendingUp, Calendar, MapPin, Activity } from "lucide-react";
import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";

const DataOverview = () => {
  const monthlyData = [
    { month: "Jan", samples: 38, infected: 8 },
    { month: "Feb", samples: 42, infected: 12 },
    { month: "Mar", samples: 35, infected: 6 },
    { month: "Apr", samples: 56, infected: 18 },
    { month: "May", samples: 61, infected: 22 },
    { month: "Jun", samples: 66, infected: 25 },
  ];

  const collectionSites = [
    { id: "1", name: "Accra Trap Station A", lat: 5.6037, lng: -0.1870, type: "collection" as const, data: { vectors: 145, infected: 35 } },
    { id: "2", name: "Kumasi Trap Station B", lat: 6.6885, lng: -1.6244, type: "collection" as const, data: { vectors: 178, infected: 52 } },
    { id: "3", name: "Tamale Collection Point", lat: 9.4034, lng: -0.8424, type: "collection" as const, data: { vectors: 98, infected: 18 } },
    { id: "4", name: "Cape Coast Trap Site", lat: 5.1057, lng: -1.2461, type: "collection" as const, data: { vectors: 67, infected: 15 } },
    { id: "5", name: "Ho Vector Station", lat: 6.6112, lng: 0.4720, type: "collection" as const, data: { vectors: 89, infected: 22 } },
    { id: "6", name: "Bolgatanga Trap A", lat: 10.7856, lng: -0.8513, type: "collection" as const, data: { vectors: 76, infected: 18 } },
    { id: "7", name: "Takoradi Collection B", lat: 4.8845, lng: -1.7554, type: "collection" as const, data: { vectors: 112, infected: 31 } },
    { id: "8", name: "Sunyani Trap Station", lat: 7.3397, lng: -2.3265, type: "collection" as const, data: { vectors: 54, infected: 12 } },
    { id: "9", name: "Wa Collection Point", lat: 10.0601, lng: -2.5057, type: "collection" as const, data: { vectors: 42, infected: 8 } },
    { id: "10", name: "Koforidua Trap Site", lat: 6.0898, lng: -0.2590, type: "collection" as const, data: { vectors: 73, infected: 19 } },
    { id: "11", name: "Techiman Vector Station", lat: 7.5939, lng: -1.9387, type: "collection" as const, data: { vectors: 61, infected: 14 } },
    { id: "12", name: "Dunkwa Collection Point", lat: 5.9667, lng: -1.7833, type: "collection" as const, data: { vectors: 38, infected: 9 } }
  ];

  const vectorTypes = [
    { name: "Anopheles gambiae", value: 134, color: "#ef4444" },
    { name: "Anopheles funestus", value: 87, color: "#f97316" },
    { name: "Anopheles arabiensis", value: 45, color: "#eab308" },
    { name: "Other species", value: 32, color: "#22c55e" },
  ];

  const collectionMethods = [
    { name: "Prokopack Aspiration", value: 178, percentage: 59.7, color: "#3b82f6" },
    { name: "Human Landing Catches", value: 120, percentage: 40.3, color: "#10b981" },
  ];

  const sampleStatus = [
    { name: "Unfed", value: 112 },
    { name: "Half Gravid", value: 89 },
    { name: "Gravid", value: 97 },
  ];

  const sampleStates = [
    { name: "SHIPPED", value: 134, percentage: 45.0, color: "#8b5cf6" },
    { name: "DISSECTED", value: 98, percentage: 32.9, color: "#06b6d4" },
    { name: "ARCHIVED", value: 66, percentage: 22.1, color: "#84cc16" },
  ];

  const isClient = typeof window !== "undefined";

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-full">
                <Activity className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Samples</p>
                <p className="text-2xl font-bold text-gray-900">298</p>
                <p className="text-xs text-green-600">+8% from last month</p>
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
                <p className="text-sm font-medium text-gray-600">Infected Vectors</p>
                <p className="text-2xl font-bold text-gray-900">91</p>
                <p className="text-xs text-red-600">30.5% infection rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-full">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-2xl font-bold text-gray-900">66</p>
                <p className="text-xs text-blue-600">25 infected</p>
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
                <p className="text-sm font-medium text-gray-600">Collection Sites</p>
                <p className="text-2xl font-bold text-gray-900">12</p>
                <p className="text-xs text-gray-500">Trap locations</p>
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
            <CardTitle>Monthly Vector Collection Trends</CardTitle>
            <CardDescription>Vector collection and infection trends over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <Plot
                data={[
                  {
                    type: 'scatter',
                    mode: 'lines',
                    name: 'Samples',
                    x: monthlyData.map(d => d.month),
                    y: monthlyData.map(d => d.samples),
                    fill: 'tozeroy',
                    fillcolor: 'rgba(16, 185, 129, 0.3)',
                    line: { color: '#10b981' }
                  },
                  {
                    type: 'scatter',
                    mode: 'lines',
                    name: 'Infected',
                    x: monthlyData.map(d => d.month),
                    y: monthlyData.map(d => d.infected),
                    fill: 'tozeroy',
                    fillcolor: 'rgba(239, 68, 68, 0.3)',
                    line: { color: '#ef4444' }
                  }
                ]}
                layout={{
                  height: 256,
                  margin: { t: 20, b: 40, l: 40, r: 20 },
                  xaxis: { title: '' },
                  yaxis: { title: '' },
                  paper_bgcolor: 'transparent',
                  plot_bgcolor: 'transparent',
                  showlegend: false
                }}
                config={{ responsive: true, displayModeBar: false }}
                style={{ width: '100%', height: '100%' }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Vector Species Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Vector Species Distribution</CardTitle>
            <CardDescription>Breakdown of collected vector species</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <Plot
                data={[{
                  type: 'pie',
                  labels: vectorTypes.map(d => d.name),
                  values: vectorTypes.map(d => d.value),
                  marker: {
                    colors: vectorTypes.map(d => d.color)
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
              {vectorTypes.map((type, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color }}></div>
                  <span className="text-xs text-gray-600">{type.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Analysis Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Collection Methods */}
        <Card>
          <CardHeader>
            <CardTitle>Collection Methods</CardTitle>
            <CardDescription>Distribution of vector collection techniques</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <Plot
                data={[{
                  type: 'pie',
                  labels: collectionMethods.map(d => d.name),
                  values: collectionMethods.map(d => d.value),
                  marker: {
                    colors: collectionMethods.map(d => d.color)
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
            <div className="mt-4 space-y-2">
              {collectionMethods.map((method, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: method.color }}></div>
                    <span className="text-xs text-gray-600">{method.name}</span>
                  </div>
                  <span className="text-xs font-medium">{method.percentage}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Sample Status */}
        <Card>
          <CardHeader>
            <CardTitle>Sample Status</CardTitle>
            <CardDescription>Current status of collected samples</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <Plot
                data={[{
                  type: 'bar',
                  x: sampleStatus.map(d => d.name),
                  y: sampleStatus.map(d => d.value),
                  marker: { color: '#f59e0b' },
                  hovertemplate: '%{x}: %{y}<extra></extra>'
                }]}
                layout={{
                  height: 256,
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

        {/* Sample States */}
        <Card>
          <CardHeader>
            <CardTitle>Sample States</CardTitle>
            <CardDescription>Processing status of samples</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <Plot
                data={[{
                  type: 'pie',
                  labels: sampleStates.map(d => d.name),
                  values: sampleStates.map(d => d.value),
                  marker: {
                    colors: sampleStates.map(d => d.color)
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
            <div className="mt-4 space-y-2">
              {sampleStates.map((state, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: state.color }}></div>
                    <span className="text-xs text-gray-600">{state.name}</span>
                  </div>
                  <span className="text-xs font-medium">{state.percentage}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leaflet Map */}
      <Card>
        <CardHeader>
          <CardTitle>Vector Collection Sites</CardTitle>
          <CardDescription>Active vector trap and collection sites across Ghana</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96 w-full rounded-lg overflow-hidden">
            {isClient && (
              <MapContainer
                center={[7.9465, -1.0232]}
                zoom={6}
                scrollWheelZoom={false}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {collectionSites.map((site) => {
                  const rate = (site.data.infected / site.data.vectors) * 100;
                  const color =
                    rate > 30 ? "#dc2626" : rate > 20 ? "#f97316" : rate > 10 ? "#eab308" : "#16a34a";
                  return (
                    <CircleMarker
                      key={site.id}
                      center={[site.lat, site.lng]}
                      radius={8}
                      pathOptions={{
                        color,
                        fillColor: color,
                        fillOpacity: 0.85,
                        weight: 2
                      }}
                    >
                      <Tooltip direction="top" offset={[0, -4]} opacity={1} permanent={false}>
                        <div className="text-xs">
                          <div className="font-semibold">{site.name}</div>
                          <div>Vectors: {site.data.vectors}</div>
                          <div>Infected: {site.data.infected}</div>
                          <div>Rate: {rate.toFixed(1)}%</div>
                        </div>
                      </Tooltip>
                    </CircleMarker>
                  );
                })}
              </MapContainer>
            )}
            {!isClient && (
              <div className="flex items-center justify-center h-full text-sm text-gray-500">
                Loading map...
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DataOverview;
