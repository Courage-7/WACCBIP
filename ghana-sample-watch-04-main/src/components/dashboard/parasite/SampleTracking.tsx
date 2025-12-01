
import { useState, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Filter, Download, Eye, ArrowUpDown, ArrowUp, ArrowDown, X, Upload } from "lucide-react";
import AddSampleForm from "./AddSampleForm";
import { toast } from "sonner";
import * as XLSX from 'xlsx';

const SampleTracking = () => {
  const sampleData = [
    {
      recordId: "PAR001",
      sampleInternalId: "INT001",
      sampleExternalId: "EXT001",
      dateOfCollection: "2024-10-01",
      location: "Accra",
      country: "Ghana",
      study: "NMCP-2024",
      species: "P. falciparum",
      coil: "Positive",
      barcode: "BC001234",
      kelch: "K13_WT",
      patAge: 25,
      gender: "Female",
      percentParasitemia: 2.5
    },
    {
      recordId: "PAR002",
      sampleInternalId: "INT002",
      sampleExternalId: "EXT002",
      dateOfCollection: "2024-10-02",
      location: "Kumasi",
      country: "Ghana",
      study: "NMCP-2024",
      species: "P. vivax",
      coil: "Negative",
      barcode: "BC001235",
      kelch: "K13_MUT",
      patAge: 32,
      gender: "Male",
      percentParasitemia: 1.8
    },
    {
      recordId: "PAR003",
      sampleInternalId: "INT003",
      sampleExternalId: "EXT003",
      dateOfCollection: "2024-10-03",
      location: "Tamale",
      country: "Ghana",
      study: "NMCP-2024",
      species: "P. falciparum",
      coil: "Positive",
      barcode: "BC001236",
      kelch: "K13_WT",
      patAge: 18,
      gender: "Female",
      percentParasitemia: 4.2
    },
    {
      recordId: "PAR004",
      sampleInternalId: "INT004",
      sampleExternalId: "EXT004",
      dateOfCollection: "2024-10-04",
      location: "Cape Coast",
      country: "Ghana",
      study: "NMCP-2024",
      species: "P. ovale",
      coil: "Positive",
      barcode: "BC001237",
      kelch: "K13_WT",
      patAge: 45,
      gender: "Male",
      percentParasitemia: 0.9
    }
  ];

  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<keyof typeof sampleData[0] | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [filters, setFilters] = useState({
    location: "all",
    species: "all",
    coil: "all",
    kelch: "all",
    gender: "all",
    ageRange: "all"
  });
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [samples, setSamples] = useState(sampleData);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSampleAdded = (newSample: any) => {
    setSamples(prev => [...prev, newSample]);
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

        const newSamples = jsonData.map((row: any, index: number) => ({
          recordId: row.recordId || row.RecordId || row['Record ID'] || `PAR${String(samples.length + index + 1).padStart(3, '0')}`,
          sampleInternalId: row.sampleInternalId || row.SampleInternalId || row['Sample Internal ID'] || `INT${String(samples.length + index + 1).padStart(3, '0')}`,
          sampleExternalId: row.sampleExternalId || row.SampleExternalId || row['Sample External ID'] || `EXT${String(samples.length + index + 1).padStart(3, '0')}`,
          dateOfCollection: row.dateOfCollection || row.DateOfCollection || row['Date of Collection'] || new Date().toISOString().split('T')[0],
          location: row.location || row.Location || 'Unknown',
          country: row.country || row.Country || 'Ghana',
          study: row.study || row.Study || 'NMCP-2024',
          species: row.species || row.Species || 'P. falciparum',
          coil: row.coil || row.Coil || row.COIL || 'Positive',
          barcode: row.barcode || row.Barcode || `BC${String(samples.length + index + 1).padStart(6, '0')}`,
          kelch: row.kelch || row.Kelch || row.K13 || 'K13_WT',
          patAge: Number(row.patAge || row.PatAge || row['Patient Age'] || row.Age || 0),
          gender: row.gender || row.Gender || row.Sex || 'Unknown',
          percentParasitemia: Number(row.percentParasitemia || row.PercentParasitemia || row['Percent Parasitemia'] || row.Parasitemia || 0)
        }));

        setSamples(prev => [...prev, ...newSamples]);
        toast.success(`Successfully imported ${newSamples.length} samples`);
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
      ["Record ID", "Internal ID", "External ID", "Collection Date", "Location", "Country", "Study", "Species", "COIL", "Barcode", "Kelch", "Patient Age", "Gender", "Parasitemia %"],
      ...samples.map(sample => [
        sample.recordId,
        sample.sampleInternalId,
        sample.sampleExternalId,
        sample.dateOfCollection,
        sample.location,
        sample.country,
        sample.study,
        sample.species,
        sample.coil,
        sample.barcode,
        sample.kelch,
        sample.patAge,
        sample.gender,
        sample.percentParasitemia
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'parasite_samples.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Data exported successfully!");
  };

  const getCoilBadge = (coil: string) => {
    const coilConfig = {
      "Positive": "bg-red-100 text-red-800",
      "Negative": "bg-green-100 text-green-800",
    };
    return coilConfig[coil as keyof typeof coilConfig] || "bg-gray-100 text-gray-800";
  };

  const getKelchBadge = (kelch: string) => {
    const kelchConfig = {
      "K13_WT": "bg-blue-100 text-blue-800",
      "K13_MUT": "bg-orange-100 text-orange-800",
    };
    return kelchConfig[kelch as keyof typeof kelchConfig] || "bg-gray-100 text-gray-800";
  };

  const getGenderBadge = (gender: string) => {
    const genderConfig = {
      "Female": "bg-pink-100 text-pink-800",
      "Male": "bg-blue-100 text-blue-800",
    };
    return genderConfig[gender as keyof typeof genderConfig] || "bg-gray-100 text-gray-800";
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
      location: "all",
      species: "all",
      coil: "all",
      kelch: "all",
      gender: "all",
      ageRange: "all"
    });
    setSearchTerm("");
  };

  const filteredAndSortedSamples = useMemo(() => {
    let filtered = samples.filter(sample => {
      const matchesSearch = 
        sample.recordId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sample.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sample.species.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilters = 
        (!filters.location || filters.location === "all" || sample.location === filters.location) &&
        (!filters.species || filters.species === "all" || sample.species === filters.species) &&
        (!filters.coil || filters.coil === "all" || sample.coil === filters.coil) &&
        (!filters.kelch || filters.kelch === "all" || sample.kelch === filters.kelch) &&
        (!filters.gender || filters.gender === "all" || sample.gender === filters.gender) &&
        (!filters.ageRange || filters.ageRange === "all" || (
          filters.ageRange === "0-18" ? sample.patAge <= 18 :
          filters.ageRange === "19-35" ? sample.patAge >= 19 && sample.patAge <= 35 :
          filters.ageRange === "36-50" ? sample.patAge >= 36 && sample.patAge <= 50 :
          filters.ageRange === "50+" ? sample.patAge > 50 : true
        ));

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
        
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
        }
        
        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [samples, searchTerm, filters, sortField, sortDirection]);

  const uniqueValues = {
    location: [...new Set(samples.map(s => s.location))],
    species: [...new Set(samples.map(s => s.species))],
    coil: [...new Set(samples.map(s => s.coil))],
    kelch: [...new Set(samples.map(s => s.kelch))],
    gender: [...new Set(samples.map(s => s.gender))]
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
                placeholder="Search samples..."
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
              New Sample
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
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

          <Select value={filters.coil} onValueChange={(value) => setFilters({...filters, coil: value})}>
            <SelectTrigger>
              <SelectValue placeholder="COIL" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All COIL</SelectItem>
              {uniqueValues.coil.map(coil => (
                <SelectItem key={coil} value={coil}>{coil}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.kelch} onValueChange={(value) => setFilters({...filters, kelch: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Kelch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Kelch</SelectItem>
              {uniqueValues.kelch.map(kelch => (
                <SelectItem key={kelch} value={kelch}>{kelch}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.gender} onValueChange={(value) => setFilters({...filters, gender: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Genders</SelectItem>
              {uniqueValues.gender.map(gender => (
                <SelectItem key={gender} value={gender}>{gender}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.ageRange} onValueChange={(value) => setFilters({...filters, ageRange: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Age Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Ages</SelectItem>
              <SelectItem value="0-18">0-18 years</SelectItem>
              <SelectItem value="19-35">19-35 years</SelectItem>
              <SelectItem value="36-50">36-50 years</SelectItem>
              <SelectItem value="50+">50+ years</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Sample Table */}
      <Card>
        <CardHeader>
          <CardTitle>Parasite Sample Tracking</CardTitle>
          <CardDescription>
            Monitor parasite samples and genetic markers ({filteredAndSortedSamples.length} of {samples.length} samples)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('recordId')} className="h-auto p-0 font-medium">
                      Record ID {getSortIcon('recordId')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('sampleInternalId')} className="h-auto p-0 font-medium">
                      Internal ID {getSortIcon('sampleInternalId')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('dateOfCollection')} className="h-auto p-0 font-medium">
                      Collection Date {getSortIcon('dateOfCollection')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('location')} className="h-auto p-0 font-medium">
                      Location {getSortIcon('location')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('species')} className="h-auto p-0 font-medium">
                      Species {getSortIcon('species')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('coil')} className="h-auto p-0 font-medium">
                      COIL {getSortIcon('coil')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('kelch')} className="h-auto p-0 font-medium">
                      Kelch {getSortIcon('kelch')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('patAge')} className="h-auto p-0 font-medium">
                      Patient Age {getSortIcon('patAge')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('gender')} className="h-auto p-0 font-medium">
                      Gender {getSortIcon('gender')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('percentParasitemia')} className="h-auto p-0 font-medium">
                      Parasitemia % {getSortIcon('percentParasitemia')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('barcode')} className="h-auto p-0 font-medium">
                      Barcode {getSortIcon('barcode')}
                    </Button>
                  </TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedSamples.map((sample) => (
                  <TableRow key={sample.recordId}>
                    <TableCell className="font-medium">{sample.recordId}</TableCell>
                    <TableCell>{sample.sampleInternalId}</TableCell>
                    <TableCell>{sample.dateOfCollection}</TableCell>
                    <TableCell>{sample.location}</TableCell>
                    <TableCell className="italic">{sample.species}</TableCell>
                    <TableCell>
                      <Badge className={getCoilBadge(sample.coil)}>
                        {sample.coil}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getKelchBadge(sample.kelch)}>
                        {sample.kelch}
                      </Badge>
                    </TableCell>
                    <TableCell>{sample.patAge}</TableCell>
                    <TableCell>
                      <Badge className={getGenderBadge(sample.gender)}>
                        {sample.gender}
                      </Badge>
                    </TableCell>
                    <TableCell>{sample.percentParasitemia}%</TableCell>
                    <TableCell className="font-mono text-xs">{sample.barcode}</TableCell>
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
      
      <AddSampleForm 
        isOpen={isAddFormOpen}
        onClose={() => setIsAddFormOpen(false)}
        onSampleAdded={handleSampleAdded}
      />
    </div>
  );
};

export default SampleTracking;
