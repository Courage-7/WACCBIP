
import { Card, CardContent } from "@/components/ui/card";
import { TestTube, MapPin, Calendar, Dna } from "lucide-react";

const GRCOverview = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-full">
              <TestTube className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Samples</p>
              <p className="text-2xl font-bold text-gray-900">185</p>
              <p className="text-xs text-blue-600">P. falciparum</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-full">
              <MapPin className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Regions Covered</p>
              <p className="text-2xl font-bold text-gray-900">5</p>
              <p className="text-xs text-green-600">Across Ghana</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-full">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Collection Period</p>
              <p className="text-2xl font-bold text-gray-900">2021</p>
              <p className="text-xs text-purple-600">October</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 rounded-full">
              <Dna className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Resistance Markers</p>
              <p className="text-2xl font-bold text-gray-900">8</p>
              <p className="text-xs text-red-600">Analyzed</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GRCOverview;
