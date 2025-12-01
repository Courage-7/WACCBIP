import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Plot from 'react-plotly.js';
import { Badge } from "@/components/ui/badge";

const LocationDistribution = () => {
  const locationData = [
    { region: "Upper West", samples: 45, resistance: 65 },
    { region: "Northern", samples: 38, resistance: 58 },
    { region: "Upper East", samples: 32, resistance: 72 },
    { region: "Brong Ahafo", samples: 28, resistance: 45 },
    { region: "Ashanti", samples: 42, resistance: 52 },
  ];

  const studyInfo = {
    totalSamples: 185,
    studyCode: "1266-PF-GH-AWANDARE-ICS",
    species: "Plasmodium falciparum",
    country: "Ghana"
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Geographic Distribution</CardTitle>
        <CardDescription>
          Sample distribution and resistance patterns by region
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-sm font-medium">Study Information</div>
            <div className="space-y-1 text-sm text-muted-foreground">
              <div>Code: {studyInfo.studyCode}</div>
              <div>Species: {studyInfo.species}</div>
              <div>Country: {studyInfo.country}</div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-sm font-medium">Total Samples</div>
            <Badge variant="outline" className="text-lg px-3 py-1">
              {studyInfo.totalSamples}
            </Badge>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Samples by Region</h4>
          <div className="h-80 w-full">
            <Plot
              data={[
                {
                  x: locationData.map(d => d.region),
                  y: locationData.map(d => d.samples),
                  type: 'bar',
                  name: 'Sample Count',
                  marker: { color: '#3b82f6' },
                  hovertemplate: '<b>%{x}</b><br>Samples: %{y}<extra></extra>'
                }
              ]}
              layout={{
                xaxis: { title: '', tickangle: -45 },
                yaxis: { title: 'Sample Count' },
                autosize: true,
                margin: { l: 60, r: 30, t: 20, b: 100 },
                hovermode: 'closest'
              }}
              style={{ width: '100%', height: '100%' }}
              config={{ responsive: true, displayModeBar: true }}
              useResizeHandler={true}
            />
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Resistance Prevalence by Region</h4>
          <div className="space-y-2">
            {locationData.map((location) => (
              <div key={location.region} className="flex items-center justify-between">
                <span className="text-sm">{location.region}</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-secondary rounded-full h-2">
                    <div 
                      className="bg-destructive h-2 rounded-full" 
                      style={{ width: `${location.resistance}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-8">{location.resistance}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default LocationDistribution;
