
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";

const RiskAssessment = () => {
  const riskAssessments = [
    {
      risk: "Field Team Safety",
      level: "Low",
      probability: "8%",
      impact: "Medium",
      mitigation: "Safety protocols and protective equipment provided",
      status: "Monitored"
    },
    {
      risk: "Sample Degradation",
      level: "Medium",
      probability: "12%",
      impact: "Medium",
      mitigation: "Cold chain maintenance and rapid processing",
      status: "Managed"
    },
    {
      risk: "Species Misidentification",
      level: "Low",
      probability: "5%",
      impact: "High",
      mitigation: "Expert verification and molecular confirmation",
      status: "Controlled"
    }
  ];

  const getRiskBadge = (level: string) => {
    const riskConfig = {
      "Very Low": "bg-green-100 text-green-800",
      "Low": "bg-blue-100 text-blue-800",
      "Medium": "bg-yellow-100 text-yellow-800",
      "High": "bg-red-100 text-red-800",
    };
    return riskConfig[level as keyof typeof riskConfig] || "bg-gray-100 text-gray-800";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5" />
          <span>Vector Study Risk Assessment</span>
        </CardTitle>
        <CardDescription>Current risk analysis for vector collection and study</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {riskAssessments.map((risk, index) => (
            <div key={index} className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-gray-900">{risk.risk}</h4>
                <Badge className={getRiskBadge(risk.level)}>
                  {risk.level} Risk
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Probability: <span className="font-medium">{risk.probability}</span></p>
                  <p className="text-gray-600">Impact: <span className="font-medium">{risk.impact}</span></p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-gray-600 mb-1">Mitigation:</p>
                  <p className="text-gray-900">{risk.mitigation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default RiskAssessment;
