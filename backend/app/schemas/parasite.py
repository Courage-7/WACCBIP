from pydantic import BaseModel, Field
from typing import Optional, List


class ParasiteBase(BaseModel):
    sample_id: Optional[str] = Field(None, description="Sample ID")
    collection_site: Optional[str] = Field(None, description="Collection site")
    region: Optional[str] = Field(None, description="Region")
    vdate: Optional[str] = Field(None, description="Visit date")
    locality: Optional[str] = Field(None, description="Locality")
    pat_age: Optional[float] = Field(None, description="Patient age")
    gender: Optional[str] = Field(None, description="Gender")
    ethnicity: Optional[str] = Field(None, description="Ethnicity")
    pspecies: Optional[str] = Field(None, description="Parasite species")
    account: Optional[str] = Field(None, description="Account")
    nwbcs: Optional[str] = Field(None, description="Number of white blood cells")
    countpul: Optional[str] = Field(None, description="Count per microlitre")
    gamete: Optional[str] = Field(None, description="Gametocyte data")
    phase: Optional[int] = Field(None, description="Phase")
    percent_parasitemia: Optional[str] = Field(None, description="Percent parasitemia")


class ParasiteCreate(ParasiteBase):
    pass


class ParasiteUpdate(BaseModel):
    sample_id: Optional[str] = None
    collection_site: Optional[str] = None
    region: Optional[str] = None
    vdate: Optional[str] = None
    locality: Optional[str] = None
    pat_age: Optional[float] = None
    gender: Optional[str] = None
    ethnicity: Optional[str] = None
    pspecies: Optional[str] = None
    account: Optional[str] = None
    nwbcs: Optional[str] = None
    countpul: Optional[str] = None
    gamete: Optional[str] = None
    phase: Optional[int] = None
    percent_parasitemia: Optional[str] = None


class ParasiteOut(ParasiteBase):
    id: int

    class Config:
        from_attributes = True


class ParasiteListResponse(BaseModel):
    items: List[ParasiteOut]
    total: int
    page: int
    per_page: int
    total_pages: int
