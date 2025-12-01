from pydantic import BaseModel, Field
from typing import Optional, List


class GRCReportBase(BaseModel):
    sample_internal_id: Optional[str] = Field(None, description="Sample Internal ID")
    sample_external_id: Optional[str] = Field(None, description="Sample External ID")
    date_of_collection: Optional[str] = Field(None, description="Date of Collection")
    location: Optional[str] = Field(None, description="Location")
    region: Optional[str] = Field(None, description="Region")
    country: Optional[str] = Field(None, description="Country")
    study: Optional[str] = Field(None, description="Study")
    species: Optional[str] = Field(None, description="Species")
    coil: Optional[int] = Field(None, description="COIL marker")
    mccoi: Optional[int] = Field(None, description="McCOI marker")
    barcode: Optional[str] = Field(None, description="Barcode")
    kelch: Optional[str] = Field(None, description="Kelch13 marker")
    p23_bp: Optional[str] = Field(None, description="P23:BP marker")
    pfcrt: Optional[str] = Field(None, description="PfCRT drug resistance marker")
    pfdhfr: Optional[str] = Field(None, description="PfDHFR drug resistance marker")
    pfdhps: Optional[str] = Field(None, description="PfDHPS drug resistance marker")
    pfexo: Optional[str] = Field(None, description="PfEXO marker")
    pfmdr1: Optional[str] = Field(None, description="PfMDR1 drug resistance marker")
    pgb: Optional[str] = Field(None, description="PGB marker")


class GRCReportCreate(GRCReportBase):
    pass


class GRCReportUpdate(BaseModel):
    sample_internal_id: Optional[str] = None
    sample_external_id: Optional[str] = None
    date_of_collection: Optional[str] = None
    location: Optional[str] = None
    region: Optional[str] = None
    country: Optional[str] = None
    study: Optional[str] = None
    species: Optional[str] = None
    coil: Optional[int] = None
    mccoi: Optional[int] = None
    barcode: Optional[str] = None
    kelch: Optional[str] = None
    p23_bp: Optional[str] = None
    pfcrt: Optional[str] = None
    pfdhfr: Optional[str] = None
    pfdhps: Optional[str] = None
    pfexo: Optional[str] = None
    pfmdr1: Optional[str] = None
    pgb: Optional[str] = None


class GRCReportOut(GRCReportBase):
    id: int

    class Config:
        from_attributes = True


class GRCReportListResponse(BaseModel):
    items: List[GRCReportOut]
    total: int
    page: int
    per_page: int
    total_pages: int


class DrugResistanceProfile(BaseModel):
    """Summary of drug resistance markers for analysis"""
    sample_id: str
    pfcrt: Optional[str] = None
    pfdhfr: Optional[str] = None  
    pfdhps: Optional[str] = None
    pfmdr1: Optional[str] = None
    kelch: Optional[str] = None
    resistance_summary: Optional[str] = None
