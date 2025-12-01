import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import GRCReports from "@/components/dashboard/parasite/GRCReports";

const ParasiteDemoPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-900/20 via-blue-900/30 to-teal-900/20">
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="outline"
            onClick={() => navigate("/")}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Login
          </Button>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Parasite Research Findings</h1>
            <p className="text-gray-600">Current genetic resistance and compliance data</p>
          </div>
          <div className="w-24" /> {/* Spacer for centering */}
        </div>
        
        <GRCReports />
      </div>
    </div>
  );
};

export default ParasiteDemoPage;