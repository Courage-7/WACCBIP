
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";

const AuditTrail = () => {
  const auditTrail = [
    {
      date: "2024-06-01",
      action: "Vector sample VS001 processed",
      user: "Dr. Lucas Amenga-Etego",
      category: "Analysis",
      status: "Completed"
    },
    {
      date: "2024-06-01",
      action: "Field collection protocols reviewed",
      user: "Field Supervisor",
      category: "QC",
      status: "Approved"
    },
    {
      date: "2024-05-31",
      action: "Monthly vector compliance report generated",
      user: "System",
      category: "Reporting",
      status: "Automated"
    },
    {
      date: "2024-05-30",
      action: "Environmental safety assessment updated",
      user: "Safety Officer",
      category: "Risk Management",
      status: "Reviewed"
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Audit Trail</CardTitle>
        <CardDescription>Latest governance and compliance activities for vector studies</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {auditTrail.map((entry, index) => (
            <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="bg-green-100 p-2 rounded">
                  <FileText className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{entry.action}</p>
                  <p className="text-sm text-gray-500">{entry.date} • {entry.user}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="outline">{entry.category}</Badge>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  {entry.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default AuditTrail;
