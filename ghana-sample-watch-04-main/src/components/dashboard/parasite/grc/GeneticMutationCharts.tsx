
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer } from "@/components/ui/chart";
import Plot from 'react-plotly.js';

const GeneticMutationCharts = () => {
  const mutationData = [
    { marker: "PfCRT K76T", prevalence: 83, resistance: "Chloroquine", samples: 711 },
    { marker: "PfDHFR N51I", prevalence: 81, resistance: "Sulfadoxine", samples: 698 },
    { marker: "PfDHPS A437G", prevalence: 48, resistance: "Pyrimethamine", samples: 672 },
    { marker: "PfMDR1 N86Y", prevalence: 38, resistance: "Mefloquine", samples: 645 },
    { marker: "PfEXO E415G", prevalence: 17, resistance: "Exonuclease", samples: 627 },
    { marker: "Kelch C580Y", prevalence: 14, resistance: "Artemisinin", samples: 516 }
  ];

  const regionalComparison = [
    { region: "Ashanti", PfCRT: 94, PfDHFR: 81, PfDHPS: 58, PfMDR1: 48, Kelch: 9, McCOIL: 2.1 },
    { region: "Greater Accra", PfCRT: 88, PfDHFR: 75, PfDHPS: 52, PfMDR1: 42, Kelch: 14, McCOIL: 2.3 },
    { region: "Western", PfCRT: 84, PfDHFR: 73, PfDHPS: 49, PfMDR1: 39, Kelch: 11, McCOIL: 2.0 },
    { region: "Upper East", PfCRT: 76, PfDHFR: 92, PfDHPS: 38, PfMDR1: 28, Kelch: 21, McCOIL: 1.6 },
    { region: "Northern", PfCRT: 72, PfDHFR: 85, PfDHPS: 44, PfMDR1: 31, Kelch: 17, McCOIL: 1.8 }
  ];

  const speciesDistribution = [
    { species: "P. falciparum", count: 892, percentage: 78.5 },
    { species: "P. vivax", count: 124, percentage: 10.9 },
    { species: "P. ovale", count: 89, percentage: 7.8 },
    { species: "P. malariae", count: 32, percentage: 2.8 }
  ];

  const complexityData = [
    { region: "Ashanti", complexity: 2.1, samples: 178 },
    { region: "Greater Accra", complexity: 2.3, samples: 145 },
    { region: "Western", complexity: 2.0, samples: 112 },
    { region: "Northern", complexity: 1.8, samples: 98 },
    { region: "Upper East", complexity: 1.6, samples: 78 }
  ];

  const colors = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444"];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
      {/* Overall Mutation Prevalence */}
      <Card>
        <CardHeader>
          <CardTitle>Parasite Genetic Marker Prevalence</CardTitle>
          <CardDescription>Drug resistance mutations and sample counts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full">
            <Plot
              data={[
                {
                  x: mutationData.map(d => d.marker),
                  y: mutationData.map(d => d.prevalence),
                  name: 'Prevalence %',
                  type: 'bar',
                  marker: { color: '#3B82F6' },
                  yaxis: 'y',
                  hovertemplate: '<b>%{x}</b><br>Prevalence: %{y}%<extra></extra>'
                },
                {
                  x: mutationData.map(d => d.marker),
                  y: mutationData.map(d => d.samples),
                  name: 'Sample Count',
                  type: 'scatter',
                  mode: 'lines+markers',
                  line: { color: '#10B981', width: 3 },
                  marker: { size: 8 },
                  yaxis: 'y2',
                  hovertemplate: '<b>%{x}</b><br>Samples: %{y}<extra></extra>'
                }
              ]}
              layout={{
                xaxis: { title: '', tickangle: -45 },
                yaxis: { title: 'Prevalence (%)', side: 'left' },
                yaxis2: { title: 'Sample Count', side: 'right', overlaying: 'y' },
                autosize: true,
                margin: { l: 60, r: 60, t: 20, b: 120 },
                legend: { orientation: 'h', y: 1.15 },
                hovermode: 'closest'
              }}
              style={{ width: '100%', height: '100%' }}
              config={{ responsive: true, displayModeBar: true }}
              useResizeHandler={true}
            />
          </div>
        </CardContent>
      </Card>

      {/* Regional Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Regional Mutation Comparison</CardTitle>
          <CardDescription>Drug resistance patterns across Ghana regions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full">
            <Plot
              data={[
                {
                  x: regionalComparison.map(d => d.region),
                  y: regionalComparison.map(d => d.PfCRT),
                  name: 'PfCRT',
                  type: 'bar',
                  marker: { color: '#EF4444' }
                },
                {
                  x: regionalComparison.map(d => d.region),
                  y: regionalComparison.map(d => d.PfDHFR),
                  name: 'PfDHFR',
                  type: 'bar',
                  marker: { color: '#F59E0B' }
                },
                {
                  x: regionalComparison.map(d => d.region),
                  y: regionalComparison.map(d => d.PfDHPS),
                  name: 'PfDHPS',
                  type: 'bar',
                  marker: { color: '#8B5CF6' }
                },
                {
                  x: regionalComparison.map(d => d.region),
                  y: regionalComparison.map(d => d.PfMDR1),
                  name: 'PfMDR1',
                  type: 'bar',
                  marker: { color: '#06B6D4' }
                },
                {
                  x: regionalComparison.map(d => d.region),
                  y: regionalComparison.map(d => d.Kelch),
                  name: 'Kelch',
                  type: 'bar',
                  marker: { color: '#10B981' }
                }
              ]}
              layout={{
                xaxis: { title: '', tickangle: -20 },
                yaxis: { title: 'Prevalence (%)' },
                autosize: true,
                margin: { l: 60, r: 30, t: 20, b: 80 },
                barmode: 'group',
                legend: { orientation: 'h', y: 1.15 },
                hovermode: 'closest'
              }}
              style={{ width: '100%', height: '100%' }}
              config={{ responsive: true, displayModeBar: true }}
              useResizeHandler={true}
            />
          </div>
        </CardContent>
      </Card>

      {/* McCOIL Complexity Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>McCOIL Complexity Analysis</CardTitle>
          <CardDescription>Multiplicity of infection by region</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full">
            <Plot
              data={[
                {
                  x: complexityData.map(d => d.samples),
                  y: complexityData.map(d => d.complexity),
                  text: complexityData.map(d => d.region),
                  mode: 'markers',
                  type: 'scatter',
                  marker: { 
                    size: 12, 
                    color: '#8B5CF6',
                    line: { color: '#fff', width: 2 }
                  },
                  hovertemplate: '<b>%{text}</b><br>Samples: %{x}<br>McCOIL: %{y}<extra></extra>'
                }
              ]}
              layout={{
                xaxis: { title: 'Sample Count' },
                yaxis: { title: 'McCOIL Complexity' },
                autosize: true,
                margin: { l: 60, r: 30, t: 20, b: 60 },
                hovermode: 'closest'
              }}
              style={{ width: '100%', height: '100%' }}
              config={{ responsive: true, displayModeBar: true }}
              useResizeHandler={true}
            />
          </div>
        </CardContent>
      </Card>

      {/* Species Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Parasite Species Distribution</CardTitle>
          <CardDescription>Plasmodium species identified in samples</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full">
            <Plot
              data={[
                {
                  labels: speciesDistribution.map(d => d.species),
                  values: speciesDistribution.map(d => d.count),
                  type: 'pie',
                  marker: { colors: colors },
                  textinfo: 'label+percent',
                  hole: 0.3,
                  hovertemplate: '<b>%{label}</b><br>Count: %{value}<br>%{percent}<extra></extra>'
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
        </CardContent>
      </Card>
    </div>
  );
};

export default GeneticMutationCharts;
