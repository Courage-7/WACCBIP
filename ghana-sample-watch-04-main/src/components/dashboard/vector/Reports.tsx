
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Download, Calendar, TrendingUp, MapPin, BarChart3 } from "lucide-react";
import SampleReportCard from "../SampleReportCard";
import ReportGenerator from "../ReportGenerator";
import { useState } from "react";

const Reports = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<{title: string, description: string, type: string} | null>(null);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);

  const reportTemplates = [
    {
      title: "Monthly Vector Analysis",
      description: "Comprehensive monthly analysis of vector collection data",
      lastGenerated: "June 1, 2024",
      icon: Calendar,
      type: "monthly"
    },
    {
      title: "Species Distribution Report",
      description: "Detailed breakdown of vector species identification",
      lastGenerated: "May 28, 2024",
      icon: BarChart3,
      type: "analysis"
    },
    {
      title: "Geographic Distribution Analysis",
      description: "Regional analysis of vector distribution across Ghana",
      lastGenerated: "May 25, 2024",
      icon: MapPin,
      type: "geographic"
    },
    {
      title: "Infection Trend Analysis",
      description: "Longitudinal trends in vector infection rates",
      lastGenerated: "May 20, 2024",
      icon: TrendingUp,
      type: "trends"
    }
  ];

  const recentReports = [
    {
      name: "June 2024 Vector Summary.pdf",
      date: "2024-06-01",
      size: "2.1 MB",
      status: "Ready"
    },
    {
      name: "Q2 Vector Species Distribution.pdf",
      date: "2024-05-28",
      size: "1.9 MB",
      status: "Ready"
    },
    {
      name: "Regional Vector Analysis May 2024.pdf",
      date: "2024-05-25",
      size: "2.8 MB",
      status: "Ready"
    },
    {
      name: "Vector Infection Trends Q2 2024.pdf",
      date: "2024-05-20",
      size: "2.3 MB",
      status: "Ready"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Sample Report Card */}
      <SampleReportCard type="vector" />
      
      {/* Report Generation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Generate New Report</span>
          </CardTitle>
          <CardDescription>Select a report template to generate updated analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reportTemplates.map((template, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <div className="bg-green-100 p-2 rounded-lg">
                      <template.icon className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">{template.title}</h4>
                      <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                      <p className="text-xs text-gray-500 mb-3">Last generated: {template.lastGenerated}</p>
                      <Button 
                        size="sm" 
                        className="w-full"
                        onClick={() => {
                          setSelectedTemplate(template);
                          setIsGeneratorOpen(true);
                        }}
                      >
                        Generate Report
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Reports */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Reports</CardTitle>
          <CardDescription>Download and view previously generated reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentReports.map((report, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-3">
                  <div className="bg-green-100 p-2 rounded">
                    <FileText className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{report.name}</p>
                    <p className="text-sm text-gray-500">{report.date} • {report.size}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                    {report.status}
                  </span>
                  <Button variant="ghost" size="sm">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="bg-green-100 p-3 rounded-full w-fit mx-auto mb-3">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">298</h3>
              <p className="text-sm text-gray-600">Total Vectors This Quarter</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="bg-red-100 p-3 rounded-full w-fit mx-auto mb-3">
                <TrendingUp className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">30.5%</h3>
              <p className="text-sm text-gray-600">Vector Infection Rate</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="bg-blue-100 p-3 rounded-full w-fit mx-auto mb-3">
                <MapPin className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">12</h3>
              <p className="text-sm text-gray-600">Active Collection Sites</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Report Generator Dialog */}
      {selectedTemplate && (
        <ReportGenerator
          isOpen={isGeneratorOpen}
          onClose={() => {
            setIsGeneratorOpen(false);
            setSelectedTemplate(null);
          }}
          reportTemplate={selectedTemplate}
          dataType="vector"
        />
      )}
    </div>
  );
};

export default Reports;
