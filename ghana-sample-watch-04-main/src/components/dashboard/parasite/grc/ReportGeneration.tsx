
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const ReportGeneration = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Generate GRC Reports</CardTitle>
        <CardDescription>Create comprehensive governance, risk, and compliance reports</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button className="h-auto p-4 justify-start">
            <div className="text-left">
              <p className="font-semibold">Compliance Summary Report</p>
              <p className="text-sm text-gray-600">Comprehensive compliance status overview</p>
            </div>
          </Button>
          <Button className="h-auto p-4 justify-start" variant="outline">
            <div className="text-left">
              <p className="font-semibold">Risk Assessment Report</p>
              <p className="text-sm text-gray-600">Detailed risk analysis and mitigation plans</p>
            </div>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ReportGeneration;
