
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const ReportGeneration = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Generate Vector GRC Reports</CardTitle>
        <CardDescription>Create comprehensive governance, risk, and compliance reports for vector studies</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button className="h-auto p-4 justify-start bg-green-600 hover:bg-green-700">
            <div className="text-left">
              <p className="font-semibold">Vector Compliance Summary</p>
              <p className="text-sm text-gray-100">Comprehensive vector study compliance overview</p>
            </div>
          </Button>
          <Button className="h-auto p-4 justify-start" variant="outline">
            <div className="text-left">
              <p className="font-semibold">Vector Risk Assessment Report</p>
              <p className="text-sm text-gray-600">Field safety and operational risk analysis</p>
            </div>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ReportGeneration;
