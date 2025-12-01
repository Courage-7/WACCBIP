
import { useState, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Filter, Download, Eye, ArrowUpDown, ArrowUp, ArrowDown, X, Upload } from "lucide-react";
import AddSpecimenForm from "./AddSpecimenForm";
import { toast } from "sonner";
import * as XLSX from 'xlsx';

const SampleTracking = () => {
  const sampleData = [
    {
      specimenId: "MOS001",
      species: "Anopheles gambiae s.l",
      collectionDate: "03-04/10/2024",
      collectionTime: "6am-9am",
      location: "Dambai",
      context: "Indoor",
      method: "Prokopack Aspiration",
      sex: "Female",
      type: "Wild adult caught",
      storage: "Ethanol",
      plateId: "M0ZZ00002378A",
      well: "A1",
      status: "Unfed"
    },
    {
      specimenId: "MOS002",
      species: "Anopheles gambiae s.l",
      collectionDate: "03-04/10/2024",
      collectionTime: "6am-9am",
      location: "Dambai",
      context: "Indoor",
      method: "Prokopack Aspiration",
      sex: "Female",
      type: "Wild adult caught",
      storage: "Ethanol",
      plateId: "M0ZZ00002378A",
      well: "B1",
      status: "Gravid"
    },
    {
      specimenId: "MOS003",
      species: "Anopheles funestus",
      collectionDate: "05/10/2024",
      collectionTime: "9pm-12am",
      location: "Accra",
      context: "Outdoor",
      method: "Light Trap",
      sex: "Male",
      type: "Wild adult caught",
      storage: "Dried",
      plateId: "M0ZZ00002379B",
      well: "C1",
      status: "Fed"
    },
    {
      specimenId: "MOS004",
      species: "Anopheles arabiensis",
      collectionDate: "06/10/2024",
      collectionTime: "6am-9am",
      location: "Kumasi",
      context: "Indoor",
      method: "Prokopack Aspiration",
      sex: "Female",
      type: "Wild adult caught",
      storage: "Ethanol",
      plateId: "M0ZZ00002380C",
      well: "D1",
      status: "Unfed"
    }
  ];

  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<keyof typeof sampleData[0] | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [filters, setFilters] = useState({
    species: "all",
    location: "all",
    context: "all",
    method: "all",
    sex: "all",
    storage: "all",
    status: "all"
  });
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [specimens, setSpecimens] = useState(sampleData);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSpecimenAdded = (newSpecimen: any) => {
    setSpecimens(prev => [...prev, newSpecimen]);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        const newSpecimens = jsonData.map((row: any, index: number) => ({
          specimenId: row.specimenId || row.SpecimenId || row['Specimen ID'] || `MOS${String(specimens.length + index + 1).padStart(3, '0')}`,
          species: row.species || row.Species || 'Anopheles gambiae s.l',
          collectionDate: row.collectionDate || row.CollectionDate || row['Collection Date'] || new Date().toISOString().split('T')[0],
          collectionTime: row.collectionTime || row.CollectionTime || row['Collection Time'] || '6am-9am',
          location: row.location || row.Location || 'Unknown',
          context: row.context || row.Context || 'Indoor',
          method: row.method || row.Method || 'Prokopack Aspiration',
          sex: row.sex || row.Sex || row.Gender || 'Female',
          type: row.type || row.Type || 'Wild adult caught',
          storage: row.storage || row.Storage || 'Ethanol',
          plateId: row.plateId || row.PlateId || row['Plate ID'] || `M0ZZ${String(specimens.length + index + 1).padStart(8, '0')}A`,
          well: row.well || row.Well || 'A1',
          status: row.status || row.Status || 'Unfed'
        }));

        setSpecimens(prev => [...prev, ...newSpecimens]);
        toast.success(`Successfully imported ${newSpecimens.length} specimens`);
      } catch (error) {
        console.error('Error parsing Excel file:', error);
        toast.error('Failed to parse Excel file. Please check the format.');
      }
    };
    reader.readAsBinaryString(file);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExport = () => {
    const csvContent = [
      ["Specimen ID", "Species", "Collection Date", "Collection Time", "Location", "Context", "Method", "Sex", "Type", "Storage", "Plate ID", "Well", "Status"],
      ...specimens.map(specimen => [
        specimen.specimenId,
        specimen.species,
        specimen.collectionDate,
        specimen.collectionTime,
        specimen.location,
        specimen.context,
        specimen.method,
        specimen.sex,
        specimen.type,
        specimen.storage,
        specimen.plateId,
        specimen.well,
        specimen.status
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vector_specimens.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Data exported successfully!");
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      "Unfed": "bg-blue-100 text-blue-800",
      "Fed": "bg-yellow-100 text-yellow-800",
      "Gravid": "bg-green-100 text-green-800",
    };
    return statusConfig[status as keyof typeof statusConfig] || "bg-gray-100 text-gray-800";
  };

  const getSexBadge = (sex: string) => {
    const sexConfig = {
      "Female": "bg-pink-100 text-pink-800",
      "Male": "bg-blue-100 text-blue-800",
    };
    return sexConfig[sex as keyof typeof sexConfig] || "bg-gray-100 text-gray-800";
  };

  const handleSort = (field: keyof typeof sampleData[0]) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field: keyof typeof sampleData[0]) => {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4" />;
    return sortDirection === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />;
  };

  const clearFilters = () => {
    setFilters({
      species: "all",
      location: "all",
      context: "all",
      method: "all",
      sex: "all",
      storage: "all",
      status: "all"
    });
    setSearchTerm("");
  };

  const filteredAndSortedSamples = useMemo(() => {
    let filtered = specimens.filter(sample => {
      const matchesSearch = 
        sample.specimenId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sample.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sample.species.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilters = 
        (!filters.species || filters.species === "all" || sample.species === filters.species) &&
        (!filters.location || filters.location === "all" || sample.location === filters.location) &&
        (!filters.context || filters.context === "all" || sample.context === filters.context) &&
        (!filters.method || filters.method === "all" || sample.method === filters.method) &&
        (!filters.sex || filters.sex === "all" || sample.sex === filters.sex) &&
        (!filters.storage || filters.storage === "all" || sample.storage === filters.storage) &&
        (!filters.status || filters.status === "all" || sample.status === filters.status);

      return matchesSearch && matchesFilters;
    });

    if (sortField) {
      filtered.sort((a, b) => {
        const aValue = a[sortField];
        const bValue = b[sortField];
        
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          const comparison = aValue.localeCompare(bValue);
          return sortDirection === 'asc' ? comparison : -comparison;
        }
        
        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [specimens, searchTerm, filters, sortField, sortDirection]);

  const uniqueValues = {
    species: [...new Set(specimens.map(s => s.species))],
    location: [...new Set(specimens.map(s => s.location))],
    context: [...new Set(specimens.map(s => s.context))],
    method: [...new Set(specimens.map(s => s.method))],
    sex: [...new Set(specimens.map(s => s.sex))],
    storage: [...new Set(specimens.map(s => s.storage))],
    status: [...new Set(specimens.map(s => s.status))]
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search specimens..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
            <Button variant="outline" onClick={clearFilters}>
              <X className="w-4 h-4 mr-2" />
              Clear Filters
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-4 h-4 mr-2" />
              Upload Excel
            </Button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".xlsx,.xls"
              style={{ display: 'none' }}
            />
            <Button onClick={() => setIsAddFormOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Specimen
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <Select value={filters.species} onValueChange={(value) => setFilters({...filters, species: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Species" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Species</SelectItem>
              {uniqueValues.species.map(species => (
                <SelectItem key={species} value={species}>{species}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.location} onValueChange={(value) => setFilters({...filters, location: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {uniqueValues.location.map(location => (
                <SelectItem key={location} value={location}>{location}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.context} onValueChange={(value) => setFilters({...filters, context: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Context" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Contexts</SelectItem>
              {uniqueValues.context.map(context => (
                <SelectItem key={context} value={context}>{context}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.method} onValueChange={(value) => setFilters({...filters, method: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Methods</SelectItem>
              {uniqueValues.method.map(method => (
                <SelectItem key={method} value={method}>{method}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.sex} onValueChange={(value) => setFilters({...filters, sex: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Sex" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sexes</SelectItem>
              {uniqueValues.sex.map(sex => (
                <SelectItem key={sex} value={sex}>{sex}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.storage} onValueChange={(value) => setFilters({...filters, storage: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Storage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Storage</SelectItem>
              {uniqueValues.storage.map(storage => (
                <SelectItem key={storage} value={storage}>{storage}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.status} onValueChange={(value) => setFilters({...filters, status: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {uniqueValues.status.map(status => (
                <SelectItem key={status} value={status}>{status}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Sample Table */}
      <Card>
        <CardHeader>
          <CardTitle>Vector Specimen Tracking</CardTitle>
          <CardDescription>
            Monitor vector specimens and their collection details ({filteredAndSortedSamples.length} of {specimens.length} specimens)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('specimenId')} className="h-auto p-0 font-medium">
                      Specimen ID {getSortIcon('specimenId')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('species')} className="h-auto p-0 font-medium">
                      Species {getSortIcon('species')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('collectionDate')} className="h-auto p-0 font-medium">
                      Collection Date {getSortIcon('collectionDate')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('location')} className="h-auto p-0 font-medium">
                      Location {getSortIcon('location')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('context')} className="h-auto p-0 font-medium">
                      Context {getSortIcon('context')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('method')} className="h-auto p-0 font-medium">
                      Method {getSortIcon('method')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('sex')} className="h-auto p-0 font-medium">
                      Sex {getSortIcon('sex')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('storage')} className="h-auto p-0 font-medium">
                      Storage {getSortIcon('storage')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('plateId')} className="h-auto p-0 font-medium">
                      Plate ID {getSortIcon('plateId')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('well')} className="h-auto p-0 font-medium">
                      Well {getSortIcon('well')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('status')} className="h-auto p-0 font-medium">
                      Status {getSortIcon('status')}
                    </Button>
                  </TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedSamples.map((sample) => (
                  <TableRow key={sample.specimenId}>
                    <TableCell className="font-medium">{sample.specimenId}</TableCell>
                    <TableCell className="italic">{sample.species}</TableCell>
                    <TableCell>{sample.collectionDate}</TableCell>
                    <TableCell>{sample.location}</TableCell>
                    <TableCell>{sample.context}</TableCell>
                    <TableCell>{sample.method}</TableCell>
                    <TableCell>
                      <Badge className={getSexBadge(sample.sex)}>
                        {sample.sex}
                      </Badge>
                    </TableCell>
                    <TableCell>{sample.storage}</TableCell>
                    <TableCell className="font-mono text-xs">{sample.plateId}</TableCell>
                    <TableCell>{sample.well}</TableCell>
                    <TableCell>
                      <Badge className={getStatusBadge(sample.status)}>
                        {sample.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      <AddSpecimenForm 
        isOpen={isAddFormOpen}
        onClose={() => setIsAddFormOpen(false)}
        onSpecimenAdded={handleSpecimenAdded}
      />
    </div>
  );
};

export default SampleTracking;
