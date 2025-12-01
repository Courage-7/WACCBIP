import React, { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

const SampleDataTable = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [regionFilter, setRegionFilter] = useState("all");
  const [coilFilter, setCoilFilter] = useState("all");
  const [mccoilFilter, setMccoilFilter] = useState("all");
  const [kelchFilter, setKelchFilter] = useState("all");
  const [pfcrtFilter, setPfcrtFilter] = useState("all");
  const [pfdhfrFilter, setPfdhfrFilter] = useState("all");
  const [pfdhpsFilter, setPfdhpsFilter] = useState("all");
  const [pfmdr1Filter, setPfmdr1Filter] = useState("all");
  const [sortField, setSortField] = useState("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const sampleData = [
    {
      sampleInternalId: "SPT118032",
      sampleExternalId: "AA0073572",
      dateOfCollection: "2021-10-13",
      location: "Tumu",
      region: "Upper West Region",
      country: "Ghana",
      study: "1266-PF-GH-AWANDARE-ICS",
      species: "Plasmodium falciparum",
      coil: 1,
      mccoil: 1,
      barcode: "GGTCAATGCGGGCCTGTGTCNGGAATGGCTTGCCANAACGCTTTTAAGAAAAGGCAXAGACAAGCGCCATCCGTAGGGTCCTAAACATTACCATTTCAGAC",
      kelch: "WT",
      p23bp: "WT",
      pfcrt: "CVMNK",
      pfdhfr: "IRNI",
      pfdhps: "AAKAA",
      pfexo: "E",
      pfmdr1: "NYD",
      pgb: "VDDNIT"
    },
    {
      sampleInternalId: "SPT118033",
      sampleExternalId: "AA0073573",
      dateOfCollection: "2021-10-14",
      location: "Cape Coast",
      region: "Central Region",
      country: "Ghana",
      study: "1266-PF-GH-AWANDARE-ICS",
      species: "Plasmodium falciparum",
      coil: 2,
      mccoil: 2,
      barcode: "AGTCAATGCGGGCCTGTGTCAGGAATGGCTTGCCATAACGCTTTTAAGAAAAGGCATAGACAAGCGCCATCCGTAGGGTCCTAAACATTACCATTTCAGAC",
      kelch: "C580Y",
      p23bp: "A557S",
      pfcrt: "CVIET",
      pfdhfr: "ICNI",
      pfdhps: "SGKAA",
      pfexo: "E415G",
      pfmdr1: "YFD",
      pgb: "VDDNIT"
    },
    {
      sampleInternalId: "SPT118034",
      sampleExternalId: "AA0073574",
      dateOfCollection: "2021-10-15",
      location: "Lekma",
      region: "Greater Accra Region",
      country: "Ghana",
      study: "1266-PF-GH-AWANDARE-ICS",
      species: "Plasmodium falciparum",
      coil: 1,
      mccoil: 1,
      barcode: "GGTCAATGCGGGCCTGTGTCAGGAATGGCTTGCCATAACGCTTTTAAGAAAAGGCATAGACAAGCGCCATCCGTAGGGTCCTAAACATTACCATTTCAGAC",
      kelch: "WT",
      p23bp: "WT",
      pfcrt: "CVMNK",
      pfdhfr: "NRNI",
      pfdhps: "AAKAA",
      pfexo: "E",
      pfmdr1: "NFD",
      pgb: "VDDNIT"
    },
    {
      sampleInternalId: "SPT118035",
      sampleExternalId: "AA0073575",
      dateOfCollection: "2021-10-16",
      location: "Ewim Polyclinic",
      region: "Western Region",
      country: "Ghana",
      study: "1266-PF-GH-AWANDARE-ICS",
      species: "Plasmodium falciparum",
      coil: 3,
      mccoil: 3,
      barcode: "GGTCAATGCGGGCCTGTGTCAGGAATGGCTTGCCATAACGCTTTTAAGAAAAGGCATAGACAAGCGCCATCCGTAGGGTCCTAAACATTACCATTTCAGAC",
      kelch: "R561H",
      p23bp: "WT",
      pfcrt: "CVIET",
      pfdhfr: "ICNI",
      pfdhps: "SGKAA",
      pfexo: "E",
      pfmdr1: "YFD",
      pgb: "VDDNIT"
    },
    {
      sampleInternalId: "SPT118036",
      sampleExternalId: "AA0073576",
      dateOfCollection: "2021-10-17",
      location: "Tumu",
      region: "Upper West Region",
      country: "Ghana",
      study: "1266-PF-GH-AWANDARE-ICS",
      species: "Plasmodium falciparum",
      coil: 1,
      mccoil: 1,
      barcode: "GGTCAATGCGGGCCTGTGTCAGGAATGGCTTGCCATAACGCTTTTAAGAAAAGGCATAGACAAGCGCCATCCGTAGGGTCCTAAACATTACCATTTCAGAC",
      kelch: "WT",
      p23bp: "A557S",
      pfcrt: "CVMNK",
      pfdhfr: "IRNI",
      pfdhps: "AAKAA",
      pfexo: "E",
      pfmdr1: "NYD",
      pgb: "VDDNIT"
    },
    {
      sampleInternalId: "SPT118037",
      sampleExternalId: "AA0073577",
      dateOfCollection: "2021-10-18",
      location: "Cape Coast",
      region: "Central Region",
      country: "Ghana",
      study: "1266-PF-GH-AWANDARE-ICS",
      species: "Plasmodium falciparum",
      coil: 2,
      mccoil: 2,
      barcode: "GGTCAATGCGGGCCTGTGTCAGGAATGGCTTGCCATAACGCTTTTAAGAAAAGGCATAGACAAGCGCCATCCGTAGGGTCCTAAACATTACCATTTCAGAC",
      kelch: "C580Y",
      p23bp: "WT",
      pfcrt: "CVIET",
      pfdhfr: "ICNI",
      pfdhps: "SGKAA",
      pfexo: "E415G",
      pfmdr1: "YFD",
      pgb: "ADDNIT"
    },
    {
      sampleInternalId: "SPT118038",
      sampleExternalId: "AA0073578",
      dateOfCollection: "2021-10-19",
      location: "Lekma",
      region: "Greater Accra Region",
      country: "Ghana",
      study: "1266-PF-GH-AWANDARE-ICS",
      species: "Plasmodium falciparum",
      coil: 1,
      mccoil: 1,
      barcode: "GGTCAATGCGGGCCTGTGTCAGGAATGGCTTGCCATAACGCTTTTAAGAAAAGGCATAGACAAGCGCCATCCGTAGGGTCCTAAACATTACCATTTCAGAC",
      kelch: "WT",
      p23bp: "WT",
      pfcrt: "CVMNK",
      pfdhfr: "NRSI",
      pfdhps: "AAKAA",
      pfexo: "E",
      pfmdr1: "NFD",
      pgb: "VDDNIT"
    }
  ];

  // Get unique values for filters
  const uniqueLocations = [...new Set(sampleData.map(sample => sample.location))];
  const uniqueRegions = [...new Set(sampleData.map(sample => sample.region))];
  const uniqueCoils = [...new Set(sampleData.map(sample => sample.coil.toString()))];
  const uniqueMccoils = [...new Set(sampleData.map(sample => sample.mccoil.toString()))];
  const uniqueKelch = [...new Set(sampleData.map(sample => sample.kelch))];
  const uniquePfcrt = [...new Set(sampleData.map(sample => sample.pfcrt))];
  const uniquePfdhfr = [...new Set(sampleData.map(sample => sample.pfdhfr))];
  const uniquePfdhps = [...new Set(sampleData.map(sample => sample.pfdhps))];
  const uniquePfmdr1 = [...new Set(sampleData.map(sample => sample.pfmdr1))];

  // Filtered and sorted data
  const filteredAndSortedData = useMemo(() => {
    let filtered = sampleData.filter(sample => {
      const matchesSearch = sample.sampleInternalId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           sample.sampleExternalId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesLocation = locationFilter === "all" || sample.location === locationFilter;
      const matchesRegion = regionFilter === "all" || sample.region === regionFilter;
      const matchesCoil = coilFilter === "all" || sample.coil.toString() === coilFilter;
      const matchesMccoil = mccoilFilter === "all" || sample.mccoil.toString() === mccoilFilter;
      const matchesKelch = kelchFilter === "all" || sample.kelch === kelchFilter;
      const matchesPfcrt = pfcrtFilter === "all" || sample.pfcrt === pfcrtFilter;
      const matchesPfdhfr = pfdhfrFilter === "all" || sample.pfdhfr === pfdhfrFilter;
      const matchesPfdhps = pfdhpsFilter === "all" || sample.pfdhps === pfdhpsFilter;
      const matchesPfmdr1 = pfmdr1Filter === "all" || sample.pfmdr1 === pfmdr1Filter;
      
      return matchesSearch && matchesLocation && matchesRegion && matchesCoil && 
             matchesMccoil && matchesKelch && matchesPfcrt && matchesPfdhfr && 
             matchesPfdhps && matchesPfmdr1;
    });

    if (sortField) {
      filtered.sort((a, b) => {
        const aValue = a[sortField as keyof typeof a];
        const bValue = b[sortField as keyof typeof b];
        
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortDirection === "asc" 
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }
        
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
        }
        
        return 0;
      });
    }

    return filtered;
  }, [sampleData, searchTerm, locationFilter, regionFilter, coilFilter, mccoilFilter, kelchFilter, pfcrtFilter, pfdhfrFilter, pfdhpsFilter, pfmdr1Filter, sortField, sortDirection]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (field: string) => {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4" />;
    return sortDirection === "asc" 
      ? <ArrowUp className="w-4 h-4" />
      : <ArrowDown className="w-4 h-4" />;
  };

  const getResistanceStatus = (marker: string) => {
    if (marker === "WT") return { status: "Wild Type", variant: "secondary" };
    if (marker.length > 3) return { status: "Mutant", variant: "destructive" };
    return { status: "Unknown", variant: "outline" };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Parasite Sample Data</CardTitle>
        <CardDescription>
          Detailed molecular analysis results for Plasmodium falciparum samples
        </CardDescription>
        
        {/* Filter Controls */}
        <div className="flex flex-wrap gap-4 mt-4">
          <div className="flex-1 min-w-64">
            <Input
              placeholder="Search by Sample ID or External ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>
          <Select value={locationFilter} onValueChange={setLocationFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {uniqueLocations.map(location => (
                <SelectItem key={location} value={location}>{location}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={regionFilter} onValueChange={setRegionFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by Region" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Regions</SelectItem>
              {uniqueRegions.map(region => (
                <SelectItem key={region} value={region}>{region}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={coilFilter} onValueChange={setCoilFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter COIL" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All COIL</SelectItem>
              {uniqueCoils.map(coil => (
                <SelectItem key={coil} value={coil}>{coil}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={mccoilFilter} onValueChange={setMccoilFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter McCOIL" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All McCOIL</SelectItem>
              {uniqueMccoils.map(mccoil => (
                <SelectItem key={mccoil} value={mccoil}>{mccoil}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={kelchFilter} onValueChange={setKelchFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter Kelch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Kelch</SelectItem>
              {uniqueKelch.map(kelch => (
                <SelectItem key={kelch} value={kelch}>{kelch}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={pfcrtFilter} onValueChange={setPfcrtFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter PfCRT" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All PfCRT</SelectItem>
              {uniquePfcrt.map(pfcrt => (
                <SelectItem key={pfcrt} value={pfcrt}>{pfcrt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={pfdhfrFilter} onValueChange={setPfdhfrFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter PfDHFR" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All PfDHFR</SelectItem>
              {uniquePfdhfr.map(pfdhfr => (
                <SelectItem key={pfdhfr} value={pfdhfr}>{pfdhfr}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={pfdhpsFilter} onValueChange={setPfdhpsFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter PfDHPS" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All PfDHPS</SelectItem>
              {uniquePfdhps.map(pfdhps => (
                <SelectItem key={pfdhps} value={pfdhps}>{pfdhps}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={pfmdr1Filter} onValueChange={setPfmdr1Filter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter PfMDR1" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All PfMDR1</SelectItem>
              {uniquePfmdr1.map(pfmdr1 => (
                <SelectItem key={pfmdr1} value={pfmdr1}>{pfmdr1}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-sm text-muted-foreground mb-4">
          Showing {filteredAndSortedData.length} of {sampleData.length} samples
        </div>
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("sampleInternalId")}
                    className="h-auto p-0 font-medium hover:bg-transparent"
                  >
                    Sample ID {getSortIcon("sampleInternalId")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("sampleExternalId")}
                    className="h-auto p-0 font-medium hover:bg-transparent"
                  >
                    External ID {getSortIcon("sampleExternalId")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("dateOfCollection")}
                    className="h-auto p-0 font-medium hover:bg-transparent"
                  >
                    Date {getSortIcon("dateOfCollection")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("location")}
                    className="h-auto p-0 font-medium hover:bg-transparent"
                  >
                    Location {getSortIcon("location")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("region")}
                    className="h-auto p-0 font-medium hover:bg-transparent"
                  >
                    Region {getSortIcon("region")}
                  </Button>
                </TableHead>
                <TableHead>Species</TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("coil")}
                    className="h-auto p-0 font-medium hover:bg-transparent"
                  >
                    COIL {getSortIcon("coil")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("mccoil")}
                    className="h-auto p-0 font-medium hover:bg-transparent"
                  >
                    McCOIL {getSortIcon("mccoil")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("kelch")}
                    className="h-auto p-0 font-medium hover:bg-transparent"
                  >
                    Kelch {getSortIcon("kelch")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("pfcrt")}
                    className="h-auto p-0 font-medium hover:bg-transparent"
                  >
                    PfCRT {getSortIcon("pfcrt")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("pfdhfr")}
                    className="h-auto p-0 font-medium hover:bg-transparent"
                  >
                    PfDHFR {getSortIcon("pfdhfr")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("pfdhps")}
                    className="h-auto p-0 font-medium hover:bg-transparent"
                  >
                    PfDHPS {getSortIcon("pfdhps")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("pfmdr1")}
                    className="h-auto p-0 font-medium hover:bg-transparent"
                  >
                    PfMDR1 {getSortIcon("pfmdr1")}
                  </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedData.map((sample, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{sample.sampleInternalId}</TableCell>
                  <TableCell>{sample.sampleExternalId}</TableCell>
                  <TableCell>{sample.dateOfCollection}</TableCell>
                  <TableCell>{sample.location}</TableCell>
                  <TableCell>{sample.region}</TableCell>
                  <TableCell className="text-sm">{sample.species}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{sample.coil}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{sample.mccoil}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getResistanceStatus(sample.kelch).variant as any}>
                      {sample.kelch}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getResistanceStatus(sample.pfcrt).variant as any}>
                      {sample.pfcrt}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getResistanceStatus(sample.pfdhfr).variant as any}>
                      {sample.pfdhfr}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getResistanceStatus(sample.pfdhps).variant as any}>
                      {sample.pfdhps}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getResistanceStatus(sample.pfmdr1).variant as any}>
                      {sample.pfmdr1}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default SampleDataTable;