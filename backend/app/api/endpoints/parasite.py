from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_
from sqlalchemy.exc import IntegrityError
from typing import Optional
import math

from app.core.database import get_db
from app.models.parasite import ParasiteData
from app.schemas.parasite import (
    ParasiteCreate, 
    ParasiteUpdate, 
    ParasiteOut, 
    ParasiteListResponse
)

router = APIRouter()


@router.get("/data", response_model=ParasiteListResponse)
async def get_parasite_data(
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page"),
    region: Optional[str] = Query(None, description="OPTIONAL: Filter by region (leave empty to get all)"),
    collection_site: Optional[str] = Query(None, description="OPTIONAL: Filter by collection site (leave empty to get all)"),
    pspecies: Optional[str] = Query(None, description="OPTIONAL: Filter by parasite species (leave empty to get all)"),
    search: Optional[str] = Query(None, description="OPTIONAL: Search in sample_id, region, collection_site (leave empty to get all)")
):
    """
    Retrieve ALL parasite data with pagination and OPTIONAL filtering.
    
    By default, returns ALL parasite data from the database.
    Filters are OPTIONAL - leave them empty to get all data.
    """
    
    # Build base query
    query = select(ParasiteData)
    count_query = select(func.count()).select_from(ParasiteData)
    
    # Apply filters
    filters = []
    if region:
        filters.append(ParasiteData.region.ilike(f"%{region}%"))
    if collection_site:
        filters.append(ParasiteData.collection_site.ilike(f"%{collection_site}%"))
    if pspecies:
        filters.append(ParasiteData.pspecies.ilike(f"%{pspecies}%"))
    if search:
        search_filter = or_(
            ParasiteData.sample_id.ilike(f"%{search}%"),
            ParasiteData.region.ilike(f"%{search}%"),
            ParasiteData.collection_site.ilike(f"%{search}%"),
            ParasiteData.locality.ilike(f"%{search}%")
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
    query = query.offset(offset).limit(per_page).order_by(ParasiteData.sample_id.desc())
    
    # Execute query
    result = await db.execute(query)
    items = result.scalars().all()
    
    total_pages = math.ceil(total / per_page)
    
    return ParasiteListResponse(
        items=[ParasiteOut.model_validate(item) for item in items],
        total=total,
        page=page,
        per_page=per_page,
        total_pages=total_pages
    )


@router.post("/data", response_model=ParasiteOut, status_code=201)
async def create_parasite_data(
    payload: ParasiteCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create new parasite data entry"""
    
    try:
        new_parasite = ParasiteData(**payload.model_dump())
        db.add(new_parasite)
        await db.commit()
        await db.refresh(new_parasite)
        return ParasiteOut.model_validate(new_parasite)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=400, 
            detail=f"Sample ID '{payload.sample_id}' already exists"
        )


@router.get("/data/{sample_id}", response_model=ParasiteOut)
async def get_parasite_by_id(
    sample_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Get specific parasite data by Sample ID"""
    
    query = select(ParasiteData).where(ParasiteData.sample_id == sample_id)
    result = await db.execute(query)
    parasite = result.scalar_one_or_none()
    
    if not parasite:
        raise HTTPException(status_code=404, detail="Parasite data not found")
    
    return ParasiteOut.model_validate(parasite)


@router.put("/data/{sample_id}", response_model=ParasiteOut)
async def update_parasite_data(
    sample_id: str,
    payload: ParasiteUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update parasite data entry"""
    
    query = select(ParasiteData).where(ParasiteData.sample_id == sample_id)
    result = await db.execute(query)
    parasite = result.scalar_one_or_none()
    
    if not parasite:
        raise HTTPException(status_code=404, detail="Parasite data not found")
    
    try:
        # Update only provided fields
        update_data = payload.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(parasite, field, value)
        
        await db.commit()
        await db.refresh(parasite)
        return ParasiteOut.model_validate(parasite)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=400, 
            detail="Sample ID already exists"
        )


@router.delete("/data/{sample_id}")
async def delete_parasite_data(
    sample_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Delete parasite data entry"""
    
    query = select(ParasiteData).where(ParasiteData.sample_id == sample_id)
    result = await db.execute(query)
    parasite = result.scalar_one_or_none()
    
    if not parasite:
        raise HTTPException(status_code=404, detail="Parasite data not found")
    
    await db.delete(parasite)
    await db.commit()
    
    return {"message": "Parasite data deleted successfully"}


@router.get("/all")
async def get_all_parasite_data(db: AsyncSession = Depends(get_db)):
    """Get ALL parasite data without pagination or filters - returns everything in the database"""
    
    query = select(ParasiteData).order_by(ParasiteData.sample_id.desc())
    result = await db.execute(query)
    items = result.scalars().all()
    
    # Convert to dict manually like debug endpoint
    data = []
    for record in items:
        data.append({
            "sample_id": record.sample_id,
            "collection_site": record.collection_site,
            "region": record.region,
            "vdate": record.vdate,
            "locality": record.locality,
            "pat_age": record.pat_age,
            "gender": record.gender,
            "ethnicity": record.ethnicity,
            "pspecies": record.pspecies,
            "account": record.account,
            "nwbcs": record.nwbcs,
            "countpul": record.countpul,
            "gamete": record.gamete,
            "phase": record.phase,
            "percent_parasitemia": record.percent_parasitemia
        })
    
    return {
        "total_records": len(items),
        "data": data,
        "message": "All parasite data (no filters, no pagination)"
    }


# Sample data creation endpoint removed as requested


@router.get("/debug")
async def debug_parasite_data(db: AsyncSession = Depends(get_db)):
    """Debug endpoint to check raw data and table structure"""
    
    # Get total count
    total_count = (await db.execute(select(func.count()).select_from(ParasiteData))).scalar_one()
    
    # Get first few records to check structure
    sample_query = select(ParasiteData).limit(3)
    sample_result = await db.execute(sample_query)
    sample_records = sample_result.scalars().all()
    
    # Convert to dict for inspection
    sample_data = []
    for record in sample_records:
        sample_data.append({
            "sample_id": record.sample_id,
            "region": record.region,
            "collection_site": record.collection_site,
            "pspecies": record.pspecies,
            # Add all fields for debugging
            "vdate": record.vdate,
            "locality": record.locality,
            "pat_age": record.pat_age,
            "gender": record.gender,
            "ethnicity": record.ethnicity
        })
    
    return {
        "total_records": total_count,
        "sample_records": sample_data,
        "table_name": "PARASITE"
    }


@router.get("/reports")
async def get_parasite_reports(db: AsyncSession = Depends(get_db)):
    """Get parasite data analytics and reports"""
    
    # Get summary statistics
    total_samples = (await db.execute(select(func.count()).select_from(ParasiteData))).scalar_one()
    
    # Get samples by region (updated from location)
    region_query = select(
        ParasiteData.region,
        func.count(ParasiteData.sample_id).label('count')
    ).group_by(ParasiteData.region).where(ParasiteData.region.isnot(None))
    region_result = await db.execute(region_query)
    regions = [{"region": row.region, "count": row.count} for row in region_result]
    
    # Get samples by parasite species (updated from parasite_type)
    species_query = select(
        ParasiteData.pspecies,
        func.count(ParasiteData.sample_id).label('count')
    ).group_by(ParasiteData.pspecies).where(ParasiteData.pspecies.isnot(None))
    species_result = await db.execute(species_query)
    species = [{"pspecies": row.pspecies, "count": row.count} for row in species_result]
    
    # Get samples by collection site
    site_query = select(
        ParasiteData.collection_site,
        func.count(ParasiteData.sample_id).label('count')
    ).group_by(ParasiteData.collection_site).where(ParasiteData.collection_site.isnot(None))
    site_result = await db.execute(site_query)
    sites = [{"collection_site": row.collection_site, "count": row.count} for row in site_result]
    
    return {
        "summary": {
            "total_samples": total_samples,
        },
        "by_region": regions,
        "by_species": species,
        "by_collection_site": sites
    }


@router.get("/tracking")
async def get_parasite_tracking(
    db: AsyncSession = Depends(get_db),
    search: Optional[str] = Query(None, description="Search in sample ID, location, species"),
    region: Optional[str] = Query(None, description="Filter by region"),
    species: Optional[str] = Query(None, description="Filter by species"),
    collection_site: Optional[str] = Query(None, description="Filter by collection site"),
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page")
):
    """Get parasite sample tracking data with search and filters"""
    
    # Build base query
    query = select(ParasiteData)
    count_query = select(func.count()).select_from(ParasiteData)
    
    # Apply filters
    filters = []
    if search:
        search_filter = or_(
            ParasiteData.sample_id.ilike(f"%{search}%"),
            ParasiteData.collection_site.ilike(f"%{search}%"),
            ParasiteData.region.ilike(f"%{search}%"),
            ParasiteData.pspecies.ilike(f"%{search}%")
        )
        filters.append(search_filter)
    
    if region:
        filters.append(ParasiteData.region.ilike(f"%{region}%"))
    if species:
        filters.append(ParasiteData.pspecies.ilike(f"%{species}%"))
    if collection_site:
        filters.append(ParasiteData.collection_site.ilike(f"%{collection_site}%"))
    
    if filters:
        filter_condition = and_(*filters)
        query = query.where(filter_condition)
        count_query = count_query.where(filter_condition)
    
    # Get total count
    total = (await db.execute(count_query)).scalar_one()
    
    # Apply pagination and ordering
    offset = (page - 1) * per_page
    query = query.offset(offset).limit(per_page).order_by(ParasiteData.sample_id.desc())
    
    # Execute query
    result = await db.execute(query)
    items = result.scalars().all()
    
    # Format response
    tracking_data = []
    for item in items:
        tracking_data.append({
            "sample_id": item.sample_id,
            "collection_site": item.collection_site,
            "region": item.region,
            "vdate": item.vdate,
            "locality": item.locality,
            "pat_age": item.pat_age,
            "gender": item.gender,
            "ethnicity": item.ethnicity,
            "pspecies": item.pspecies,
            "account": item.account,
            "phase": item.phase,
            "percent_parasitemia": item.percent_parasitemia,
            "status": "Analyzed" if item.pspecies else "Pending"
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
async def get_parasite_reports(db: AsyncSession = Depends(get_db)):
    """Get parasite surveillance reports and analytics with quick insights"""
    
    # Get total parasite samples for this quarter
    total_samples = (await db.execute(select(func.count()).select_from(ParasiteData))).scalar_one()
    
    # Get collection sites count
    collection_sites_count = (await db.execute(
        select(func.count(func.distinct(ParasiteData.collection_site)))
        .where(ParasiteData.collection_site.isnot(None))
    )).scalar_one()
    
    # Calculate positive detection rate (samples with pspecies not null/negative)
    positive_count = (await db.execute(
        select(func.count()).select_from(ParasiteData)
        .where(and_(
            ParasiteData.pspecies.isnot(None),
            ParasiteData.pspecies != 'Negative',
            ParasiteData.pspecies != ''
        ))
    )).scalar_one()
    
    positive_rate = (positive_count / total_samples * 100) if total_samples > 0 else 0
    
    # Get species distribution
    species_query = select(
        ParasiteData.pspecies,
        func.count(ParasiteData.sample_id).label('count')
    ).group_by(ParasiteData.pspecies).where(ParasiteData.pspecies.isnot(None))
    species_result = await db.execute(species_query)
    species_distribution = [{"species": row.pspecies, "count": row.count} for row in species_result]
    
    # Report templates (static for now, could be made dynamic)
    report_templates = [
        {
            "title": "Monthly Summary Report",
            "description": "Comprehensive monthly analysis of parasite sample data",
            "type": "monthly",
            "last_generated": "2024-10-01"
        },
        {
            "title": "Species Distribution Analysis", 
            "description": "Detailed breakdown of parasite species identification",
            "type": "analysis",
            "last_generated": "2024-09-28"
        },
        {
            "title": "Geographic Distribution Report",
            "description": "Regional analysis of parasite prevalence across Ghana", 
            "type": "geographic",
            "last_generated": "2024-09-25"
        },
        {
            "title": "Trend Analysis Report",
            "description": "Longitudinal trends in parasite detection and prevalence",
            "type": "trends", 
            "last_generated": "2024-09-20"
        }
    ]
    
    # Recent reports (could be stored in database)
    recent_reports = [
        {
            "name": f"Parasite Summary {total_samples} samples.pdf",
            "date": "2024-10-01",
            "size": "2.4 MB",
            "status": "Ready"
        },
        {
            "name": "Q3 Species Distribution.pdf",
            "date": "2024-09-28", 
            "size": "1.8 MB",
            "status": "Ready"
        }
    ]
    
    return {
        "quick_insights": {
            "total_samples_quarter": total_samples,
            "positive_detection_rate": round(positive_rate, 1),
            "active_collection_sites": collection_sites_count
        },
        "report_templates": report_templates,
        "recent_reports": recent_reports,
        "species_distribution": species_distribution
    }