import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

interface AddSampleFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSampleAdded: (sample: any) => void;
}

const AddSampleForm = ({ isOpen, onClose, onSampleAdded }: AddSampleFormProps) => {
  const [formData, setFormData] = useState({
    recordId: "",
    sampleInternalId: "",
    sampleExternalId: "",
    dateOfCollection: "",
    location: "",
    country: "Ghana",
    study: "",
    species: "",
    coil: "",
    barcode: "",
    kelch: "",
    patAge: "",
    gender: "",
    percentParasitemia: ""
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.recordId || !formData.sampleInternalId || !formData.dateOfCollection || !formData.location) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Create new sample object
    const newSample = {
      ...formData,
      patAge: formData.patAge ? parseInt(formData.patAge) : 0,
      percentParasitemia: formData.percentParasitemia ? parseFloat(formData.percentParasitemia) : 0
    };

    onSampleAdded(newSample);
    toast.success("Sample added successfully!");
    
    // Reset form
    setFormData({
      recordId: "",
      sampleInternalId: "",
      sampleExternalId: "",
      dateOfCollection: "",
      location: "",
      country: "Ghana",
      study: "",
      species: "",
      coil: "",
      barcode: "",
      kelch: "",
      patAge: "",
      gender: "",
      percentParasitemia: ""
    });
    
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Sample</DialogTitle>
          <DialogDescription>
            Enter the details for the new parasite sample
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="recordId">Record ID *</Label>
                  <Input
                    id="recordId"
                    value={formData.recordId}
                    onChange={(e) => handleInputChange("recordId", e.target.value)}
                    placeholder="PAR001"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="sampleInternalId">Sample Internal ID *</Label>
                  <Input
                    id="sampleInternalId"
                    value={formData.sampleInternalId}
                    onChange={(e) => handleInputChange("sampleInternalId", e.target.value)}
                    placeholder="INT001"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="sampleExternalId">Sample External ID</Label>
                  <Input
                    id="sampleExternalId"
                    value={formData.sampleExternalId}
                    onChange={(e) => handleInputChange("sampleExternalId", e.target.value)}
                    placeholder="EXT001"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="dateOfCollection">Date of Collection *</Label>
                  <Input
                    id="dateOfCollection"
                    type="date"
                    value={formData.dateOfCollection}
                    onChange={(e) => handleInputChange("dateOfCollection", e.target.value)}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="location">Location *</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    placeholder="Accra"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={formData.country}
                    onChange={(e) => handleInputChange("country", e.target.value)}
                    placeholder="Ghana"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="study">Study</Label>
                  <Input
                    id="study"
                    value={formData.study}
                    onChange={(e) => handleInputChange("study", e.target.value)}
                    placeholder="NMCP-2024"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="species">Species</Label>
                  <Select value={formData.species} onValueChange={(value) => handleInputChange("species", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select species" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="P. falciparum">P. falciparum</SelectItem>
                      <SelectItem value="P. vivax">P. vivax</SelectItem>
                      <SelectItem value="P. malariae">P. malariae</SelectItem>
                      <SelectItem value="P. ovale">P. ovale</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="coil">COIL</Label>
                  <Select value={formData.coil} onValueChange={(value) => handleInputChange("coil", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select COIL status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Positive">Positive</SelectItem>
                      <SelectItem value="Negative">Negative</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="kelch">Kelch</Label>
                  <Select value={formData.kelch} onValueChange={(value) => handleInputChange("kelch", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Kelch status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="K13_WT">K13_WT</SelectItem>
                      <SelectItem value="K13_MUT">K13_MUT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="barcode">Barcode</Label>
                  <Input
                    id="barcode"
                    value={formData.barcode}
                    onChange={(e) => handleInputChange("barcode", e.target.value)}
                    placeholder="BC001234"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="patAge">Patient Age</Label>
                  <Input
                    id="patAge"
                    type="number"
                    value={formData.patAge}
                    onChange={(e) => handleInputChange("patAge", e.target.value)}
                    placeholder="25"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select value={formData.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="percentParasitemia">Percent Parasitemia</Label>
                  <Input
                    id="percentParasitemia"
                    type="number"
                    step="0.1"
                    value={formData.percentParasitemia}
                    onChange={(e) => handleInputChange("percentParasitemia", e.target.value)}
                    placeholder="2.5"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              Add Sample
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddSampleForm;