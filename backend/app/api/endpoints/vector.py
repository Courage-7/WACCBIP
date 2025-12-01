from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_
from sqlalchemy.exc import IntegrityError
from typing import Optional
import math

from app.core.database import get_db
from app.models.vector import VectorData
from app.schemas.vector import (
    VectorCreate, 
    VectorUpdate, 
    VectorOut, 
    VectorListResponse
)

router = APIRouter()


@router.get("/data", response_model=VectorListResponse)
async def get_vector_data(
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page"),
    region: Optional[str] = Query(None, description="OPTIONAL: Filter by region (leave empty to get all)"),
    species: Optional[str] = Query(None, description="OPTIONAL: Filter by species (leave empty to get all)"),
    collection_method: Optional[str] = Query(None, description="OPTIONAL: Filter by collection method (leave empty to get all)"),
    search: Optional[str] = Query(None, description="OPTIONAL: Search in specimen_id, region, collection_location (leave empty to get all)")
):
    """
    Retrieve ALL vector data with pagination and OPTIONAL filtering.
    
    By default, returns ALL vector data from the database.
    Filters are OPTIONAL - leave them empty to get all data.
    """
    
    # Build base query
    query = select(VectorData)
    count_query = select(func.count()).select_from(VectorData)
    
    # Apply filters
    filters = []
    if region:
        filters.append(VectorData.region.ilike(f"%{region}%"))
    if species:
        filters.append(VectorData.species.ilike(f"%{species}%"))
    if collection_method:
        filters.append(VectorData.collection_method.ilike(f"%{collection_method}%"))
    if search:
        search_filter = or_(
            VectorData.specimen_id.ilike(f"%{search}%"),
            VectorData.region.ilike(f"%{search}%"),
            VectorData.collection_location.ilike(f"%{search}%"),
            VectorData.species.ilike(f"%{search}%")
        )
        filters.append(search_filter)
    
    if filters:
        filter_condition = and_(*filters)
        query = query.where(filter_condition)
        count_query = count_query.where(filter_condition)
    
    # Get total count
    total = (await db.execute(count_query)).scalar_one()
    
    # Apply pagination
    offset = (page - 1) * per_page
    query = query.offset(offset).limit(per_page).order_by(VectorData.specimen_id.desc())
    
    # Execute query
    result = await db.execute(query)
    items = result.scalars().all()
    
    total_pages = math.ceil(total / per_page)
    
    return VectorListResponse(
        items=[VectorOut.model_validate(item) for item in items],
        total=total,
        page=page,
        per_page=per_page,
        total_pages=total_pages
    )


