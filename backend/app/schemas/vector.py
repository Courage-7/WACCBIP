from pydantic import BaseModel, Field
from typing import Optional, List


class VectorBase(BaseModel):
    specimen_id: Optional[str] = Field(None, description="Specimen ID")
    species: Optional[str] = Field(None, description="Vector species")
    collection_date: Optional[str] = Field(None, description="Collection date")
    collection_time: Optional[str] = Field(None, description="Collection time")
    collection_location: Optional[str] = Field(None, description="Collection location")
    region: Optional[str] = Field(None, description="Region")
    collection_method: Optional[str] = Field(None, description="Collection method")
    specimen_sex: Optional[str] = Field(None, description="Specimen sex")
    specimen_type: Optional[str] = Field(None, description="Specimen type")
    specimen_storage: Optional[str] = Field(None, description="Specimen storage")
    plate_id: Optional[str] = Field(None, description="Plate ID")
    well: Optional[str] = Field(None, description="Well")
    status: Optional[str] = Field(None, description="Status")
    plate_number: Optional[str] = Field(None, description="Plate number")
    date_dna_extraction: Optional[str] = Field(None, description="Date of DNA extraction")
    dna_concentration: Optional[str] = Field(None, description="DNA concentration (ng/uL)")
    total_dna: Optional[str] = Field(None, description="Total DNA (ng)")
    dna_extraction_method: Optional[str] = Field(None, description="DNA extraction method")
    dna_quantification_method: Optional[str] = Field(None, description="DNA quantification method")
    state: Optional[str] = Field(None, description="State")


class VectorCreate(VectorBase):
    pass


class VectorUpdate(BaseModel):
    specimen_id: Optional[str] = None
    species: Optional[str] = None
    collection_date: Optional[str] = None
    collection_time: Optional[str] = None
    collection_location: Optional[str] = None
    region: Optional[str] = None
    collection_method: Optional[str] = None
    specimen_sex: Optional[str] = None
    specimen_type: Optional[str] = None
    specimen_storage: Optional[str] = None
    plate_id: Optional[str] = None
    well: Optional[str] = None
    status: Optional[str] = None
    plate_number: Optional[str] = None
    date_dna_extraction: Optional[str] = None
    dna_concentration: Optional[str] = None
    total_dna: Optional[str] = None
    dna_extraction_method: Optional[str] = None
    dna_quantification_method: Optional[str] = None
    state: Optional[str] = None


class VectorOut(VectorBase):
    id: int

    class Config:
        from_attributes = True


class VectorListResponse(BaseModel):
    items: List[VectorOut]
    total: int
    page: int
    per_page: int
    total_pages: int
