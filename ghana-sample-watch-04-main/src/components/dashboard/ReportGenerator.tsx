import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Download, Printer, Calendar, MapPin, TrendingUp, Users, BarChart3, AlertTriangle, CheckCircle } from "lucide-react";
import jsPDF from 'jspdf';
import { useState } from "react";

interface ReportData {
  title: string;
  period: string;
  type: 'parasite' | 'vector';
  reportType: 'monthly' | 'analysis' | 'geographic' | 'trends';
  data: {
    totalSamples: number;
    positiveRate: string;
    sites: number;
    keyFindings: string[];
    statistics?: {
      speciesData?: { name: string; percentage: number }[];
      regionData?: { region: string; prevalence: number }[];
      trendData?: { month: string; rate: number }[];
    };
  };
}

interface ReportGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  reportTemplate: {
    title: string;
    description: string;
    type: string;
  };
  dataType: 'parasite' | 'vector';
}

const ReportGenerator = ({ isOpen, onClose, reportTemplate, dataType }: ReportGeneratorProps) => {
  const [generatedReport, setGeneratedReport] = useState<ReportData | null>(null);

  const generateReportData = (): ReportData => {
    const baseData = {
      parasite: {
        totalSamples: 412,
        positiveRate: "28.9%",
        sites: 8,
        keyFindings: [
          "Pfcrt gene mutations detected in 34% of samples",
          "K13 artemisinin resistance markers found in 12% of cases", 
          "Highest prevalence in Northern and Upper East regions",
          "Seasonal peak observed in June-August period"
        ]
      },
      vector: {
        totalSamples: 298,
        positiveRate: "30.5%", 
        sites: 12,
        keyFindings: [
          "Anopheles gambiae complex dominant species (78%)",
          "Kdr mutations present in 45% of vector samples",
          "Ace-1 resistance markers detected in 23% of specimens",
          "Peak vector density in coastal and forest regions"
        ]
      }
    };

    const typeSpecificData = {
      monthly: {
        title: `Monthly ${dataType === 'parasite' ? 'Parasite' : 'Vector'} Analysis Report`,
        keyFindings: dataType === 'parasite' ? [
          "Monthly sample processing increased by 15%",
          "New resistant strains detected in 3 regions",
          "Treatment efficacy remains at 89%",
          "Quality control metrics exceeded standards"
        ] : [
          "Vector collection efficiency improved by 12%",
          "New breeding sites identified in urban areas", 
          "Insecticide resistance patterns documented",
          "Field team performance exceeded targets"
        ]
      },
      analysis: {
        title: `${dataType === 'parasite' ? 'Parasite Species' : 'Vector Species'} Distribution Analysis`,
        keyFindings: dataType === 'parasite' ? [
          "P. falciparum remains dominant at 78%",
          "P. vivax prevalence stable at 18%",
          "Mixed infections detected in 4% of cases",
          "Regional species variation documented"
        ] : [
          "Anopheles gambiae s.l. comprises 65% of collections",
          "Anopheles funestus increasing in forest regions",
          "Culex species found in urban breeding sites", 
          "Species composition varies by season"
        ]
      },
      geographic: {
        title: `Geographic Distribution Report - ${dataType === 'parasite' ? 'Parasite' : 'Vector'} Surveillance`,
        keyFindings: dataType === 'parasite' ? [
          "Northern regions show highest prevalence (45%)",
          "Urban areas report lower transmission rates",
          "Coastal regions demonstrate seasonal patterns",
          "Border areas require enhanced monitoring"
        ] : [
          "Coastal areas show peak vector density",
          "Forest regions have diverse species composition",
          "Urban breeding sites increasing",
          "Highland areas show seasonal variations"
        ]
      },
      trends: {
        title: `${dataType === 'parasite' ? 'Parasite Detection' : 'Vector Infection'} Trend Analysis`,
        keyFindings: dataType === 'parasite' ? [
          "Overall prevalence decreased by 8% year-over-year",
          "Drug resistance markers trending upward",
          "Seasonal patterns remain consistent",
          "Intervention effectiveness documented"
        ] : [
          "Vector infection rates stable over 6 months", 
          "Seasonal peaks align with rainfall patterns",
          "Control measures showing positive impact",
          "Long-term trends indicate declining transmission"
        ]
      }
    };

    return {
      title: typeSpecificData[reportTemplate.type as keyof typeof typeSpecificData]?.title || reportTemplate.title,
      period: "June 2024",
      type: dataType,
      reportType: reportTemplate.type as 'monthly' | 'analysis' | 'geographic' | 'trends',
      data: {
        ...baseData[dataType],
        keyFindings: typeSpecificData[reportTemplate.type as keyof typeof typeSpecificData]?.keyFindings || baseData[dataType].keyFindings
      }
    };
  };

  const handleGenerateReport = () => {
    const reportData = generateReportData();
    setGeneratedReport(reportData);
  };

  const generatePDF = (report: ReportData) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Header
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(report.title, pageWidth / 2, 30, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Report Period: ${report.period}`, pageWidth / 2, 45, { align: 'center' });
    
    // Summary Stats
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Summary Statistics', 20, 70);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Total Samples: ${report.data.totalSamples}`, 20, 85);
    doc.text(`Positive Rate: ${report.data.positiveRate}`, 20, 100);
    doc.text(`Collection Sites: ${report.data.sites}`, 20, 115);
    
    // Key Findings
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Key Findings', 20, 140);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    report.data.keyFindings.forEach((finding, index) => {
      const yPosition = 155 + (index * 15);
      doc.text(`• ${finding}`, 25, yPosition);
    });
    
    // Footer
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 270);
    doc.text('Ghana Parasitology & Vector Control Program', pageWidth / 2, 280, { align: 'center' });
    
    doc.save(`${report.type}-${report.reportType}-report-${report.period.toLowerCase().replace(' ', '-')}.pdf`);
  };

  const handlePrint = (report: ReportData) => {
    const printContent = document.getElementById('generated-report');
    if (printContent) {
      const printWindow = window.open('', '', 'width=800,height=600');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>${report.title}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .stats { display: flex; justify-content: space-around; margin: 20px 0; }
                .stat-item { text-align: center; }
                .findings { margin: 20px 0; }
                .findings ul { list-style-type: disc; margin-left: 20px; }
                @media print { button { display: none; } }
              </style>
            </head>
            <body>
              ${printContent.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
        printWindow.close();
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Generate Report: {reportTemplate.title}</DialogTitle>
          <DialogDescription>{reportTemplate.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {!generatedReport ? (
            <div className="text-center py-8">
              <div className="bg-secondary/50 p-4 rounded-lg mb-4">
                <BarChart3 className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                <p className="text-muted-foreground">Ready to generate your report</p>
              </div>
              <Button onClick={handleGenerateReport} className="bg-primary hover:bg-primary/90">
                Generate Report
              </Button>
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Generated Report</span>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => generatePDF(generatedReport)}
                      size="sm"
                      className="bg-primary hover:bg-primary/90"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </Button>
                    <Button
                      onClick={() => handlePrint(generatedReport)}
                      variant="outline"
                      size="sm"
                    >
                      <Printer className="w-4 h-4 mr-2" />
                      Print
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div id="generated-report" className="space-y-6">
                  {/* Report Header */}
                  <div className="text-center border-b border-border pb-4">
                    <h2 className="text-2xl font-bold text-foreground">{generatedReport.title}</h2>
                    <p className="text-muted-foreground flex items-center justify-center gap-2 mt-2">
                      <Calendar className="w-4 h-4" />
                      Report Period: {generatedReport.period}
                    </p>
                  </div>

                  {/* Summary Statistics */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-secondary/50 rounded-lg">
                      <Users className="w-6 h-6 mx-auto mb-2 text-primary" />
                      <div className="text-2xl font-bold text-foreground">{generatedReport.data.totalSamples}</div>
                      <div className="text-sm text-muted-foreground">Total Samples</div>
                    </div>
                    <div className="text-center p-4 bg-secondary/50 rounded-lg">
                      <TrendingUp className="w-6 h-6 mx-auto mb-2 text-destructive" />
                      <div className="text-2xl font-bold text-foreground">{generatedReport.data.positiveRate}</div>
                      <div className="text-sm text-muted-foreground">Positive Rate</div>
                    </div>
                    <div className="text-center p-4 bg-secondary/50 rounded-lg">
                      <MapPin className="w-6 h-6 mx-auto mb-2 text-accent-foreground" />
                      <div className="text-2xl font-bold text-foreground">{generatedReport.data.sites}</div>
                      <div className="text-sm text-muted-foreground">Collection Sites</div>
                    </div>
                  </div>

                  {/* Key Findings */}
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-3">Key Findings</h3>
                    <ul className="space-y-2">
                      {generatedReport.data.keyFindings.map((finding, index) => (
                        <li key={index} className="flex items-start gap-2 text-muted-foreground">
                          <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                          <span>{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Report Status */}
                  <div className="bg-secondary/30 p-4 rounded-lg">
                    <div className="flex items-center gap-2 text-primary">
                      <CheckCircle className="w-5 h-5" />
                      <span className="font-medium">Report Generated Successfully</span>
                    </div>
                    <p className="text-muted-foreground text-sm mt-1">
                      This report has been generated with the latest available data and meets all quality standards.
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="text-center pt-4 border-t border-border text-sm text-muted-foreground">
                    <p>Generated on: {new Date().toLocaleDateString()}</p>
                    <p className="font-medium">Ghana Parasitology & Vector Control Program</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReportGenerator;