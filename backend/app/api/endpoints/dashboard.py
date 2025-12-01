from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, case, extract, text
from typing import Optional
from datetime import datetime, timedelta

from app.core.database import get_db
from app.models.parasite import ParasiteData
from app.models.vector import VectorData
from app.models.grc import GRCReport

router = APIRouter()


@router.get("/overview")
async def get_dashboard_overview(db: AsyncSession = Depends(get_db)):
    """Get main dashboard overview with key metrics"""
    
    # Count totals
    total_parasite = (await db.execute(select(func.count()).select_from(ParasiteData))).scalar_one()
    total_vector = (await db.execute(select(func.count()).select_from(VectorData))).scalar_one()
    total_grc = (await db.execute(select(func.count()).select_from(GRCReport))).scalar_one()
    
    # Get positive parasites (assuming non-null pspecies means positive)
    positive_parasites = (await db.execute(
        select(func.count()).select_from(ParasiteData).where(ParasiteData.pspecies.isnot(None))
    )).scalar_one()
    
    # Calculate positivity rate
    positivity_rate = (positive_parasites / total_parasite * 100) if total_parasite > 0 else 0
    
    # Get unique regions
    unique_regions_parasite = (await db.execute(
        select(func.count(func.distinct(ParasiteData.region))).where(ParasiteData.region.isnot(None))
    )).scalar_one()
    
    unique_regions_vector = (await db.execute(
        select(func.count(func.distinct(VectorData.region))).where(VectorData.region.isnot(None))
    )).scalar_one()
    
    total_regions = max(unique_regions_parasite, unique_regions_vector)
    
    return {
        "totals": {
            "parasite_samples": total_parasite,
            "vector_samples": total_vector,
            "grc_reports": total_grc,
            "all_samples": total_parasite + total_vector + total_grc,
        },
        "metrics": {
            "positivity_rate": round(positivity_rate, 2),
            "total_regions": total_regions,
            "positive_samples": positive_parasites
        }
    }


@router.get("/geographic")
async def get_geographic_data(db: AsyncSession = Depends(get_db)):
    """Get geographic distribution for mapping"""
    
    # Get parasite data by region
    parasite_regions = await db.execute(
        select(
            ParasiteData.region,
            func.count(ParasiteData.sample_id).label('total_samples'),
            func.count(case((ParasiteData.pspecies.isnot(None), 1))).label('positive_samples')
        ).group_by(ParasiteData.region).where(ParasiteData.region.isnot(None))
    )
    
    # Get vector data by region
    vector_regions = await db.execute(
        select(
            VectorData.region,
            func.count(VectorData.specimen_id).label('vector_samples')
        ).group_by(VectorData.region).where(VectorData.region.isnot(None))
    )
    
    # Combine data by region
    parasite_by_region = {row.region: {"total": row.total_samples, "positive": row.positive_samples} for row in parasite_regions}
    vector_by_region = {row.region: row.vector_samples for row in vector_regions}
    
    # Ghana regions with approximate coordinates (for surveillance map)
    ghana_regions = {
        "Greater Accra": {"lat": 5.6037, "lng": -0.1870},
        "Ashanti": {"lat": 6.6885, "lng": -1.6244},
        "Western": {"lat": 4.8845, "lng": -1.7554},
        "Central": {"lat": 5.1057, "lng": -1.2461},
        "Eastern": {"lat": 6.0898, "lng": -0.2590},
        "Volta": {"lat": 6.6112, "lng": 0.4720},
        "Northern": {"lat": 9.4034, "lng": -0.8424},
        "Upper East": {"lat": 10.7856, "lng": -0.8513},
        "Upper West": {"lat": 10.0601, "lng": -2.5057},
        "Brong-Ahafo": {"lat": 7.5939, "lng": -1.9387},
        "Oti": {"lat": 8.1344, "lng": 0.4779},
        "Savannah": {"lat": 9.0753, "lng": -1.9784}
    }
    
    surveillance_sites = []
    for region, coords in ghana_regions.items():
        parasite_data = parasite_by_region.get(region, {"total": 0, "positive": 0})
        vector_data = vector_by_region.get(region, 0)
        
        if parasite_data["total"] > 0 or vector_data > 0:
            surveillance_sites.append({
                "id": region.lower().replace(" ", "_"),
                "name": f"{region} Surveillance Site",
                "lat": coords["lat"],
                "lng": coords["lng"],
                "type": "surveillance",
                "data": {
                    "parasite_samples": parasite_data["total"],
                    "positive_samples": parasite_data["positive"],
                    "vector_samples": vector_data
                }
            })
    
    return {
        "surveillance_sites": surveillance_sites,
        "regional_summary": [
            {
                "region": region,
                "parasite_samples": data["total"],
                "positive_samples": data["positive"],
                "vector_samples": vector_by_region.get(region, 0)
            }
            for region, data in parasite_by_region.items()
        ]
    }


@router.get("/analytics")
async def get_dashboard_analytics(db: AsyncSession = Depends(get_db)):
    """Get comprehensive analytics for dashboard charts"""
    
    # Parasite species distribution
    parasite_species = await db.execute(
        select(
            ParasiteData.pspecies,
            func.count(ParasiteData.sample_id).label('count')
        ).group_by(ParasiteData.pspecies).where(ParasiteData.pspecies.isnot(None))
    )
    
    species_data = [{"name": row.pspecies, "value": row.count} for row in parasite_species]
    
    # Age distribution from parasite data
    age_distribution = await db.execute(
        select(
            case(
                (ParasiteData.pat_age < 10, "0-10"),
                (ParasiteData.pat_age < 20, "11-20"),
                (ParasiteData.pat_age < 30, "21-30"),
                (ParasiteData.pat_age < 40, "31-40"),
                (ParasiteData.pat_age < 50, "41-50"),
                else_="50+"
            ).label('age_group'),
            func.count(ParasiteData.sample_id).label('count')
        ).group_by('age_group').where(ParasiteData.pat_age.isnot(None))
    )
    
    age_data = [{"ageGroup": row.age_group, "count": row.count} for row in age_distribution]
    
    # Gender distribution
    gender_distribution = await db.execute(
        select(
            ParasiteData.gender,
            func.count(ParasiteData.sample_id).label('count')
        ).group_by(ParasiteData.gender).where(ParasiteData.gender.isnot(None))
    )
    
    gender_data = [{"name": row.gender, "value": row.count} for row in gender_distribution]
    
    # Ethnicity distribution
    ethnicity_distribution = await db.execute(
        select(
            ParasiteData.ethnicity,
            func.count(ParasiteData.sample_id).label('count')
        ).group_by(ParasiteData.ethnicity).where(ParasiteData.ethnicity.isnot(None))
    )
    
    ethnicity_data = [{"name": row.ethnicity, "value": row.count} for row in ethnicity_distribution]
    
    # Phase distribution
    phase_distribution = await db.execute(
        select(
            ParasiteData.phase,
            func.count(ParasiteData.sample_id).label('count')
        ).group_by(ParasiteData.phase).where(ParasiteData.phase.isnot(None))
    )
    
    phase_data = [{"name": f"Phase {row.phase}", "value": row.count} for row in phase_distribution]
    
    # Vector species distribution
    vector_species = await db.execute(
        select(
            VectorData.species,
            func.count(VectorData.specimen_id).label('count')
        ).group_by(VectorData.species).where(VectorData.species.isnot(None))
    )
    
    vector_species_data = [{"name": row.species, "value": row.count} for row in vector_species]
    
    return {
        "parasite_species": species_data,
        "age_distribution": age_data,
        "gender_distribution": gender_data,
        "ethnicity_distribution": ethnicity_data,
        "phase_distribution": phase_data,
        "vector_species": vector_species_data
    }


@router.get("/time-series")
async def get_time_series_data(
    db: AsyncSession = Depends(get_db),
    period: str = Query("monthly", description="Time period: daily, weekly, monthly")
):
    """Get time-series data for trend analysis"""
    
    # Note: Since your data uses string dates, this is a simplified implementation
    # In production, you'd want proper datetime fields
    
    # Get collection sites data over time (using collection_site as proxy for time periods)
    parasite_time_series = await db.execute(
        select(
            ParasiteData.collection_site,
            func.count(ParasiteData.sample_id).label('total_samples'),
            func.count(case((ParasiteData.pspecies.isnot(None), 1))).label('positive_samples')
        ).group_by(ParasiteData.collection_site).where(ParasiteData.collection_site.isnot(None))
    )
    
    # Create monthly-like data structure
    monthly_data = []
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    
    time_data = list(parasite_time_series)
    for i, month in enumerate(months[:len(time_data)]):
        if i < len(time_data):
            row = time_data[i]
            monthly_data.append({
                "month": month,
                "samples": row.total_samples,
                "positive": row.positive_samples
            })
    
    return {
        "monthly_trends": monthly_data,
        "period": period
    }


@router.get("/drug-resistance-summary")
async def get_drug_resistance_summary(db: AsyncSession = Depends(get_db)):
    """Get drug resistance summary from GRC data"""
    
    # Get total GRC samples
    total_grc = (await db.execute(select(func.count()).select_from(GRCReport))).scalar_one()
    
    if total_grc == 0:
        return {"total_samples": 0, "resistance_markers": {}}
    
    # Get resistance marker prevalence
    resistance_summary = {}
    
    # PfCRT resistance
    pfcrt_resistant = (await db.execute(
        select(func.count()).select_from(GRCReport).where(
            and_(
                GRCReport.pfcrt.isnot(None),
                GRCReport.pfcrt != "WT"  # Assuming WT means wild-type/sensitive
            )
        )
    )).scalar_one()
    
    # PfDHFR resistance
    pfdhfr_resistant = (await db.execute(
        select(func.count()).select_from(GRCReport).where(
            and_(
                GRCReport.pfdhfr.isnot(None),
                GRCReport.pfdhfr != "WT"
            )
        )
    )).scalar_one()
    
    # Kelch13 resistance (artemisinin resistance)
    kelch_resistant = (await db.execute(
        select(func.count()).select_from(GRCReport).where(
            and_(
                GRCReport.kelch.isnot(None),
                GRCReport.kelch != "WT"
            )
        )
    )).scalar_one()
    
    resistance_summary = {
        "chloroquine_resistance": {
            "resistant_samples": pfcrt_resistant,
            "percentage": round((pfcrt_resistant / total_grc) * 100, 2)
        },
        "sulfadoxine_resistance": {
            "resistant_samples": pfdhfr_resistant,
            "percentage": round((pfdhfr_resistant / total_grc) * 100, 2)
        },
        "artemisinin_resistance": {
            "resistant_samples": kelch_resistant,
            "percentage": round((kelch_resistant / total_grc) * 100, 2)
        }
    }
    
    return {
        "total_samples": total_grc,
        "resistance_markers": resistance_summary
    }


# Database initialization and sample data endpoints removed as requested


@router.get("/active-sites")
async def get_active_sites(db: AsyncSession = Depends(get_db)):
    """Get active research/collection sites with sample counts"""
    
    try:
        # Get collection sites from parasite data
        parasite_sites = await db.execute(
            select(
                ParasiteData.collection_site.label('site_name'),
                ParasiteData.region,
                func.count(ParasiteData.sample_id).label('sample_count'),
                func.count(case((ParasiteData.pspecies.isnot(None), 1))).label('positive_samples')
            ).group_by(ParasiteData.collection_site, ParasiteData.region)
            .where(ParasiteData.collection_site.isnot(None))
        )
        
        # Get collection sites from vector data  
        vector_sites = await db.execute(
            select(
                VectorData.collection_location.label('site_name'),
                VectorData.region,
                func.count(VectorData.specimen_id).label('sample_count')
            ).group_by(VectorData.collection_location, VectorData.region)
            .where(VectorData.collection_location.isnot(None))
        )
        
        # Combine and format sites
        sites = []
        for row in parasite_sites:
            sites.append({
                "name": row.site_name,
                "location": row.region or "Unknown Region",
                "samples": row.sample_count,
                "positive_samples": row.positive_samples,
                "type": "parasite"
            })
            
        for row in vector_sites:
            sites.append({
                "name": row.site_name,
                "location": row.region or "Unknown Region", 
                "samples": row.sample_count,
                "positive_samples": 0,
                "type": "vector"
            })
        
        # Sort by sample count
        sites.sort(key=lambda x: x['samples'], reverse=True)
        
        return {
            "sites": sites[:10],  # Top 10 sites
            "total_sites": len(sites)
        }
        
    except Exception as e:
        return {
            "error": f"Failed to fetch active sites: {str(e)}",
            "sites": [],
            "total_sites": 0
        }


@router.get("/researchers") 
async def get_researchers(db: AsyncSession = Depends(get_db)):
    """Get research team information"""
    
    # For now, return static data, but this could be from a researchers table
    researchers = [
        {
            "name": "Dr. Lucas Amenga-Etego",
            "role": "Principal Investigator", 
            "specialization": "Malaria Genomics",
            "email": "lamenga-etego@noguchi.ug.edu.gh",
            "institution": "NMIMR"
        },
        {
            "name": "Prof. Gordon Awandare",
            "role": "Director/Co Principal Investigator",
            "specialization": "Parasitology", 
            "email": "gawandare@noguchi.ug.edu.gh",
            "institution": "NMIMR"
        },
        {
            "name": "Dr. Isaiah Debrah",
            "role": "PostDoc Fellow",
            "specialization": "Vector Biology",
            "email": "idebrah@noguchi.ug.edu.gh", 
            "institution": "NMIMR"
        }
    ]
    
    return {
        "researchers": researchers,
        "total_researchers": len(researchers)
    }


