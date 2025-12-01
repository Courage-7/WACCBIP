
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield } from "lucide-react";

const ComplianceMetrics = () => {
  const complianceMetrics = [
    {
      category: "Collection Protocols",
      score: 96,
      status: "Compliant",
      issues: 0,
      lastAudit: "2024-05-15"
    },
    {
      category: "Species Identification",
      score: 94,
      status: "Compliant",
      issues: 1,
      lastAudit: "2024-05-20"
    },
    {
      category: "Data Recording",
      score: 90,
      status: "Minor Issues",
      issues: 2,
      lastAudit: "2024-05-18"
    },
    {
      category: "Environmental Safety",
      score: 99,
      status: "Compliant",
      issues: 0,
      lastAudit: "2024-05-22"
    }
  ];

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      "Compliant": "bg-green-100 text-green-800",
      "Minor Issues": "bg-yellow-100 text-yellow-800",
      "Non-Compliant": "bg-red-100 text-red-800",
    };
    return statusConfig[status as keyof typeof statusConfig] || "bg-gray-100 text-gray-800";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Shield className="w-5 h-5" />
          <span>Vector Compliance Metrics</span>
        </CardTitle>
        <CardDescription>Current compliance status across key vector study categories</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {complianceMetrics.map((metric, index) => (
            <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-4">
                <div>
                  <h4 className="font-semibold text-gray-900">{metric.category}</h4>
                  <p className="text-sm text-gray-500">Last audit: {metric.lastAudit}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">{metric.score}%</p>
                  <p className="text-sm text-gray-500">{metric.issues} issues</p>
                </div>
                <Badge className={getStatusBadge(metric.status)}>
                  {metric.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ComplianceMetrics;
