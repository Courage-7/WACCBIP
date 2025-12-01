
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";
import 'leaflet/dist/leaflet.css';

const GeneticMutationMap = () => {
  const regions = [
    {
      name: "Greater Accra",
      coordinates: { lat: 5.6037, lng: -0.1870 },
      mutations: {
        PfCRT: { prevalence: 88, type: "K76T", samples: 145 },
        PfDHFR: { prevalence: 75, type: "N51I", samples: 142 },
        PfDHPS: { prevalence: 52, type: "A437G", samples: 138 },
        PfMDR1: { prevalence: 42, type: "N86Y", samples: 135 },
        Kelch: { prevalence: 14, type: "C580Y", samples: 128 },
        McCOIL: { complexity: 2.3, samples: 145 },
        PfEXO: { prevalence: 18, type: "E415G", samples: 120 }
      },
      totalSamples: 145
    },
    {
      name: "Ashanti",
      coordinates: { lat: 6.6885, lng: -1.6244 },
      mutations: {
        PfCRT: { prevalence: 94, type: "K76T", samples: 178 },
        PfDHFR: { prevalence: 81, type: "N51I", samples: 175 },
        PfDHPS: { prevalence: 58, type: "A437G", samples: 169 },
        PfMDR1: { prevalence: 48, type: "N86Y", samples: 162 },
        Kelch: { prevalence: 9, type: "C580Y", samples: 156 },
        McCOIL: { complexity: 2.1, samples: 178 },
        PfEXO: { prevalence: 22, type: "E415G", samples: 165 }
      },
      totalSamples: 178
    },
    {
      name: "Northern",
      coordinates: { lat: 9.4034, lng: -0.8424 },
      mutations: {
        PfCRT: { prevalence: 72, type: "K76T", samples: 98 },
        PfDHFR: { prevalence: 85, type: "N51I", samples: 96 },
        PfDHPS: { prevalence: 44, type: "A437G", samples: 89 },
        PfMDR1: { prevalence: 31, type: "N86Y", samples: 84 },
        Kelch: { prevalence: 17, type: "C580Y", samples: 78 },
        McCOIL: { complexity: 1.8, samples: 98 },
        PfEXO: { prevalence: 12, type: "E415G", samples: 82 }
      },
      totalSamples: 98
    },
    {
      name: "Upper East",
      coordinates: { lat: 10.7404, lng: -0.8566 },
      mutations: {
        PfCRT: { prevalence: 76, type: "K76T", samples: 78 },
        PfDHFR: { prevalence: 92, type: "N51I", samples: 76 },
        PfDHPS: { prevalence: 38, type: "A437G", samples: 71 },
        PfMDR1: { prevalence: 28, type: "N86Y", samples: 68 },
        Kelch: { prevalence: 21, type: "C580Y", samples: 62 },
        McCOIL: { complexity: 1.6, samples: 78 },
        PfEXO: { prevalence: 15, type: "E415G", samples: 65 }
      },
      totalSamples: 78
    },
    {
      name: "Western",
      coordinates: { lat: 5.2699, lng: -2.3104 },
      mutations: {
        PfCRT: { prevalence: 84, type: "K76T", samples: 112 },
        PfDHFR: { prevalence: 73, type: "N51I", samples: 109 },
        PfDHPS: { prevalence: 49, type: "A437G", samples: 105 },
        PfMDR1: { prevalence: 39, type: "N86Y", samples: 98 },
        Kelch: { prevalence: 11, type: "C580Y", samples: 92 },
        McCOIL: { complexity: 2.0, samples: 112 },
        PfEXO: { prevalence: 19, type: "E415G", samples: 95 }
      },
      totalSamples: 112
    }
  ];

  const getMutationColor = (prevalence: number) => {
    if (prevalence >= 70) return "bg-red-500";
    if (prevalence >= 50) return "bg-orange-500";
    if (prevalence >= 30) return "bg-yellow-500";
    return "bg-green-500";
  };

  const getMutationRisk = (prevalence: number) => {
    if (prevalence >= 70) return "High";
    if (prevalence >= 50) return "Medium";
    if (prevalence >= 30) return "Low";
    return "Minimal";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Vector Insecticide Resistance Distribution</CardTitle>
          <CardDescription>Vector resistance patterns and genetics across Ghana regions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96 rounded-lg overflow-hidden relative">
            {/* Ensure you have: import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";
        And leaflet CSS in your app entry: import 'leaflet/dist/leaflet.css'; */}
            <MapContainer
              center={[7.95, -1.2]}
              zoom={6.2}
              className="h-full w-full"
              scrollWheelZoom={false}
              attributionControl={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {regions.map(region => {
              const avgPrevalence = Math.round(
                (region.mutations.PfCRT.prevalence +
                  region.mutations.PfDHFR.prevalence +
                  region.mutations.PfDHPS.prevalence +
                  region.mutations.PfMDR1.prevalence +
                  region.mutations.Kelch.prevalence) / 5
              );
              const colorMap: Record<string, string> = {
                High: "#ef4444",
                Medium: "#f97316",
                Low: "#eab308",
                Minimal: "#22c55e"
              };
              const risk = getMutationRisk(avgPrevalence);
              return (
                <CircleMarker
                  key={region.name}
                  center={[region.coordinates.lat, region.coordinates.lng]}
                  radius={10}
                  pathOptions={{
                    color: colorMap[risk],
                    fillColor: colorMap[risk],
                    fillOpacity: 0.75,
                    weight: 2
                  }}
                >
                  <Tooltip direction="top" offset={[0, -6]} opacity={1} permanent={false}>
                    <div className="text-xs">
                      <div className="font-semibold">{region.name}</div>
                      <div>Avg Prev: {avgPrevalence}%</div>
                      <div>Risk: {risk}</div>
                      <div>Samples: {region.totalSamples}</div>
                      <div>McCOIL: {region.mutations.McCOIL.complexity}</div>
                    </div>
                  </Tooltip>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>
        <div className="mt-4 bg-gray-50 p-3 rounded-lg">
          <h5 className="text-sm font-semibold mb-2">Mutation Prevalence Legend</h5>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center text-sm">
              <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
              High (≥70%)
            </div>
            <div className="flex items-center text-sm">
              <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
              Medium (50-69%)
            </div>
            <div className="flex items-center text-sm">
              <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
              Low (30-49%)
            </div>
            <div className="flex items-center text-sm">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              Minimal (&lt;30%)
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
      <Card>
        <CardHeader>
          <CardTitle>Regional Risk Assessment</CardTitle>
          <CardDescription>Vector insecticide resistance risk by region</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {regions.map((region) => {
              const avgPrevalence = Math.round(
                (region.mutations.PfCRT.prevalence +
                  region.mutations.PfDHFR.prevalence +
                  region.mutations.PfDHPS.prevalence +
                  region.mutations.PfMDR1.prevalence +
                  region.mutations.Kelch.prevalence) / 5
              );
              const riskLevel = getMutationRisk(avgPrevalence);

              return (
                <div key={region.name} className="border rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium text-sm">{region.name}</h4>
                      <p className="text-xs text-gray-500">{region.totalSamples} samples</p>
                    </div>
                    <Badge className={`${getMutationColor(avgPrevalence)} text-white`}>
                      {riskLevel}
                    </Badge>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Avg. Prevalence:</span>
                      <span className="font-medium">{avgPrevalence}%</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span>McCOIL Complexity:</span>
                      <span>{region.mutations.McCOIL.complexity}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span>Highest:</span>
                      <span>PfDHFR ({region.mutations.PfDHFR.prevalence}%)</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GeneticMutationMap;