@router.get("/kpis")
async def get_key_performance_indicators(db: AsyncSession = Depends(get_db)):
    """Get key performance indicators for surveillance dashboard"""
    
    # Sample collection metrics
    total_samples = (await db.execute(
        select(func.count()).select_from(ParasiteData)
    )).scalar_one()
    
    positive_samples = (await db.execute(
        select(func.count()).select_from(ParasiteData).where(ParasiteData.pspecies.isnot(None))
    )).scalar_one()
    
    # Geographic coverage
    regions_covered = (await db.execute(
        select(func.count(func.distinct(ParasiteData.region))).where(ParasiteData.region.isnot(None))
    )).scalar_one()
    
    # Data quality metrics
    complete_records = (await db.execute(
        select(func.count()).select_from(ParasiteData).where(
            and_(
                ParasiteData.sample_id.isnot(None),
                ParasiteData.region.isnot(None),
                ParasiteData.collection_site.isnot(None)
            )
        )
    )).scalar_one()
    
    data_completeness = (complete_records / total_samples * 100) if total_samples > 0 else 0
    
    # Vector surveillance metrics
    total_vectors = (await db.execute(
        select(func.count()).select_from(VectorData)
    )).scalar_one()
    
    return {
        "sample_collection": {
            "total_samples": total_samples,
            "positive_samples": positive_samples,
            "positivity_rate": round((positive_samples / total_samples * 100), 2) if total_samples > 0 else 0
        },
        "geographic_coverage": {
            "regions_covered": regions_covered,
            "coverage_percentage": round((regions_covered / 16 * 100), 2)  # Ghana has 16 regions
        },
        "data_quality": {
            "completeness_percentage": round(data_completeness, 2),
            "complete_records": complete_records,
            "total_records": total_samples
        },
        "vector_surveillance": {
            "total_vectors": total_vectors,
            "active_sites": regions_covered  # Approximate
        }
    }


@router.get("/settings/user")
async def get_user_settings():
    """Get user preferences and settings"""
    
    # In real implementation, this would fetch from user database
    user_settings = {
        "notifications": {
            "email_reports": True,
            "sms_alerts": False,
            "dashboard_updates": True
        },
        "display": {
            "theme": "light",
            "language": "en",
            "timezone": "GMT",
            "date_format": "DD/MM/YYYY"
        },
        "dashboard": {
            "default_view": "main",
            "auto_refresh": True,
            "refresh_interval": 300  # seconds
        }
    }
    
    return {
        "user_settings": user_settings,
        "last_updated": "2024-10-01T10:00:00Z"
    }


@router.get("/settings/system")
async def get_system_settings():
    """Get system configuration settings"""
    
    # In real implementation, this would fetch from system config
    system_settings = {
        "database": {
            "status": "connected",
            "last_backup": "2024-10-01T02:00:00Z",
            "storage_used": "245 MB"
        },
        "api": {
            "version": "1.0.0",
            "rate_limit": "1000/hour",
            "uptime": "99.9%"
        },
        "security": {
            "ssl_enabled": True,
            "last_security_scan": "2024-09-28T15:30:00Z",
            "authentication": "enabled"
        }
    }
    
    return {
        "system_settings": system_settings,
        "status": "operational"
    }


