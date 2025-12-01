from sqlalchemy import Column, Integer, String, Float, Text
from sqlalchemy.sql import func
from app.core.database import Base

class ParasiteData(Base):
    __tablename__ = "PARASITE"
    
    # Primary key using Sample_id
    sample_id = Column("Sample_id", String, primary_key=True, index=True)
    
    # Sample identification and collection
    collection_site = Column("Collection_site", String)
    region = Column("region", String)
    vdate = Column("vdate", String)
    locality = Column("locality", String)
    
    # Patient information
    pat_age = Column("pat_age", Float)
    gender = Column("gender", String)
    ethnicity = Column("ethnicity", String)
    
    # Parasite data
    pspecies = Column("pspecies", String)
    account = Column("acount", String)
    nwbcs = Column("nwbcs", String)
    countpul = Column("countpul", String)
    gamete = Column("gamete", String)
    phase = Column("phase", Integer)
    percent_parasitemia = Column("percent_parasitemia", String) 