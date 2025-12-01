import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Download, Box, Thermometer, Warehouse, TestTube, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from 'xlsx';
import Plot from 'react-plotly.js';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Sample data for vectors
const sampleStorageData = [
  {
    sampleId: "MOS001",
    sampleType: "Mosquito",
    refrigeratorId: "REF-A",
    rackId: "RACK-01",
    row: "A",
    column: "1",
    storageTemp: "-80°C",
    dateStored: "2024-01-15",
    status: "In Storage",
    comments: "Anopheles gambiae specimen"
  },
  {
    sampleId: "MOS002",
    sampleType: "Mosquito",
    refrigeratorId: "REF-A",
    rackId: "RACK-01",
    row: "A",
    column: "2",
    storageTemp: "-80°C",
    dateStored: "2024-01-15",
    status: "In Storage",
    comments: "Anopheles gambiae specimen"
  },
  {
    sampleId: "MOS003",
    sampleType: "DNA Extract",
    refrigeratorId: "REF-A",
    rackId: "RACK-01",
    row: "B",
    column: "1",
    storageTemp: "-80°C",
    dateStored: "2024-01-16",
    status: "Checked Out",
    comments: "Under sequencing"
  },
  {
    sampleId: "MOS004",
    sampleType: "Mosquito",
    refrigeratorId: "REF-B",
    rackId: "RACK-02",
    row: "C",
    column: "5",
    storageTemp: "-20°C",
    dateStored: "2024-01-17",
    status: "In Storage",
    comments: "Anopheles funestus specimen"
  },
];

const StorageOverview = () => {
  const [samples, setSamples] = useState(sampleStorageData);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    refrigeratorId: "all",
    rackId: "all",
    sampleType: "all",
    status: "all"
  });
  const [selectedSample, setSelectedSample] = useState<typeof sampleStorageData[0] | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Get unique filter values
  const uniqueValues = {
    refrigeratorIds: [...new Set(samples.map(s => s.refrigeratorId))],
    rackIds: [...new Set(samples.map(s => s.rackId))],
    sampleTypes: [...new Set(samples.map(s => s.sampleType))],
    statuses: [...new Set(samples.map(s => s.status))]
  };

  // Calculate summary statistics
  const stats = {
    totalSamples: samples.filter(s => s.status === "In Storage").length,
    refrigerators: new Set(samples.map(s => s.refrigeratorId)).size,
    racks: new Set(samples.map(s => s.rackId)).size,
    checkedOut: samples.filter(s => s.status === "Checked Out").length
  };

  // Filter samples
  const filteredSamples = useMemo(() => {
    return samples.filter(sample => {
      const matchesSearch = 
        sample.sampleId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sample.sampleType.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilters = 
        (filters.refrigeratorId === "all" || sample.refrigeratorId === filters.refrigeratorId) &&
        (filters.rackId === "all" || sample.rackId === filters.rackId) &&
        (filters.sampleType === "all" || sample.sampleType === filters.sampleType) &&
        (filters.status === "all" || sample.status === filters.status);

      return matchesSearch && matchesFilters;
    });
  }, [samples, searchTerm, filters]);

  // Generate 96-well plate data for Plotly
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const columns = Array.from({ length: 12 }, (_, i) => i + 1);

  const getWellStatus = (row: string, col: string) => {
    const sample = filteredSamples.find(
      s => s.row === row && s.column === col && 
      (filters.refrigeratorId === "all" || s.refrigeratorId === filters.refrigeratorId) &&
      (filters.rackId === "all" || s.rackId === filters.rackId)
    );
    
    if (!sample) return { status: "empty", sample: null };
    if (sample.status === "In Storage") return { status: "occupied", sample };
    if (sample.status === "Checked Out") return { status: "checked-out", sample };
    return { status: "missing", sample };
  };

  // Prepare data for Plotly scatter plot
  const plateData = useMemo(() => {
    const x: number[] = [];
    const y: string[] = [];
    const colors: number[] = [];
    const text: string[] = [];
    const customdata: any[] = [];

    rows.forEach(row => {
      columns.forEach(col => {
        const wellStatus = getWellStatus(row, col.toString());
        x.push(col);
        y.push(row);
        
        if (wellStatus.sample) {
          // Calculate days in storage for color mapping
          const daysInStorage = Math.floor(
            (new Date().getTime() - new Date(wellStatus.sample.dateStored).getTime()) / (1000 * 60 * 60 * 24)
          );
          colors.push(daysInStorage);
          text.push(
            `${wellStatus.sample.sampleId}<br>` +
            `Type: ${wellStatus.sample.sampleType}<br>` +
            `Status: ${wellStatus.sample.status}<br>` +
            `Days in storage: ${daysInStorage}<br>` +
            `Temp: ${wellStatus.sample.storageTemp}`
          );
          customdata.push(wellStatus.sample);
        } else {
          colors.push(-1); // Empty wells
          text.push(`${row}${col}<br>Empty`);
          customdata.push(null);
        }
      });
    });

    return { x, y, colors, text, customdata };
  }, [filteredSamples, filters]);

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      "In Storage": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      "Checked Out": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
      "Missing": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    };
    return statusConfig[status as keyof typeof statusConfig] || "bg-muted text-muted-foreground";
  };

  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(filteredSamples);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Storage Data");
    XLSX.writeFile(wb, "vector_storage.xlsx");
    toast.success("Data exported successfully!");
  };

  const handlePlotClick = (event: any) => {
    if (event.points && event.points[0]) {
      const sample = event.points[0].customdata;
      if (sample) {
        setSelectedSample(sample);
        setIsDialogOpen(true);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">Sample Tracking & Storage Overview</h2>
        <p className="text-muted-foreground">Easily locate and manage samples across refrigerators, racks, and well positions.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Samples in Storage</CardTitle>
            <TestTube className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSamples}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Refrigerators in Use</CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.refrigerators}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Racks/Boxes Tracked</CardTitle>
            <Warehouse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.racks}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Samples Checked Out</CardTitle>
            <Box className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.checkedOut}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search by Sample ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={filters.refrigeratorId} onValueChange={(value) => setFilters({...filters, refrigeratorId: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Refrigerator ID" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Refrigerators</SelectItem>
                {uniqueValues.refrigeratorIds.map(id => (
                  <SelectItem key={id} value={id}>{id}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.rackId} onValueChange={(value) => setFilters({...filters, rackId: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Rack/Box ID" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Racks</SelectItem>
                {uniqueValues.rackIds.map(id => (
                  <SelectItem key={id} value={id}>{id}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.sampleType} onValueChange={(value) => setFilters({...filters, sampleType: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Sample Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {uniqueValues.sampleTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.status} onValueChange={(value) => setFilters({...filters, status: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {uniqueValues.statuses.map(status => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add New Sample
        </Button>
        <Button variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Update Location
        </Button>
        <Button variant="outline" onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Sample Storage Table */}
        <Card>
          <CardHeader>
            <CardTitle>Sample Storage Table</CardTitle>
            <CardDescription>
              {filteredSamples.length} of {samples.length} samples
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sample ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Refrigerator</TableHead>
                    <TableHead>Rack/Box</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Temp</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSamples.map((sample) => (
                    <TableRow key={sample.sampleId}>
                      <TableCell className="font-medium">{sample.sampleId}</TableCell>
                      <TableCell>{sample.sampleType}</TableCell>
                      <TableCell>{sample.refrigeratorId}</TableCell>
                      <TableCell>{sample.rackId}</TableCell>
                      <TableCell className="font-mono">{sample.row}{sample.column}</TableCell>
                      <TableCell>{sample.storageTemp}</TableCell>
                      <TableCell>{sample.dateStored}</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(sample.status)}>
                          {sample.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* 96-Well Plate Visualization */}
        <Card>
          <CardHeader>
            <CardTitle>Rack/Box Visualization</CardTitle>
            <CardDescription>
              {filters.rackId === "all" ? "Select a rack to view" : `Viewing ${filters.rackId}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Plotly Well Plate Visualization */}
              <div className="border rounded-lg p-4 bg-card">
                <Plot
                  data={[
                    {
                      x: plateData.x,
                      y: plateData.y,
                      mode: 'markers',
                      type: 'scatter',
                      marker: {
                        size: 20,
                        color: plateData.colors,
                        colorscale: [
                          [0, '#e5e7eb'], // Empty - gray
                          [0.0001, '#fef08a'], // Yellow - recent
                          [0.5, '#fb923c'], // Orange - medium
                          [0.75, '#ec4899'], // Pink - older
                          [1, '#7c3aed'], // Purple - oldest
                        ],
                        showscale: true,
                        colorbar: {
                          title: 'Days in<br>Storage',
                          thickness: 15,
                          len: 0.7,
                        },
                        line: {
                          color: 'rgba(0,0,0,0.2)',
                          width: 1,
                        },
                      },
                      text: plateData.text,
                      customdata: plateData.customdata,
                      hovertemplate: '%{text}<extra></extra>',
                    },
                  ]}
                  layout={{
                    xaxis: {
                      title: 'Column',
                      tickmode: 'linear',
                      tick0: 1,
                      dtick: 1,
                      showgrid: true,
                      gridcolor: 'rgba(0,0,0,0.1)',
                    },
                    yaxis: {
                      title: 'Well Letter',
                      categoryorder: 'array',
                      categoryarray: rows,
                      showgrid: true,
                      gridcolor: 'rgba(0,0,0,0.1)',
                    },
                    plot_bgcolor: 'rgba(0,0,0,0)',
                    paper_bgcolor: 'rgba(0,0,0,0)',
                    font: {
                      family: 'inherit',
                      color: 'currentColor',
                    },
                    margin: { l: 60, r: 100, t: 40, b: 60 },
                    hovermode: 'closest',
                  }}
                  config={{
                    displayModeBar: true,
                    displaylogo: false,
                    modeBarButtonsToRemove: ['lasso2d', 'select2d'],
                  }}
                  onClick={handlePlotClick}
                  style={{ width: '100%', height: '500px' }}
                />
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#e5e7eb]"></div>
                  <span>Empty</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#fef08a]"></div>
                  <span>Recent (0-7 days)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#fb923c]"></div>
                  <span>Medium (8-14 days)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#ec4899]"></div>
                  <span>Older (15-21 days)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#7c3aed]"></div>
                  <span>Oldest (22+ days)</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sample Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sample Details</DialogTitle>
            <DialogDescription>
              Full information for selected sample
            </DialogDescription>
          </DialogHeader>
          {selectedSample && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Sample ID</p>
                  <p className="text-lg font-semibold">{selectedSample.sampleId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Sample Type</p>
                  <p className="text-lg">{selectedSample.sampleType}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Refrigerator</p>
                  <p className="text-lg">{selectedSample.refrigeratorId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Rack/Box</p>
                  <p className="text-lg">{selectedSample.rackId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Position</p>
                  <p className="text-lg font-mono">{selectedSample.row}{selectedSample.column}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Storage Temp</p>
                  <p className="text-lg">{selectedSample.storageTemp}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Date Stored</p>
                  <p className="text-lg">{selectedSample.dateStored}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  <Badge className={getStatusBadge(selectedSample.status)}>
                    {selectedSample.status}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Comments</p>
                <p className="text-sm mt-1">{selectedSample.comments}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StorageOverview;