@router.get("/geographic-comprehensive")
async def get_comprehensive_geographic_data(db: AsyncSession = Depends(get_db)):
    """Get comprehensive geographic distribution exposing ALL database regions and sites"""
    
    # Get ALL parasite data by region and collection site
    parasite_detailed = await db.execute(
        select(
            ParasiteData.region,
            ParasiteData.collection_site,
            ParasiteData.locality,
            func.count(ParasiteData.sample_id).label('parasite_samples'),
            func.count(case((and_(ParasiteData.pspecies.isnot(None), ParasiteData.pspecies != 'Negative', ParasiteData.pspecies != ''), 1))).label('positive_samples')
        ).group_by(ParasiteData.region, ParasiteData.collection_site, ParasiteData.locality)
         .where(ParasiteData.region.isnot(None))
         .order_by(func.count(ParasiteData.sample_id).desc())
    )
    
    # Get ALL vector data by region and location
    vector_detailed = await db.execute(
        select(
            VectorData.region,
            VectorData.collection_location,
            func.count(VectorData.specimen_id).label('vector_samples')
        ).group_by(VectorData.region, VectorData.collection_location)
         .where(VectorData.region.isnot(None))
         .order_by(func.count(VectorData.specimen_id).desc())
    )
    
    # Get ALL GRC data by region and location
    grc_detailed = await db.execute(
        select(
            GRCReport.region,
            GRCReport.location,
            func.count(GRCReport.sample_internal_id).label('grc_samples')
        ).group_by(GRCReport.region, GRCReport.location)
         .where(GRCReport.region.isnot(None))
         .order_by(func.count(GRCReport.sample_internal_id).desc())
    )
    
    # Build comprehensive surveillance sites from ALL database data
    surveillance_sites = []
    regional_summary = {}
    
    # Process ALL parasite collection sites
    for row in parasite_detailed:
        region = row.region
        site = row.collection_site or "Unknown Site"
        
        site_data = {
            "id": f"parasite_{region}_{site}".lower().replace(" ", "_").replace(",", ""),
            "name": site,
            "region": region,
            "locality": row.locality,
            "parasite_samples": row.parasite_samples,
            "positive_samples": row.positive_samples,
            "vector_samples": 0,
            "grc_samples": 0,
            "total_samples": row.parasite_samples,
            "data_types": ["parasite"]
        }
        surveillance_sites.append(site_data)
        
        # Update regional summary
        if region not in regional_summary:
            regional_summary[region] = {
                "region": region,
                "parasite_samples": 0,
                "vector_samples": 0,
                "grc_samples": 0,
                "positive_samples": 0,
                "total_samples": 0,
                "sites_count": 0
            }
        
        regional_summary[region]["parasite_samples"] += row.parasite_samples
        regional_summary[region]["positive_samples"] += row.positive_samples
        regional_summary[region]["total_samples"] += row.parasite_samples
        regional_summary[region]["sites_count"] += 1
    
    # Process ALL vector collection sites
    for row in vector_detailed:
        region = row.region
        site = row.collection_location or "Unknown Site"
        
        # Check if we already have this site from parasite data
        existing_site = next((s for s in surveillance_sites if s["region"] == region and s["name"] == site), None)
        
        if existing_site:
            existing_site["vector_samples"] = row.vector_samples
            existing_site["total_samples"] += row.vector_samples
            existing_site["data_types"].append("vector")
        else:
            site_data = {
                "id": f"vector_{region}_{site}".lower().replace(" ", "_").replace(",", ""),
                "name": site,
                "region": region,
                "locality": None,
                "parasite_samples": 0,
                "positive_samples": 0,
                "vector_samples": row.vector_samples,
                "grc_samples": 0,
                "total_samples": row.vector_samples,
                "data_types": ["vector"]
            }
            surveillance_sites.append(site_data)
        
        # Update regional summary
        if region not in regional_summary:
            regional_summary[region] = {
                "region": region,
                "parasite_samples": 0,
                "vector_samples": 0,
                "grc_samples": 0,
                "positive_samples": 0,
                "total_samples": 0,
                "sites_count": 0
            }
        
        regional_summary[region]["vector_samples"] += row.vector_samples
        regional_summary[region]["total_samples"] += row.vector_samples
        if not existing_site:
            regional_summary[region]["sites_count"] += 1
    
    # Process ALL GRC sites
    for row in grc_detailed:
        region = row.region
        site = row.location or "Unknown Site"
        
        existing_site = next((s for s in surveillance_sites if s["region"] == region and s["name"] == site), None)
        
        if existing_site:
            existing_site["grc_samples"] = row.grc_samples
            existing_site["total_samples"] += row.grc_samples
            existing_site["data_types"].append("grc")
        else:
            site_data = {
                "id": f"grc_{region}_{site}".lower().replace(" ", "_").replace(",", ""),
                "name": site,
                "region": region,
                "locality": None,
                "parasite_samples": 0,
                "positive_samples": 0,
                "vector_samples": 0,
                "grc_samples": row.grc_samples,
                "total_samples": row.grc_samples,
                "data_types": ["grc"]
            }
            surveillance_sites.append(site_data)
        
        if region not in regional_summary:
            regional_summary[region] = {
                "region": region,
                "parasite_samples": 0,
                "vector_samples": 0,
                "grc_samples": 0,
                "positive_samples": 0,
                "total_samples": 0,
                "sites_count": 0
            }
        
        regional_summary[region]["grc_samples"] += row.grc_samples
        regional_summary[region]["total_samples"] += row.grc_samples
        if not existing_site:
            regional_summary[region]["sites_count"] += 1
    
    return {
        "surveillance_sites": surveillance_sites,
        "regional_summary": list(regional_summary.values()),
        "total_sites": len(surveillance_sites),
        "total_regions": len(regional_summary)
    }


@router.get("/time-series")
async def get_time_series_data(db: AsyncSession = Depends(get_db)):
    """Get comprehensive time series data with proper date parsing and ordering"""
    
    # Get parasite data with proper date parsing
    parasite_temporal = await db.execute(
        select(
            ParasiteData.vdate,
            ParasiteData.region,
            func.count(ParasiteData.sample_id).label('total_samples'),
            func.count(case((and_(ParasiteData.pspecies.isnot(None), ParasiteData.pspecies != 'Negative', ParasiteData.pspecies != ''), 1))).label('positive_samples')
        ).group_by(ParasiteData.vdate, ParasiteData.region)
         .where(ParasiteData.vdate.isnot(None))
         .order_by(ParasiteData.vdate)
    )
    
    # Get vector data with proper date parsing
    vector_temporal = await db.execute(
        select(
            VectorData.collection_date,
            VectorData.region,
            func.count(VectorData.specimen_id).label('vector_samples')
        ).group_by(VectorData.collection_date, VectorData.region)
         .where(VectorData.collection_date.isnot(None))
         .order_by(VectorData.collection_date)
    )
    
    # Get GRC data with proper date parsing
    grc_temporal = await db.execute(
        select(
            GRCReport.date_of_collection,
            GRCReport.region,
            func.count(GRCReport.sample_internal_id).label('grc_samples')
        ).group_by(GRCReport.date_of_collection, GRCReport.region)
         .where(GRCReport.date_of_collection.isnot(None))
         .order_by(GRCReport.date_of_collection)
    )
    
    # Process temporal data with proper date handling
    monthly_data = {}
    regional_trends = {}
    
    # Process parasite temporal data
    for row in parasite_temporal:
        try:
            # Try to parse the date string
            if row.vdate:
                # Handle various date formats that might be in the database
                date_str = str(row.vdate).strip()
                if len(date_str) >= 7:  # At least YYYY-MM format
                    year_month = date_str[:7]  # Take first 7 characters (YYYY-MM)
                    
                    if year_month not in monthly_data:
                        monthly_data[year_month] = {
                            "period": year_month,
                            "parasite_samples": 0,
                            "positive_samples": 0,
                            "vector_samples": 0,
                            "grc_samples": 0
                        }
                    
                    monthly_data[year_month]["parasite_samples"] += row.total_samples
                    monthly_data[year_month]["positive_samples"] += row.positive_samples
                    
                    # Regional trends
                    region = row.region or "Unknown"
                    if region not in regional_trends:
                        regional_trends[region] = {}
                    if year_month not in regional_trends[region]:
                        regional_trends[region][year_month] = {
                            "period": year_month,
                            "parasite_samples": 0,
                            "positive_samples": 0,
                            "vector_samples": 0,
                            "grc_samples": 0
                        }
                    
                    regional_trends[region][year_month]["parasite_samples"] += row.total_samples
                    regional_trends[region][year_month]["positive_samples"] += row.positive_samples
        except:
            continue  # Skip invalid dates
    
    # Process vector temporal data
    for row in vector_temporal:
        try:
            if row.collection_date:
                date_str = str(row.collection_date).strip()
                if len(date_str) >= 7:
                    year_month = date_str[:7]
                    
                    if year_month not in monthly_data:
                        monthly_data[year_month] = {
                            "period": year_month,
                            "parasite_samples": 0,
                            "positive_samples": 0,
                            "vector_samples": 0,
                            "grc_samples": 0
                        }
                    
                    monthly_data[year_month]["vector_samples"] += row.vector_samples
                    
                    # Regional trends
                    region = row.region or "Unknown"
                    if region not in regional_trends:
                        regional_trends[region] = {}
                    if year_month not in regional_trends[region]:
                        regional_trends[region][year_month] = {
                            "period": year_month,
                            "parasite_samples": 0,
                            "positive_samples": 0,
                            "vector_samples": 0,
                            "grc_samples": 0
                        }
                    
                    regional_trends[region][year_month]["vector_samples"] += row.vector_samples
        except:
            continue
    
    # Process GRC temporal data
    for row in grc_temporal:
        try:
            if row.date_of_collection:
                date_str = str(row.date_of_collection).strip()
                if len(date_str) >= 7:
                    year_month = date_str[:7]
                    
                    if year_month not in monthly_data:
                        monthly_data[year_month] = {
                            "period": year_month,
                            "parasite_samples": 0,
                            "positive_samples": 0,
                            "vector_samples": 0,
                            "grc_samples": 0
                        }
                    
                    monthly_data[year_month]["grc_samples"] += row.grc_samples
                    
                    # Regional trends
                    region = row.region or "Unknown"
                    if region not in regional_trends:
                        regional_trends[region] = {}
                    if year_month not in regional_trends[region]:
                        regional_trends[region][year_month] = {
                            "period": year_month,
                            "parasite_samples": 0,
                            "positive_samples": 0,
                            "vector_samples": 0,
                            "grc_samples": 0
                        }
                    
                    regional_trends[region][year_month]["grc_samples"] += row.grc_samples
        except:
            continue
    
    # Sort monthly data chronologically
    sorted_monthly = sorted(monthly_data.values(), key=lambda x: x["period"])
    
    # Format regional trends
    formatted_regional_trends = {}
    for region, periods in regional_trends.items():
        formatted_regional_trends[region] = sorted(periods.values(), key=lambda x: x["period"])
    
    return {
        "monthly_trends": sorted_monthly,
        "regional_trends": formatted_regional_trends,
        "total_periods": len(sorted_monthly),
        "regions_with_data": list(formatted_regional_trends.keys())
    }


