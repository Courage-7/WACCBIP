import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Printer, Calendar, MapPin, TrendingUp, Users } from "lucide-react";
import jsPDF from 'jspdf';

interface SampleReportCardProps {
  type: 'parasite' | 'vector';
}

const SampleReportCard = ({ type }: SampleReportCardProps) => {
  const reportData = {
    parasite: {
      title: "Parasite Analysis Report",
      period: "June 2024",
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
      title: "Vector Analysis Report", 
      period: "June 2024",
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

  const data = reportData[type];

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Header
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(data.title, pageWidth / 2, 30, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Report Period: ${data.period}`, pageWidth / 2, 45, { align: 'center' });
    
    // Summary Stats
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Summary Statistics', 20, 70);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Total Samples: ${data.totalSamples}`, 20, 85);
    doc.text(`Positive Rate: ${data.positiveRate}`, 20, 100);
    doc.text(`Collection Sites: ${data.sites}`, 20, 115);
    
    // Key Findings
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Key Findings', 20, 140);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    data.keyFindings.forEach((finding, index) => {
      const yPosition = 155 + (index * 15);
      doc.text(`• ${finding}`, 25, yPosition);
    });
    
    // Footer
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 270);
    doc.text('Ghana Parasitology & Vector Control Program', pageWidth / 2, 280, { align: 'center' });
    
    doc.save(`${type}-report-${data.period.toLowerCase().replace(' ', '-')}.pdf`);
  };

  const handlePrint = () => {
    const printContent = document.getElementById(`report-card-${type}`);
    if (printContent) {
      const printWindow = window.open('', '', 'width=800,height=600');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>${data.title}</title>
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
    <Card className="bg-gradient-to-br from-background to-secondary/20">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Sample Report Preview</span>
          <div className="flex gap-2">
            <Button
              onClick={generatePDF}
              size="sm"
              className="bg-primary hover:bg-primary/90"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
            <Button
              onClick={handlePrint}
              variant="outline"
              size="sm"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
          </div>
        </CardTitle>
        <CardDescription>
          Preview of a generated {type} analysis report
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div id={`report-card-${type}`} className="space-y-6">
          {/* Report Header */}
          <div className="text-center border-b border-border pb-4">
            <h2 className="text-2xl font-bold text-foreground">{data.title}</h2>
            <p className="text-muted-foreground flex items-center justify-center gap-2 mt-2">
              <Calendar className="w-4 h-4" />
              Report Period: {data.period}
            </p>
          </div>

          {/* Summary Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-secondary/50 rounded-lg">
              <Users className="w-6 h-6 mx-auto mb-2 text-primary" />
              <div className="text-2xl font-bold text-foreground">{data.totalSamples}</div>
              <div className="text-sm text-muted-foreground">Total Samples</div>
            </div>
            <div className="text-center p-4 bg-secondary/50 rounded-lg">
              <TrendingUp className="w-6 h-6 mx-auto mb-2 text-destructive" />
              <div className="text-2xl font-bold text-foreground">{data.positiveRate}</div>
              <div className="text-sm text-muted-foreground">Positive Rate</div>
            </div>
            <div className="text-center p-4 bg-secondary/50 rounded-lg">
              <MapPin className="w-6 h-6 mx-auto mb-2 text-accent" />
              <div className="text-2xl font-bold text-foreground">{data.sites}</div>
              <div className="text-sm text-muted-foreground">Collection Sites</div>
            </div>
          </div>

          {/* Key Findings */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-3">Key Findings</h3>
            <ul className="space-y-2">
              {data.keyFindings.map((finding, index) => (
                <li key={index} className="flex items-start gap-2 text-muted-foreground">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <span>{finding}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer */}
          <div className="text-center pt-4 border-t border-border text-sm text-muted-foreground">
            <p>Generated on: {new Date().toLocaleDateString()}</p>
            <p className="font-medium">Ghana Parasitology & Vector Control Program</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SampleReportCard;