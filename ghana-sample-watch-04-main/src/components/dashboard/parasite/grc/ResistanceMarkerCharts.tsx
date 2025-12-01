import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Plot from 'react-plotly.js';

const ResistanceMarkerCharts = () => {
  const resistanceData = [
    { marker: "Kelch", wildType: 85, mutant: 15 },
    { marker: "PfCRT", wildType: 20, mutant: 80 },
    { marker: "PfDHFR", wildType: 30, mutant: 70 },
    { marker: "PfDHPS", wildType: 75, mutant: 25 },
    { marker: "PfMDR1", wildType: 45, mutant: 55 },
  ];

  const coilData = [
    { name: "Single Infection (COI=1)", value: 68, color: "#22c55e" },
    { name: "Mixed Infection (COI>1)", value: 32, color: "#ef4444" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resistance Marker Analysis</CardTitle>
        <CardDescription>
          Distribution of wild-type vs mutant markers across samples
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h4 className="font-semibold mb-3">Resistance Markers Distribution</h4>
          <div className="h-80 w-full">
            <Plot
              data={[
                {
                  x: resistanceData.map(d => d.marker),
                  y: resistanceData.map(d => d.wildType),
                  name: 'Wild Type %',
                  type: 'bar',
                  marker: { color: '#22c55e' },
                },
                {
                  x: resistanceData.map(d => d.marker),
                  y: resistanceData.map(d => d.mutant),
                  name: 'Mutant %',
                  type: 'bar',
                  marker: { color: '#ef4444' },
                }
              ]}
              layout={{
                xaxis: { title: 'Resistance Marker', tickangle: -45 },
                yaxis: { title: 'Percentage (%)' },
                autosize: true,
                margin: { l: 60, r: 30, t: 20, b: 100 },
                legend: { orientation: 'h', y: 1.1 },
                hovermode: 'closest'
              }}
              style={{ width: '100%', height: '100%' }}
              config={{ responsive: true, displayModeBar: true }}
              useResizeHandler={true}
            />
          </div>
        </div>
        
        <div>
          <h4 className="font-semibold mb-3">Complexity of Infection (COI)</h4>
          <div className="h-80 w-full">
            <Plot
              data={[
                {
                  labels: coilData.map(d => d.name),
                  values: coilData.map(d => d.value),
                  type: 'pie',
                  marker: { colors: coilData.map(d => d.color) },
                  textinfo: 'label+percent',
                  hole: 0.3,
                  hoverinfo: 'label+value+percent'
                }
              ]}
              layout={{
                autosize: true,
                margin: { l: 20, r: 20, t: 20, b: 20 },
                showlegend: true,
                legend: { orientation: 'h', y: -0.1 }
              }}
              style={{ width: '100%', height: '100%' }}
              config={{ responsive: true, displayModeBar: true }}
              useResizeHandler={true}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ResistanceMarkerCharts;
