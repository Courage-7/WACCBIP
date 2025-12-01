import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

interface AddSpecimenFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSpecimenAdded: (specimen: any) => void;
}

const AddSpecimenForm = ({ isOpen, onClose, onSpecimenAdded }: AddSpecimenFormProps) => {
  const [formData, setFormData] = useState({
    specimenId: "",
    species: "",
    collectionDate: "",
    collectionTime: "",
    location: "",
    context: "",
    method: "",
    sex: "",
    type: "",
    storage: "",
    plateId: "",
    well: "",
    status: ""
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.specimenId || !formData.species || !formData.collectionDate || !formData.location) {
      toast.error("Please fill in all required fields");
      return;
    }

    onSpecimenAdded(formData);
    toast.success("Specimen added successfully!");
    
    // Reset form
    setFormData({
      specimenId: "",
      species: "",
      collectionDate: "",
      collectionTime: "",
      location: "",
      context: "",
      method: "",
      sex: "",
      type: "",
      storage: "",
      plateId: "",
      well: "",
      status: ""
    });
    
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Specimen</DialogTitle>
          <DialogDescription>
            Enter the details for the new vector specimen
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="specimenId">Specimen ID *</Label>
                  <Input
                    id="specimenId"
                    value={formData.specimenId}
                    onChange={(e) => handleInputChange("specimenId", e.target.value)}
                    placeholder="MOS001"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="species">Species *</Label>
                  <Select value={formData.species} onValueChange={(value) => handleInputChange("species", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select species" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Anopheles gambiae s.l">Anopheles gambiae s.l</SelectItem>
                      <SelectItem value="Anopheles funestus">Anopheles funestus</SelectItem>
                      <SelectItem value="Anopheles arabiensis">Anopheles arabiensis</SelectItem>
                      <SelectItem value="Anopheles coluzzii">Anopheles coluzzii</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="collectionDate">Collection Date *</Label>
                  <Input
                    id="collectionDate"
                    value={formData.collectionDate}
                    onChange={(e) => handleInputChange("collectionDate", e.target.value)}
                    placeholder="03-04/10/2024"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="collectionTime">Collection Time</Label>
                  <Input
                    id="collectionTime"
                    value={formData.collectionTime}
                    onChange={(e) => handleInputChange("collectionTime", e.target.value)}
                    placeholder="6am-9am"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="location">Location *</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    placeholder="Dambai"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="context">Context</Label>
                  <Select value={formData.context} onValueChange={(value) => handleInputChange("context", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select context" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Indoor">Indoor</SelectItem>
                      <SelectItem value="Outdoor">Outdoor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="method">Collection Method</Label>
                  <Select value={formData.method} onValueChange={(value) => handleInputChange("method", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Prokopack Aspiration">Prokopack Aspiration</SelectItem>
                      <SelectItem value="Light Trap">Light Trap</SelectItem>
                      <SelectItem value="Manual Collection">Manual Collection</SelectItem>
                      <SelectItem value="Pyrethrum Spray Collection">Pyrethrum Spray Collection</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="sex">Sex</Label>
                  <Select value={formData.sex} onValueChange={(value) => handleInputChange("sex", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select sex" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Male">Male</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <Input
                    id="type"
                    value={formData.type}
                    onChange={(e) => handleInputChange("type", e.target.value)}
                    placeholder="Wild adult caught"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="storage">Storage</Label>
                  <Select value={formData.storage} onValueChange={(value) => handleInputChange("storage", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select storage" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ethanol">Ethanol</SelectItem>
                      <SelectItem value="Silica gel">Silica gel</SelectItem>
                      <SelectItem value="RNA later">RNA later</SelectItem>
                      <SelectItem value="Frozen">Frozen</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="plateId">Plate ID</Label>
                  <Input
                    id="plateId"
                    value={formData.plateId}
                    onChange={(e) => handleInputChange("plateId", e.target.value)}
                    placeholder="M0ZZ00002378A"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="well">Well</Label>
                  <Input
                    id="well"
                    value={formData.well}
                    onChange={(e) => handleInputChange("well", e.target.value)}
                    placeholder="A1"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Unfed">Unfed</SelectItem>
                      <SelectItem value="Fed">Fed</SelectItem>
                      <SelectItem value="Gravid">Gravid</SelectItem>
                      <SelectItem value="Semi-gravid">Semi-gravid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              Add Specimen
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddSpecimenForm;