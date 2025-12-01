from sqlalchemy import Column, Integer, String, Text
from sqlalchemy.sql import func
from app.core.database import Base

class GRCReport(Base):
    __tablename__ = "GRC REPORT"
    
    # Primary key using Sample Internal ID
    sample_internal_id = Column("Sample Internal ID", String, primary_key=True, index=True)
    
    # Sample identification
    sample_external_id = Column("Sample External ID", String)
    date_of_collection = Column("Date of Collection", String)
    location = Column("Location", String)
    region = Column("Region", String)
    country = Column("Country", String)
    study = Column("Study", String)
    species = Column("Species", String)
    
    # Genetic markers (molecular data)
    coil = Column("COIL", Integer)
    mccoi = Column("McCOIL", Integer)
    barcode = Column("Barcode", String)
    kelch = Column("Kelch", String)
    
    # Drug resistance markers
    p23_bp = Column("P23:BP", String)
    pfcrt = Column("PfCRT", String)
    pfdhfr = Column("PfDHFR", String)
    pfdhps = Column("PfDHPS", String)
    pfexo = Column("PfEXO", String)
    pfmdr1 = Column("PfMDR1", String)
    pgb = Column("PGB", String) 