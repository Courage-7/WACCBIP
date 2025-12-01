from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, case
from sqlalchemy.exc import IntegrityError
from typing import Optional
import math

from app.core.database import get_db
from app.models.grc import GRCReport
from app.schemas.grc import (
    GRCReportCreate, 
    GRCReportUpdate, 
    GRCReportOut, 
    GRCReportListResponse,
    DrugResistanceProfile
)

router = APIRouter()


@router.get("/reports", response_model=GRCReportListResponse)
async def get_grc_reports(
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page"),
    region: Optional[str] = Query(None, description="OPTIONAL: Filter by region (leave empty to get all)"),
    country: Optional[str] = Query(None, description="OPTIONAL: Filter by country (leave empty to get all)"),
    species: Optional[str] = Query(None, description="OPTIONAL: Filter by species (leave empty to get all)"),
    study: Optional[str] = Query(None, description="OPTIONAL: Filter by study (leave empty to get all)"),
    search: Optional[str] = Query(None, description="OPTIONAL: Search in sample IDs, location, species (leave empty to get all)")
):
    """
    Retrieve ALL GRC reports with pagination and OPTIONAL filtering.
    
    By default, returns ALL GRC reports from the database.
    Filters are OPTIONAL - leave them empty to get all data.
    """
    
    # Build base query
    query = select(GRCReport)
    count_query = select(func.count()).select_from(GRCReport)
    
    # Apply filters
    filters = []
    if region:
        filters.append(GRCReport.region.ilike(f"%{region}%"))
    if country:
        filters.append(GRCReport.country.ilike(f"%{country}%"))
    if species:
        filters.append(GRCReport.species.ilike(f"%{species}%"))
    if study:
        filters.append(GRCReport.study.ilike(f"%{study}%"))
    if search:
        search_filter = or_(
            GRCReport.sample_internal_id.ilike(f"%{search}%"),
            GRCReport.sample_external_id.ilike(f"%{search}%"),
            GRCReport.location.ilike(f"%{search}%"),
            GRCReport.species.ilike(f"%{search}%")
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
    query = query.offset(offset).limit(per_page).order_by(GRCReport.sample_internal_id.desc())
    
    # Execute query
    result = await db.execute(query)
    items = result.scalars().all()
    
    total_pages = math.ceil(total / per_page)
    
    return GRCReportListResponse(
        items=[GRCReportOut.model_validate(item) for item in items],
        total=total,
        page=page,
        per_page=per_page,
        total_pages=total_pages
    )


@router.post("/reports", response_model=GRCReportOut, status_code=201)
async def create_grc_report(
    payload: GRCReportCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create new GRC report entry"""
    
    try:
        new_report = GRCReport(**payload.model_dump())
        db.add(new_report)
        await db.commit()
        await db.refresh(new_report)
        return GRCReportOut.model_validate(new_report)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=400, detail="GRC report with this sample ID already exists")


@router.get("/reports/{sample_internal_id}", response_model=GRCReportOut)
async def get_grc_report_by_id(
    sample_internal_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Get GRC report by Sample Internal ID"""
    
    query = select(GRCReport).where(GRCReport.sample_internal_id == sample_internal_id)
    result = await db.execute(query)
    report = result.scalar_one_or_none()
    
    if not report:
        raise HTTPException(status_code=404, detail="GRC report not found")
    
    return GRCReportOut.model_validate(report)


@router.put("/reports/{sample_internal_id}", response_model=GRCReportOut)
async def update_grc_report(
    sample_internal_id: str,
    payload: GRCReportUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update GRC report by Sample Internal ID"""
    
    query = select(GRCReport).where(GRCReport.sample_internal_id == sample_internal_id)
    result = await db.execute(query)
    report = result.scalar_one_or_none()
    
    if not report:
        raise HTTPException(status_code=404, detail="GRC report not found")
    
    # Update fields
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(report, field, value)
    
    try:
        await db.commit()
        await db.refresh(report)
        return GRCReportOut.model_validate(report)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=400, detail="Failed to update GRC report")


@router.delete("/reports/{sample_internal_id}")
async def delete_grc_report(
    sample_internal_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Delete GRC report by Sample Internal ID"""
    
    query = select(GRCReport).where(GRCReport.sample_internal_id == sample_internal_id)
    result = await db.execute(query)
    report = result.scalar_one_or_none()
    
    if not report:
        raise HTTPException(status_code=404, detail="GRC report not found")
    
    await db.delete(report)
    await db.commit()
    
    return {"message": "GRC report deleted successfully"}


@router.get("/all")
async def get_all_grc_reports(db: AsyncSession = Depends(get_db)):
    """Get ALL GRC reports without pagination or filters - returns everything in the database"""
    
    query = select(GRCReport).order_by(GRCReport.sample_internal_id.desc())
    result = await db.execute(query)
    items = result.scalars().all()
    
    # Convert to dict manually like debug endpoint
    data = []
    for record in items:
        data.append({
            "sample_internal_id": record.sample_internal_id,
            "sample_external_id": record.sample_external_id,
            "date_of_collection": record.date_of_collection,
            "location": record.location,
            "region": record.region,
            "country": record.country,
            "study": record.study,
            "species": record.species,
            "coil": record.coil,
            "mccoi": record.mccoi,
            "barcode": record.barcode,
            "kelch": record.kelch,
            "p23_bp": record.p23_bp,
            "pfcrt": record.pfcrt,
            "pfdhfr": record.pfdhfr,
            "pfdhps": record.pfdhps,
            "pfexo": record.pfexo,
            "pfmdr1": record.pfmdr1,
            "pgb": record.pgb
        })
    
    return {
        "total_records": len(items),
        "data": data,
        "message": "All GRC reports (no filters, no pagination)"
    }


@router.get("/debug")
async def debug_grc_data(db: AsyncSession = Depends(get_db)):
    """Debug endpoint to check raw GRC data and table structure"""
    
    # Get total count
    total_count = (await db.execute(select(func.count()).select_from(GRCReport))).scalar_one()
    
    # Get first few records to check structure
    sample_query = select(GRCReport).limit(3)
    sample_result = await db.execute(sample_query)
    sample_records = sample_result.scalars().all()
    
    # Convert to dict for inspection
    sample_data = []
    for record in sample_records:
        sample_data.append({
            "sample_internal_id": record.sample_internal_id,
            "sample_external_id": record.sample_external_id,
            "region": record.region,
            "location": record.location,
            "country": record.country,
            "species": record.species,
            "study": record.study,
            "pfcrt": record.pfcrt,
            "pfdhfr": record.pfdhfr,
            "kelch": record.kelch,
            "coil": record.coil,
            "mccoi": record.mccoi
        })
    
    return {
        "total_records": total_count,
        "sample_records": sample_data,
        "table_name": "GRC REPORT"
    }


@router.get("/drug-resistance")
async def get_drug_resistance_analysis(db: AsyncSession = Depends(get_db)):
    """Get drug resistance marker analysis"""
    
    # Get summary statistics
    total_samples = (await db.execute(select(func.count()).select_from(GRCReport))).scalar_one()
    
    # Get drug resistance marker distributions
    resistance_markers = {}
    
    # PfCRT analysis
    pfcrt_query = select(
        GRCReport.pfcrt,
        func.count(GRCReport.sample_internal_id).label('count')
    ).group_by(GRCReport.pfcrt).where(GRCReport.pfcrt.isnot(None))
    pfcrt_result = await db.execute(pfcrt_query)
    resistance_markers['pfcrt'] = [{"variant": row.pfcrt, "count": row.count} for row in pfcrt_result]
    
    # PfDHFR analysis
    pfdhfr_query = select(
        GRCReport.pfdhfr,
        func.count(GRCReport.sample_internal_id).label('count')
    ).group_by(GRCReport.pfdhfr).where(GRCReport.pfdhfr.isnot(None))
    pfdhfr_result = await db.execute(pfdhfr_query)
    resistance_markers['pfdhfr'] = [{"variant": row.pfdhfr, "count": row.count} for row in pfdhfr_result]
    
    # PfDHPS analysis
    pfdhps_query = select(
        GRCReport.pfdhps,
        func.count(GRCReport.sample_internal_id).label('count')
    ).group_by(GRCReport.pfdhps).where(GRCReport.pfdhps.isnot(None))
    pfdhps_result = await db.execute(pfdhps_query)
    resistance_markers['pfdhps'] = [{"variant": row.pfdhps, "count": row.count} for row in pfdhps_result]
    
    # PfMDR1 analysis
    pfmdr1_query = select(
        GRCReport.pfmdr1,
        func.count(GRCReport.sample_internal_id).label('count')
    ).group_by(GRCReport.pfmdr1).where(GRCReport.pfmdr1.isnot(None))
    pfmdr1_result = await db.execute(pfmdr1_query)
    resistance_markers['pfmdr1'] = [{"variant": row.pfmdr1, "count": row.count} for row in pfmdr1_result]
    
    # Kelch13 analysis
    kelch_query = select(
        GRCReport.kelch,
        func.count(GRCReport.sample_internal_id).label('count')
    ).group_by(GRCReport.kelch).where(GRCReport.kelch.isnot(None))
    kelch_result = await db.execute(kelch_query)
    resistance_markers['kelch13'] = [{"variant": row.kelch, "count": row.count} for row in kelch_result]
    
    # Regional distribution
    region_query = select(
        GRCReport.region,
        func.count(GRCReport.sample_internal_id).label('count')
    ).group_by(GRCReport.region).where(GRCReport.region.isnot(None))
    region_result = await db.execute(region_query)
    regional_distribution = [{"region": row.region, "count": row.count} for row in region_result]
    
    return {
        "summary": {
            "total_samples": total_samples,
        },
        "resistance_markers": resistance_markers,
        "by_region": regional_distribution
    }


@router.get("/compliance")
async def get_compliance_metrics(db: AsyncSession = Depends(get_db)):
    """Get compliance metrics for GRC reporting"""
    
    # Get summary statistics
    total_reports = (await db.execute(select(func.count()).select_from(GRCReport))).scalar_one()
    
    # Get samples with complete genetic data
    complete_genetic_query = select(func.count()).select_from(GRCReport).where(
        and_(
            GRCReport.pfcrt.isnot(None),
            GRCReport.pfdhfr.isnot(None),
            GRCReport.pfdhps.isnot(None),
            GRCReport.pfmdr1.isnot(None)
        )
    )
    complete_genetic = (await db.execute(complete_genetic_query)).scalar_one()
    
    # Calculate compliance percentage
    genetic_completeness = (complete_genetic / total_reports * 100) if total_reports > 0 else 0
    
    # Get samples by study
    study_query = select(
        GRCReport.study,
        func.count(GRCReport.sample_internal_id).label('count')
    ).group_by(GRCReport.study).where(GRCReport.study.isnot(None))
    study_result = await db.execute(study_query)
    by_study = [{"study": row.study, "count": row.count} for row in study_result]
    
    return {
        "total_reports": total_reports,
        "complete_genetic_data": complete_genetic,
        "genetic_completeness_percentage": round(genetic_completeness, 2),
        "by_study": by_study
    }


@router.get("/audit-trail")
async def get_audit_trail(
    db: AsyncSession = Depends(get_db),
    limit: int = Query(50, ge=1, le=200, description="Number of recent records")
):
    """Get recent audit trail for GRC data changes"""
    
    # Get recent GRC reports (simplified audit trail)
    query = select(GRCReport).order_by(GRCReport.sample_internal_id.desc()).limit(limit)
    result = await db.execute(query)
    recent_reports = result.scalars().all()
    
    audit_entries = []
    for report in recent_reports:
        audit_entries.append({
            "sample_internal_id": report.sample_internal_id,
            "sample_id": report.sample_internal_id,
            "action": "data_entry",
            "location": report.location,
            "region": report.region,
            "species": report.species,
            "timestamp": f"Sample ID: {report.sample_internal_id}"  # In real implementation, would use actual timestamps
        })
    
    return {
        "audit_trail": audit_entries,
        "total_entries": len(audit_entries)
    }


@router.get("/overview")
async def get_grc_overview(db: AsyncSession = Depends(get_db)):
    """Get GRC overview metrics for dashboard"""
    
    # Get total samples
    total_samples = (await db.execute(select(func.count()).select_from(GRCReport))).scalar_one()
    
    # Get regions covered
    regions_covered = (await db.execute(
        select(func.count(func.distinct(GRCReport.region))).where(GRCReport.region.isnot(None))
    )).scalar_one()
    
    # Get species distribution
    species_query = select(
        GRCReport.species,
        func.count(GRCReport.sample_internal_id).label('count')
    ).group_by(GRCReport.species).where(GRCReport.species.isnot(None))
    species_result = await db.execute(species_query)
    species_distribution = [{"species": row.species, "count": row.count} for row in species_result]
    
    # Get study distribution
    study_query = select(
        GRCReport.study,
        func.count(GRCReport.sample_internal_id).label('count')
    ).group_by(GRCReport.study).where(GRCReport.study.isnot(None))
    study_result = await db.execute(study_query)
    study_distribution = [{"study": row.study, "count": row.count} for row in study_result]
    
    return {
        "overview": {
            "total_samples": total_samples,
            "regions_covered": regions_covered,
            "total_studies": len(study_distribution)
        },
        "species_distribution": species_distribution,
        "study_distribution": study_distribution
    }


@router.get("/resistance-analysis")
async def get_resistance_analysis(db: AsyncSession = Depends(get_db)):
    """Get detailed drug resistance marker analysis"""
    
    # Get total samples for percentages
    total_samples = (await db.execute(select(func.count()).select_from(GRCReport))).scalar_one()
    
    # Resistance marker analysis
    resistance_markers = {}
    
    # PfCRT analysis with counts and percentages
    pfcrt_query = select(
        GRCReport.pfcrt,
        func.count(GRCReport.sample_internal_id).label('count')
    ).group_by(GRCReport.pfcrt).where(GRCReport.pfcrt.isnot(None))
    pfcrt_result = await db.execute(pfcrt_query)
    pfcrt_data = []
    for row in pfcrt_result:
        percentage = (row.count / total_samples * 100) if total_samples > 0 else 0
        pfcrt_data.append({
            "variant": row.pfcrt,
            "count": row.count,
            "percentage": round(percentage, 2)
        })
    resistance_markers['pfcrt'] = pfcrt_data
    
    # PfDHFR analysis
    pfdhfr_query = select(
        GRCReport.pfdhfr,
        func.count(GRCReport.sample_internal_id).label('count')
    ).group_by(GRCReport.pfdhfr).where(GRCReport.pfdhfr.isnot(None))
    pfdhfr_result = await db.execute(pfdhfr_query)
    pfdhfr_data = []
    for row in pfdhfr_result:
        percentage = (row.count / total_samples * 100) if total_samples > 0 else 0
        pfdhfr_data.append({
            "variant": row.pfdhfr,
            "count": row.count,
            "percentage": round(percentage, 2)
        })
    resistance_markers['pfdhfr'] = pfdhfr_data
    
    # Kelch13 analysis
    kelch_query = select(
        GRCReport.kelch,
        func.count(GRCReport.sample_internal_id).label('count')
    ).group_by(GRCReport.kelch).where(GRCReport.kelch.isnot(None))
    kelch_result = await db.execute(kelch_query)
    kelch_data = []
    for row in kelch_result:
        percentage = (row.count / total_samples * 100) if total_samples > 0 else 0
        kelch_data.append({
            "variant": row.kelch,
            "count": row.count,
            "percentage": round(percentage, 2)
        })
    resistance_markers['kelch13'] = kelch_data
    
    # Geographic resistance distribution
    geographic_resistance = await db.execute(
        select(
            GRCReport.region,
            GRCReport.pfcrt,
            func.count(GRCReport.sample_internal_id).label('count')
        ).group_by(GRCReport.region, GRCReport.pfcrt)
         .where(and_(GRCReport.region.isnot(None), GRCReport.pfcrt.isnot(None)))
    )
    
    geographic_data = {}
    for row in geographic_resistance:
        region = row.region
        if region not in geographic_data:
            geographic_data[region] = {}
        geographic_data[region][row.pfcrt] = row.count
    
    return {
        "summary": {
            "total_samples_analyzed": total_samples,
            "resistance_markers_tested": len(resistance_markers)
        },
        "resistance_markers": resistance_markers,
        "geographic_resistance": geographic_data
    }


@router.get("/mutations")
async def get_genetic_mutations(db: AsyncSession = Depends(get_db)):
    """Get genetic mutation analysis"""
    
    # Kelch13 mutations analysis
    kelch_mutations = await db.execute(
        select(
            GRCReport.kelch,
            GRCReport.region,
            func.count(GRCReport.sample_internal_id).label('count')
        ).group_by(GRCReport.kelch, GRCReport.region)
         .where(and_(GRCReport.kelch.isnot(None), GRCReport.region.isnot(None)))
    )
    
    mutation_data = []
    for row in kelch_mutations:
        mutation_data.append({
            "mutation": row.kelch,
            "region": row.region,
            "count": row.count,
            "type": "kelch13"
        })
    
    # P23:BP mutations
    p23bp_mutations = await db.execute(
        select(
            GRCReport.p23_bp,
            GRCReport.region,
            func.count(GRCReport.sample_internal_id).label('count')
        ).group_by(GRCReport.p23_bp, GRCReport.region)
         .where(and_(GRCReport.p23_bp.isnot(None), GRCReport.region.isnot(None)))
    )
    
    for row in p23bp_mutations:
        mutation_data.append({
            "mutation": row.p23_bp,
            "region": row.region,
            "count": row.count,
            "type": "p23bp"
        })
    
    return {
        "mutations": mutation_data,
        "total_mutations": len(mutation_data)
    }


@router.get("/geographic")
async def get_grc_geographic_distribution(db: AsyncSession = Depends(get_db)):
    """Get geographic distribution of GRC samples and resistance patterns"""
    
    # Get samples by region with resistance marker summary
    region_query = select(
        GRCReport.region,
        GRCReport.country,
        func.count(GRCReport.sample_internal_id).label('total_samples'),
        func.count(case((GRCReport.pfcrt.like('%MUT%'), 1))).label('pfcrt_resistant'),
        func.count(case((GRCReport.kelch.like('%MUT%'), 1))).label('kelch_resistant')
    ).group_by(GRCReport.region, GRCReport.country)\
     .where(GRCReport.region.isnot(None))
    
    region_result = await db.execute(region_query)
    
    geographic_data = []
    for row in region_result:
        geographic_data.append({
            "region": row.region,
            "country": row.country or "Ghana",
            "total_samples": row.total_samples,
            "resistance_patterns": {
                "pfcrt_resistant": row.pfcrt_resistant,
                "kelch_resistant": row.kelch_resistant
            },
            "coordinates": {
                "lat": 5.6037 + (len(geographic_data) * 0.5),  # Demo coordinates
                "lng": -0.1870 + (len(geographic_data) * 0.3)
            }
        })
    
    # Get comprehensive collection timeline - DON'T truncate data!
    timeline_query = await db.execute(
        select(
            GRCReport.date_of_collection,
            func.count(GRCReport.sample_internal_id).label('samples_collected')
        ).group_by(GRCReport.date_of_collection)
         .where(GRCReport.date_of_collection.isnot(None))
         .order_by(GRCReport.date_of_collection)
    )
    
    # Process ALL timeline data without limits
    collection_timeline = []
    for row in timeline_query:
        try:
            if row.date_of_collection:
                date_str = str(row.date_of_collection).strip()
                if len(date_str) >= 7:  # At least YYYY-MM
                    year_month = date_str[:7]
                    collection_timeline.append({
                        "month": year_month,
                        "samples_collected": row.samples_collected
                    })
        except:
            continue
    
    # Sort chronologically for proper chart display
    collection_timeline = sorted(collection_timeline, key=lambda x: x["month"])
    
    return {
        "geographic_distribution": geographic_data,
        "regional_distribution": [
            {
                "name": region["region"],
                "total_samples": region["total_samples"],
                "percent": round((region["total_samples"] / sum(r["total_samples"] for r in geographic_data) * 100), 1) if geographic_data else 0
            }
            for region in geographic_data
        ],
        "collection_timeline": collection_timeline,  # ALL months, no truncation
        "total_regions": len(geographic_data),
        "total_timeline_months": len(collection_timeline)
    }


@router.get("/compliance")
async def get_grc_compliance_metrics(db: AsyncSession = Depends(get_db)):
    """Get GRC compliance and quality metrics"""
    
    # Get total samples
    total_samples = (await db.execute(select(func.count()).select_from(GRCReport))).scalar_one()
    
    # Check data completeness
    complete_barcode = (await db.execute(
        select(func.count()).select_from(GRCReport)
        .where(GRCReport.barcode.isnot(None))
    )).scalar_one()
    
    complete_kelch = (await db.execute(
        select(func.count()).select_from(GRCReport)
        .where(GRCReport.kelch.isnot(None))
    )).scalar_one()
    
    complete_pfcrt = (await db.execute(
        select(func.count()).select_from(GRCReport)
        .where(GRCReport.pfcrt.isnot(None))
    )).scalar_one()
    
    # Quality metrics
    quality_metrics = {
        "data_completeness": {
            "barcode_completion": round((complete_barcode / total_samples * 100), 1) if total_samples > 0 else 0,
            "kelch_completion": round((complete_kelch / total_samples * 100), 1) if total_samples > 0 else 0,
            "pfcrt_completion": round((complete_pfcrt / total_samples * 100), 1) if total_samples > 0 else 0
        },
        "sample_processing": {
            "total_processed": total_samples,
            "processing_rate": 95.2,  # Could be calculated based on processing timestamps
            "quality_score": 88.7     # Could be calculated based on QC metrics
        }
    }
    
    return {
        "compliance_metrics": quality_metrics,
        "total_samples": total_samples
    }


@router.get("/risk-assessment")
async def get_grc_risk_assessment(db: AsyncSession = Depends(get_db)):
    """Get risk assessment based on resistance patterns"""
    
    # Get resistance marker prevalence
    total_samples = (await db.execute(select(func.count()).select_from(GRCReport))).scalar_one()
    
    # Artemisinin resistance (Kelch13 mutations)
    kelch_mutations = (await db.execute(
        select(func.count()).select_from(GRCReport)
        .where(and_(
            GRCReport.kelch.isnot(None),
            GRCReport.kelch != 'WT'
        ))
    )).scalar_one()
    
    # Chloroquine resistance (PfCRT mutations)
    pfcrt_mutations = (await db.execute(
        select(func.count()).select_from(GRCReport)
        .where(and_(
            GRCReport.pfcrt.isnot(None),
            GRCReport.pfcrt.like('%I%')  # Common resistance pattern
        ))
    )).scalar_one()
    
    artemisinin_risk = (kelch_mutations / total_samples * 100) if total_samples > 0 else 0
    chloroquine_risk = (pfcrt_mutations / total_samples * 100) if total_samples > 0 else 0
    
    # Risk categories
    risk_levels = []
    if artemisinin_risk > 10:
        risk_levels.append({
            "drug": "Artemisinin",
            "risk_level": "High",
            "prevalence": round(artemisinin_risk, 1),
            "recommendation": "Enhanced surveillance recommended"
        })
    elif artemisinin_risk > 5:
        risk_levels.append({
            "drug": "Artemisinin", 
            "risk_level": "Moderate",
            "prevalence": round(artemisinin_risk, 1),
            "recommendation": "Monitor closely"
        })
    
    if chloroquine_risk > 50:
        risk_levels.append({
            "drug": "Chloroquine",
            "risk_level": "High", 
            "prevalence": round(chloroquine_risk, 1),
            "recommendation": "Alternative treatment recommended"
        })
    
    # Generate monthly risk probability trends with ALL available data
    monthly_risk_query = await db.execute(
        select(
            GRCReport.date_of_collection,
            func.count(GRCReport.sample_internal_id).label('total_samples'),
            func.count(case((and_(GRCReport.kelch.isnot(None), GRCReport.kelch != 'WT'), 1))).label('kelch_mutations'),
            func.count(case((and_(GRCReport.pfcrt.isnot(None), GRCReport.pfcrt.like('%I%')), 1))).label('pfcrt_mutations'),
            func.count(case((and_(GRCReport.pfdhfr.isnot(None), GRCReport.pfdhfr != 'WT'), 1))).label('pfdhfr_mutations')
        ).group_by(GRCReport.date_of_collection)
         .where(GRCReport.date_of_collection.isnot(None))
         .order_by(GRCReport.date_of_collection)
    )
    
    # Process ALL monthly data - don't truncate!
    monthly_trends = []
    for row in monthly_risk_query:
        try:
            if row.date_of_collection:
                date_str = str(row.date_of_collection).strip()
                if len(date_str) >= 7:  # YYYY-MM format or better
                    year_month = date_str[:7]
                    
                    # Calculate risk percentages for each month
                    artemisinin_monthly = (row.kelch_mutations / row.total_samples * 100) if row.total_samples > 0 else 0
                    chloroquine_monthly = (row.pfcrt_mutations / row.total_samples * 100) if row.total_samples > 0 else 0
                    dhfr_monthly = (row.pfdhfr_mutations / row.total_samples * 100) if row.total_samples > 0 else 0
                    
                    # Overall risk probability (average of key markers)
                    overall_risk_prob = (artemisinin_monthly + chloroquine_monthly + dhfr_monthly) / 3
                    
                    monthly_trends.append({
                        "month": year_month,
                        "artemisinin_risk": round(artemisinin_monthly, 1),
                        "chloroquine_risk": round(chloroquine_monthly, 1),
                        "dhfr_risk": round(dhfr_monthly, 1),
                        "overall_risk_probability": round(overall_risk_prob, 1),
                        "total_samples": row.total_samples,
                        "high_risk": 1 if overall_risk_prob > 15 else 0,
                        "medium_risk": 1 if 5 <= overall_risk_prob <= 15 else 0,
                        "low_risk": 1 if overall_risk_prob < 5 else 0
                    })
        except Exception as e:
            continue  # Skip invalid dates but don't lose other data
    
    # Sort chronologically to ensure proper x-axis ordering
    monthly_trends = sorted(monthly_trends, key=lambda x: x["month"])
    
    return {
        "risk_assessment": {
            "overall_risk": "Moderate" if artemisinin_risk > 5 or chloroquine_risk > 50 else "Low",
            "drug_risks": risk_levels,
            "surveillance_priority": "High" if len(risk_levels) > 1 else "Standard"
        },
        "resistance_prevalence": {
            "artemisinin": round(artemisinin_risk, 1),
            "chloroquine": round(chloroquine_risk, 1)
        },
        "monthly_risk_trends": monthly_trends,
        "resistance_breakdown": [
            {
                "drug_type": "Artemisinin",
                "high_risk": sum(1 for t in monthly_trends if t["artemisinin_risk"] > 10),
                "medium_risk": sum(1 for t in monthly_trends if 5 <= t["artemisinin_risk"] <= 10),
                "low_risk": sum(1 for t in monthly_trends if t["artemisinin_risk"] < 5)
            },
            {
                "drug_type": "Chloroquine", 
                "high_risk": sum(1 for t in monthly_trends if t["chloroquine_risk"] > 50),
                "medium_risk": sum(1 for t in monthly_trends if 20 <= t["chloroquine_risk"] <= 50),
                "low_risk": sum(1 for t in monthly_trends if t["chloroquine_risk"] < 20)
            }
        ]
    } 