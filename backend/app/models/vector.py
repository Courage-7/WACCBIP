from sqlalchemy import Column, Integer, String, Float, Text
from sqlalchemy.sql import func
from app.core.database import Base

class VectorData(Base):
    __tablename__ = "VECTOR"
    
    # Primary key using Specimen ID
    specimen_id = Column("Specimen ID", String, primary_key=True, index=True)
    
    # Specimen identification and collection data
    species = Column("Species", String)
    collection_date = Column("Collection Date", String)
    collection_time = Column("Collection Time", String) 
    collection_location = Column("Collection Location (see locations sheet)", String)
    region = Column("Region", String)
    collection_method = Column("Collection Method", String)
    
    # Specimen characteristics
    specimen_sex = Column("Specimen Sex", String)
    specimen_type = Column("Specimen Type", String)
    specimen_storage = Column("Specimen Storage", String)
    
    # Laboratory processing
    plate_id = Column("Plate ID", String)
    well = Column("Well", String)
    status = Column("Status", String)
    plate_number = Column("Plate Number", String)
    
    # DNA extraction and analysis
    date_dna_extraction = Column("Date of DNA Extraction", String)
    dna_concentration = Column("DNA Concentration (ng/uL)", String)
    total_dna = Column("Total DNA (ng)", String)
    dna_extraction_method = Column("DNA Extraction Method", String)
    dna_quantification_method = Column("DNA Quantification Method", String)
    state = Column("State", String) 