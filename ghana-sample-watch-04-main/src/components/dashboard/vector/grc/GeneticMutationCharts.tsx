
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, ComposedChart } from "recharts";

const GeneticMutationCharts = () => {
  const mutationData = [
    { marker: "PfCRT K76T", prevalence: 80, resistance: "Chloroquine", samples: 634 },
    { marker: "PfDHFR N51I", prevalence: 78, resistance: "Sulfadoxine", samples: 613 },
    { marker: "PfDHPS A437G", prevalence: 45, resistance: "Pyrimethamine", samples: 559 },
    { marker: "PfMDR1 N86Y", prevalence: 37, resistance: "Mefloquine", samples: 531 },
    { marker: "Kelch C580Y", prevalence: 12, resistance: "Artemisinin", samples: 400 }
  ];

  const regionalComparison = [
    { region: "Ashanti", PfCRT: 92, PfDHFR: 78, PfDHPS: 52, PfMDR1: 44, Kelch: 8 },
    { region: "Greater Accra", PfCRT: 85, PfDHFR: 72, PfDHPS: 45, PfMDR1: 38, Kelch: 12 },
    { region: "Western", PfCRT: 81, PfDHFR: 69, PfDHPS: 47, PfMDR1: 41, Kelch: 9 },
    { region: "Upper East", PfCRT: 74, PfDHFR: 89, PfDHPS: 41, PfMDR1: 35, Kelch: 18 },
    { region: "Northern", PfCRT: 68, PfDHFR: 82, PfDHPS: 38, PfMDR1: 29, Kelch: 15 }
  ];

  const trendData = [
    { year: "2020", PfCRT: 72, PfDHFR: 68, Kelch: 5 },
    { year: "2021", PfCRT: 75, PfDHFR: 71, Kelch: 7 },
    { year: "2022", PfCRT: 78, PfDHFR: 74, Kelch: 9 },
    { year: "2023", PfCRT: 80, PfDHFR: 76, Kelch: 11 },
    { year: "2024", PfCRT: 80, PfDHFR: 78, Kelch: 12 }
  ];

  const drugResistanceDistribution = [
    { drug: "Chloroquine", resistant: 80, sensitive: 20 },
    { drug: "Sulfadoxine-Pyrimethamine", resistant: 62, sensitive: 38 },
    { drug: "Mefloquine", resistant: 37, sensitive: 63 },
    { drug: "Artemisinin", resistant: 12, sensitive: 88 }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Overall Mutation Prevalence */}
      <Card>
        <CardHeader>
          <CardTitle>Genetic Marker Prevalence</CardTitle>
          <CardDescription>Drug resistance mutations and sample counts</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              prevalence: { label: "Prevalence %", color: "#3B82F6" },
              samples: { label: "Sample Count", color: "#10B981" },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={mutationData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="marker" angle={-45} textAnchor="end" height={100} />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar yAxisId="left" dataKey="prevalence" fill="#3B82F6" name="Prevalence %" />
                <Line yAxisId="right" type="monotone" dataKey="samples" stroke="#10B981" strokeWidth={2} name="Sample Count" />
              </ComposedChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Regional Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Regional Mutation Comparison</CardTitle>
          <CardDescription>Drug resistance patterns across Ghana regions</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              PfCRT: { label: "PfCRT", color: "#EF4444" },
              PfDHFR: { label: "PfDHFR", color: "#F59E0B" },
              PfDHPS: { label: "PfDHPS", color: "#8B5CF6" },
              PfMDR1: { label: "PfMDR1", color: "#06B6D4" },
              Kelch: { label: "Kelch", color: "#10B981" },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionalComparison}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="region" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="PfCRT" stackId="a" fill="#EF4444" name="PfCRT" />
                <Bar dataKey="PfDHFR" stackId="a" fill="#F59E0B" name="PfDHFR" />
                <Bar dataKey="PfDHPS" stackId="a" fill="#8B5CF6" name="PfDHPS" />
                <Bar dataKey="PfMDR1" stackId="a" fill="#06B6D4" name="PfMDR1" />
                <Bar dataKey="Kelch" stackId="a" fill="#10B981" name="Kelch" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Trend Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Mutation Trends Over Time</CardTitle>
          <CardDescription>5-year evolution of key resistance markers</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              PfCRT: { label: "PfCRT K76T", color: "#EF4444" },
              PfDHFR: { label: "PfDHFR N51I", color: "#F59E0B" },
              Kelch: { label: "Kelch C580Y", color: "#10B981" },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="PfCRT" stroke="#EF4444" strokeWidth={3} name="PfCRT K76T" />
                <Line type="monotone" dataKey="PfDHFR" stroke="#F59E0B" strokeWidth={3} name="PfDHFR N51I" />
                <Line type="monotone" dataKey="Kelch" stroke="#10B981" strokeWidth={3} name="Kelch C580Y" />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Drug Resistance Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Drug Resistance Distribution</CardTitle>
          <CardDescription>Proportion of resistant vs sensitive samples</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {drugResistanceDistribution.map((drug, index) => (
              <div key={drug.drug} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{drug.drug}</span>
                  <span>{drug.resistant}% resistant</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${drug.resistant}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GeneticMutationCharts;