@router.get("/regional-distribution")
async def get_regional_sample_distribution(db: AsyncSession = Depends(get_db)):
    """Get comprehensive regional sample distribution across all data types"""
    
    # Get regional distribution from parasite data
    parasite_regional = await db.execute(
        select(
            ParasiteData.region,
            func.count(ParasiteData.sample_id).label('parasite_samples'),
            func.count(case((and_(ParasiteData.pspecies.isnot(None), ParasiteData.pspecies != 'Negative', ParasiteData.pspecies != ''), 1))).label('positive_samples')
        ).group_by(ParasiteData.region)
         .where(ParasiteData.region.isnot(None))
    )
    
    # Get regional distribution from vector data  
    vector_regional = await db.execute(
        select(
            VectorData.region,
            func.count(VectorData.specimen_id).label('vector_samples')
        ).group_by(VectorData.region)
         .where(VectorData.region.isnot(None))
    )
    
    # Get regional distribution from GRC data
    grc_regional = await db.execute(
        select(
            GRCReport.region,
            func.count(GRCReport.sample_internal_id).label('grc_samples')
        ).group_by(GRCReport.region)
         .where(GRCReport.region.isnot(None))
    )
    
    # Combine all regional data
    regional_data = {}
    
    # Process parasite data
    for row in parasite_regional:
        region = row.region
        regional_data[region] = {
            "region": region,
            "parasite": row.parasite_samples,
            "positive": row.positive_samples,
            "vector": 0,
            "grc": 0,
            "total": row.parasite_samples
        }
    
    # Process vector data
    for row in vector_regional:
        region = row.region
        if region in regional_data:
            regional_data[region]["vector"] = row.vector_samples
            regional_data[region]["total"] += row.vector_samples
        else:
            regional_data[region] = {
                "region": region,
                "parasite": 0,
                "positive": 0,
                "vector": row.vector_samples,
                "grc": 0,
                "total": row.vector_samples
            }
    
    # Process GRC data
    for row in grc_regional:
        region = row.region
        if region in regional_data:
            regional_data[region]["grc"] = row.grc_samples
            regional_data[region]["total"] += row.grc_samples
        else:
            regional_data[region] = {
                "region": region,
                "parasite": 0,
                "positive": 0,
                "vector": 0,
                "grc": row.grc_samples,
                "total": row.grc_samples
            }
    
    # Convert to list and sort by total samples
    regional_list = list(regional_data.values())
    regional_list.sort(key=lambda x: x["total"], reverse=True)
    
    return {
        "regional_distribution": regional_list,
        "total_regions": len(regional_list),
        "summary": {
            "total_parasite": sum(r["parasite"] for r in regional_list),
            "total_vector": sum(r["vector"] for r in regional_list),
            "total_grc": sum(r["grc"] for r in regional_list),
            "total_positive": sum(r["positive"] for r in regional_list)
        }
    }


@router.get("/ethnicity-distribution") 
async def get_ethnicity_distribution(db: AsyncSession = Depends(get_db)):
    """Get ethnicity distribution from parasite sample data"""
    
    # Get ethnicity distribution from parasite data (main source of demographic data)
    ethnicity_data = await db.execute(
        select(
            ParasiteData.ethnicity,
            func.count(ParasiteData.sample_id).label('total_samples'),
            func.count(case((and_(ParasiteData.pspecies.isnot(None), ParasiteData.pspecies != 'Negative', ParasiteData.pspecies != ''), 1))).label('positive_samples')
        ).group_by(ParasiteData.ethnicity)
         .where(and_(ParasiteData.ethnicity.isnot(None), ParasiteData.ethnicity != ''))
         .order_by(func.count(ParasiteData.sample_id).desc())
    )
    
    # Color palette for ethnicity pie chart
    colors = [
        "#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", 
        "#06b6d4", "#84cc16", "#f97316", "#ec4899", "#6366f1"
    ]
    
    ethnicity_list = []
    total_samples = 0
    
    for i, row in enumerate(ethnicity_data):
        ethnicity = row.ethnicity
        samples = row.total_samples
        positive = row.positive_samples
        total_samples += samples
        
        ethnicity_list.append({
            "name": ethnicity,
            "value": samples,
            "positive": positive,
            "color": colors[i % len(colors)],
            "percentage": 0  # Will calculate after getting total
        })
    
    # Calculate percentages
    for item in ethnicity_list:
        item["percentage"] = round((item["value"] / total_samples * 100), 1) if total_samples > 0 else 0
    
    # Also get age group distribution for additional demographic insights
    age_groups_data = await db.execute(
        select(
            case(
                (ParasiteData.pat_age < 5, "0-4"),
                (ParasiteData.pat_age < 15, "5-14"), 
                (ParasiteData.pat_age < 25, "15-24"),
                (ParasiteData.pat_age < 45, "25-44"),
                (ParasiteData.pat_age < 65, "45-64"),
                else_="65+"
            ).label("age_group"),
            func.count(ParasiteData.sample_id).label('count')
        ).group_by("age_group")
         .where(ParasiteData.pat_age.isnot(None))
    )
    
    age_groups = []
    for i, row in enumerate(age_groups_data):
        age_groups.append({
            "name": row.age_group,
            "value": row.count,
            "color": colors[i % len(colors)]
        })
    
    # Gender distribution
    gender_data = await db.execute(
        select(
            ParasiteData.gender,
            func.count(ParasiteData.sample_id).label('count')
        ).group_by(ParasiteData.gender)
         .where(and_(ParasiteData.gender.isnot(None), ParasiteData.gender != ''))
    )
    
    gender_list = []
    for i, row in enumerate(gender_data):
        gender_list.append({
            "name": row.gender,
            "value": row.count,
            "color": colors[i % len(colors)]
        })
    
    return {
        "ethnicity_distribution": ethnicity_list,
        "age_groups": age_groups,
        "gender_distribution": gender_list,
        "total_samples": total_samples,
        "summary": {
            "total_ethnicities": len(ethnicity_list),
            "most_common_ethnicity": ethnicity_list[0]["name"] if ethnicity_list else None,
            "diversity_index": len(ethnicity_list)
        }
    }