@router.post("/data", response_model=VectorOut, status_code=201)
async def create_vector_data(
    payload: VectorCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create new vector data entry"""
    
    try:
        new_vector = VectorData(**payload.model_dump())
        db.add(new_vector)
        await db.commit()
        await db.refresh(new_vector)
        return VectorOut.model_validate(new_vector)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=400, detail="Vector data with this specimen ID already exists")


@router.get("/data/{specimen_id}", response_model=VectorOut)
async def get_vector_by_id(
    specimen_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Get vector data by Specimen ID"""
    
    query = select(VectorData).where(VectorData.specimen_id == specimen_id)
    result = await db.execute(query)
    vector = result.scalar_one_or_none()
    
    if not vector:
        raise HTTPException(status_code=404, detail="Vector data not found")
    
    return VectorOut.model_validate(vector)


@router.put("/data/{specimen_id}", response_model=VectorOut)
async def update_vector_data(
    specimen_id: str,
    payload: VectorUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update vector data by Specimen ID"""
    
    query = select(VectorData).where(VectorData.specimen_id == specimen_id)
    result = await db.execute(query)
    vector = result.scalar_one_or_none()
    
    if not vector:
        raise HTTPException(status_code=404, detail="Vector data not found")
    
    # Update fields
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(vector, field, value)
    
    try:
        await db.commit()
        await db.refresh(vector)
        return VectorOut.model_validate(vector)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=400, detail="Failed to update vector data")


@router.delete("/data/{specimen_id}")
async def delete_vector_data(
    specimen_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Delete vector data by Specimen ID"""
    
    query = select(VectorData).where(VectorData.specimen_id == specimen_id)
    result = await db.execute(query)
    vector = result.scalar_one_or_none()
    
    if not vector:
        raise HTTPException(status_code=404, detail="Vector data not found")
    
    await db.delete(vector)
    await db.commit()
    
    return {"message": "Vector data deleted successfully"}


@router.get("/all")
async def get_all_vector_data(db: AsyncSession = Depends(get_db)):
    """Get ALL vector data without pagination or filters - returns everything in the database"""
    
    query = select(VectorData).order_by(VectorData.specimen_id.desc())
    result = await db.execute(query)
    items = result.scalars().all()
    
    # Convert to dict manually like debug endpoint
    data = []
    for record in items:
        data.append({
            "specimen_id": record.specimen_id,
            "species": record.species,
            "collection_date": record.collection_date,
            "collection_time": record.collection_time,
            "collection_location": record.collection_location,
            "region": record.region,
            "collection_method": record.collection_method,
            "specimen_sex": record.specimen_sex,
            "specimen_type": record.specimen_type,
            "specimen_storage": record.specimen_storage,
            "plate_id": record.plate_id,
            "well": record.well,
            "status": record.status,
            "plate_number": record.plate_number,
            "date_dna_extraction": record.date_dna_extraction,
            "dna_concentration": record.dna_concentration,
            "total_dna": record.total_dna,
            "dna_extraction_method": record.dna_extraction_method,
            "dna_quantification_method": record.dna_quantification_method,
            "state": record.state
        })
    
    return {
        "total_records": len(items),
        "data": data,
        "message": "All vector data (no filters, no pagination)"
    }


@router.get("/debug")
async def debug_vector_data(db: AsyncSession = Depends(get_db)):
    """Debug endpoint to check raw vector data and table structure"""
    
    # Get total count
    total_count = (await db.execute(select(func.count()).select_from(VectorData))).scalar_one()
    
    # Get first few records to check structure
    sample_query = select(VectorData).limit(3)
    sample_result = await db.execute(sample_query)
    sample_records = sample_result.scalars().all()
    
    # Convert to dict for inspection
    sample_data = []
    for record in sample_records:
        sample_data.append({
            "specimen_id": record.specimen_id,
            "species": record.species,
            "region": record.region,
            "collection_location": record.collection_location,
            "collection_method": record.collection_method,
            "specimen_sex": record.specimen_sex,
            "specimen_type": record.specimen_type,
            "collection_date": record.collection_date,
            "collection_time": record.collection_time
        })
    
    return {
        "total_records": total_count,
        "sample_records": sample_data,
        "table_name": "VECTOR"
    }


@router.get("/reports")
async def get_vector_reports(db: AsyncSession = Depends(get_db)):
    """Get vector data analytics and reports"""
    
    # Get summary statistics
    total_samples = (await db.execute(select(func.count()).select_from(VectorData))).scalar_one()
    
    # Get samples by region
    region_query = select(
        VectorData.region,
        func.count(VectorData.specimen_id).label('count')
    ).group_by(VectorData.region).where(VectorData.region.isnot(None))
    region_result = await db.execute(region_query)
    regions = [{"region": row.region, "count": row.count} for row in region_result]
    
    # Get samples by species
    species_query = select(
        VectorData.species,
        func.count(VectorData.specimen_id).label('count')
    ).group_by(VectorData.species).where(VectorData.species.isnot(None))
    species_result = await db.execute(species_query)
    species = [{"species": row.species, "count": row.count} for row in species_result]
    
    # Get samples by collection method
    method_query = select(
        VectorData.collection_method,
        func.count(VectorData.specimen_id).label('count')
    ).group_by(VectorData.collection_method).where(VectorData.collection_method.isnot(None))
    method_result = await db.execute(method_query)
    methods = [{"collection_method": row.collection_method, "count": row.count} for row in method_result]
    
    return {
        "summary": {
            "total_samples": total_samples,
        },
        "by_region": regions,
        "by_species": species,
        "by_collection_method": methods
    }


@router.get("/analytics")
async def get_vector_analytics(db: AsyncSession = Depends(get_db)):
    """Get comprehensive vector analytics for dashboard"""
    
    # Get total vector samples
    total_vectors = (await db.execute(select(func.count()).select_from(VectorData))).scalar_one()
    
    # Get species distribution
    species_query = select(
        VectorData.species,
        func.count(VectorData.specimen_id).label('count')
    ).group_by(VectorData.species).where(VectorData.species.isnot(None))
    species_result = await db.execute(species_query)
    species_distribution = [{"name": row.species, "value": row.count} for row in species_result]
    
    # Get collection sites with counts
    sites_query = select(
        VectorData.collection_location.label('site_name'),
        VectorData.region,
        func.count(VectorData.specimen_id).label('samples')
    ).group_by(VectorData.collection_location, VectorData.region)\
     .where(VectorData.collection_location.isnot(None))
    sites_result = await db.execute(sites_query)
    collection_sites = []
    for i, row in enumerate(sites_result):
        collection_sites.append({
            "id": str(i+1),
            "name": row.site_name,
            "region": row.region,
            "samples": row.samples,
            "lat": 5.6037 + (i * 0.5),  # Demo coordinates
            "lng": -0.1870 + (i * 0.3),
            "type": "collection"
        })
    
    # Get regional distribution
    region_query = select(
        VectorData.region,
        func.count(VectorData.specimen_id).label('count')
    ).group_by(VectorData.region).where(VectorData.region.isnot(None))
    region_result = await db.execute(region_query)
    regional_data = [{"region": row.region, "samples": row.count} for row in region_result]
    
    return {
        "summary": {
            "total_vectors": total_vectors,
            "total_sites": len(collection_sites),
            "total_regions": len(regional_data)
        },
        "species_distribution": species_distribution,
        "collection_sites": collection_sites,
        "regional_data": regional_data
    }


@router.get("/tracking")
async def get_vector_tracking(
    db: AsyncSession = Depends(get_db),
    search: Optional[str] = Query(None, description="Search in specimen ID, species, location"),
    region: Optional[str] = Query(None, description="Filter by region"),
    species: Optional[str] = Query(None, description="Filter by species"),
    status: Optional[str] = Query(None, description="Filter by status"),
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page")
):
    """Get vector sample tracking data with search and filters"""
    
    # Build base query
    query = select(VectorData)
    count_query = select(func.count()).select_from(VectorData)
    
    # Apply filters
    filters = []
    if search:
        search_filter = or_(
            VectorData.specimen_id.ilike(f"%{search}%"),
            VectorData.species.ilike(f"%{search}%"),
            VectorData.collection_location.ilike(f"%{search}%")
        )
        filters.append(search_filter)
    
    if region:
        filters.append(VectorData.region.ilike(f"%{region}%"))
    if species:
        filters.append(VectorData.species.ilike(f"%{species}%"))  
    if status:
        filters.append(VectorData.status.ilike(f"%{status}%"))
    
    if filters:
        filter_condition = and_(*filters)
        query = query.where(filter_condition)
        count_query = count_query.where(filter_condition)
    
    # Get total count
    total = (await db.execute(count_query)).scalar_one()
    
    # Apply pagination and ordering
    offset = (page - 1) * per_page
    query = query.offset(offset).limit(per_page).order_by(VectorData.specimen_id.desc())
    
    # Execute query
    result = await db.execute(query)
    items = result.scalars().all()
    
    # Format response
    tracking_data = []
    for item in items:
        tracking_data.append({
            "specimen_id": item.specimen_id,
            "species": item.species,
            "collection_date": item.collection_date,
            "collection_location": item.collection_location,
            "region": item.region,
            "collection_method": item.collection_method,
            "specimen_sex": item.specimen_sex,
            "specimen_type": item.specimen_type,
            "status": item.status or "Collected",
            "dna_concentration": item.dna_concentration,
            "extraction_date": item.date_dna_extraction,
            "plate_id": item.plate_id,
            "well": item.well
        })
    
    total_pages = (total + per_page - 1) // per_page
    
    return {
        "samples": tracking_data,
        "pagination": {
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": total_pages
        }
    }


@router.get("/reports")
async def get_vector_reports(db: AsyncSession = Depends(get_db)):
    """Get vector surveillance reports and analytics with quick insights"""
    
    # Get total vector samples for this quarter
    total_vectors = (await db.execute(select(func.count()).select_from(VectorData))).scalar_one()
    
    # Get collection sites count
    collection_sites_count = (await db.execute(
        select(func.count(func.distinct(VectorData.collection_location)))
        .where(VectorData.collection_location.isnot(None))
    )).scalar_one()
    
    # Calculate infection rate (assuming status contains infection info)
    infected_count = (await db.execute(
        select(func.count()).select_from(VectorData)
        .where(VectorData.status.ilike('%positive%'))
    )).scalar_one()
    
    infection_rate = (infected_count / total_vectors * 100) if total_vectors > 0 else 0
    
    # Get species distribution
    species_query = select(
        VectorData.species,
        func.count(VectorData.specimen_id).label('count')
    ).group_by(VectorData.species).where(VectorData.species.isnot(None))
    species_result = await db.execute(species_query)
    species_distribution = [{"species": row.species, "count": row.count} for row in species_result]
    
    # Report templates (static for now, could be made dynamic)
    report_templates = [
        {
            "title": "Monthly Vector Analysis",
            "description": "Comprehensive monthly analysis of vector collection data",
            "type": "monthly",
            "last_generated": "2024-10-01"
        },
        {
            "title": "Species Distribution Report", 
            "description": "Detailed breakdown of vector species identification",
            "type": "analysis",
            "last_generated": "2024-09-28"
        },
        {
            "title": "Geographic Distribution Analysis",
            "description": "Regional analysis of vector distribution across Ghana", 
            "type": "geographic",
            "last_generated": "2024-09-25"
        },
        {
            "title": "Infection Trend Analysis",
            "description": "Longitudinal trends in vector infection rates",
            "type": "trends", 
            "last_generated": "2024-09-20"
        }
    ]
    
    # Recent reports (could be stored in database)
    recent_reports = [
        {
            "name": f"Vector Summary {total_vectors} samples.pdf",
            "date": "2024-10-01",
            "size": "2.1 MB",
            "status": "Ready"
        },
        {
            "name": "Q3 Vector Species Distribution.pdf",
            "date": "2024-09-28", 
            "size": "1.9 MB",
            "status": "Ready"
        }
    ]
    
    return {
        "quick_insights": {
            "total_vectors_quarter": total_vectors,
            "infection_rate": round(infection_rate, 1),
            "active_collection_sites": collection_sites_count
        },
        "report_templates": report_templates,
        "recent_reports": recent_reports,
        "species_distribution": species_distribution
    } 