@router.get("/monthly-vector-trends")
async def get_monthly_vector_collection_trends(db: AsyncSession = Depends(get_db)):
    """Get monthly vector collection trends with actual database values"""
    
    # Get vector collection data with proper date parsing and monthly aggregation
    vector_monthly_data = await db.execute(
        select(
            VectorData.collection_date,
            VectorData.species,
            VectorData.region,
            func.count(VectorData.specimen_id).label('samples_collected')
        ).group_by(VectorData.collection_date, VectorData.species, VectorData.region)
         .where(VectorData.collection_date.isnot(None))
         .order_by(VectorData.collection_date)
    )
    
    # Process and aggregate by month
    monthly_trends = {}
    species_trends = {}
    regional_trends = {}
    
    for row in vector_monthly_data:
        try:
            if row.collection_date:
                # Parse date and extract year-month
                date_str = str(row.collection_date).strip()
                if len(date_str) >= 7:  # At least YYYY-MM format
                    year_month = date_str[:7]  # Extract YYYY-MM
                    
                    # Monthly aggregation
                    if year_month not in monthly_trends:
                        monthly_trends[year_month] = {
                            "month": year_month,
                            "total_collected": 0,
                            "species_breakdown": {},
                            "regional_breakdown": {}
                        }
                    
                    monthly_trends[year_month]["total_collected"] += row.samples_collected
                    
                    # Species breakdown
                    species = row.species or "Unknown"
                    if species not in monthly_trends[year_month]["species_breakdown"]:
                        monthly_trends[year_month]["species_breakdown"][species] = 0
                    monthly_trends[year_month]["species_breakdown"][species] += row.samples_collected
                    
                    # Regional breakdown
                    region = row.region or "Unknown"
                    if region not in monthly_trends[year_month]["regional_breakdown"]:
                        monthly_trends[year_month]["regional_breakdown"][region] = 0
                    monthly_trends[year_month]["regional_breakdown"][region] += row.samples_collected
                    
                    # Species trends over time
                    if species not in species_trends:
                        species_trends[species] = {}
                    if year_month not in species_trends[species]:
                        species_trends[species][year_month] = 0
                    species_trends[species][year_month] += row.samples_collected
                    
                    # Regional trends over time
                    if region not in regional_trends:
                        regional_trends[region] = {}
                    if year_month not in regional_trends[region]:
                        regional_trends[region][year_month] = 0
                    regional_trends[region][year_month] += row.samples_collected
                    
        except Exception as e:
            continue  # Skip invalid dates
    
    # Sort monthly data chronologically
    sorted_monthly = sorted(monthly_trends.values(), key=lambda x: x["month"])
    
    # Format monthly data for charts (include species data for stacked charts)
    monthly_chart_data = []
    for month_data in sorted_monthly:
        chart_entry = {
            "month": month_data["month"],
            "total": month_data["total_collected"]
        }
        
        # Add top species as separate data keys for stacked bar chart
        species_breakdown = month_data["species_breakdown"]
        sorted_species = sorted(species_breakdown.items(), key=lambda x: x[1], reverse=True)
        
        # Include top 5 species as separate columns
        for i, (species, count) in enumerate(sorted_species[:5]):
            species_key = species.replace(" ", "_").replace(".", "").lower()
            chart_entry[species_key] = count
            
        monthly_chart_data.append(chart_entry)
    
    # Format species trends for line charts
    species_chart_data = {}
    for species, months in species_trends.items():
        species_chart_data[species] = [
            {"month": month, "count": count} 
            for month, count in sorted(months.items())
        ]
    
    # Calculate summary statistics
    total_samples = sum(month["total_collected"] for month in sorted_monthly)
    peak_month = max(sorted_monthly, key=lambda x: x["total_collected"]) if sorted_monthly else None
    
    # Most active regions
    region_totals = {}
    for month_data in sorted_monthly:
        for region, count in month_data["regional_breakdown"].items():
            region_totals[region] = region_totals.get(region, 0) + count
    
    top_regions = sorted(region_totals.items(), key=lambda x: x[1], reverse=True)[:5]
    
    return {
        "monthly_trends": monthly_chart_data,
        "species_trends": species_chart_data,
        "regional_trends": regional_trends,
        "summary": {
            "total_samples_collected": total_samples,
            "total_months_with_data": len(sorted_monthly),
            "peak_collection_month": peak_month["month"] if peak_month else None,
            "peak_collection_count": peak_month["total_collected"] if peak_month else 0,
            "top_collecting_regions": top_regions,
            "species_diversity": len(species_trends)
        },
        "date_range": {
            "earliest_month": sorted_monthly[0]["month"] if sorted_monthly else None,
            "latest_month": sorted_monthly[-1]["month"] if sorted_monthly else None
        }
    } 