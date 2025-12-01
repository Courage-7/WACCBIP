# Ghana Sample Watch Database Schema Design

## Overview

The Ghana Sample Watch database is designed to support comprehensive disease surveillance and public health monitoring, specifically focusing on parasites (like malaria) and disease vectors (like mosquitoes) in Ghana. The schema is built for scalability, data integrity, and compliance with WHO and Ghana Health Service reporting requirements.

## Core Design Principles

### 1. **Hierarchical Geographic Structure**
- **Regions** → **Districts** → **Collection Sites**
- Maps to Ghana's administrative divisions
- Enables geographic aggregation and analysis
- Supports location-based reporting and mapping

### 2. **Sample-Centric Architecture**
- **Collection Events** as the foundation
- **Parasite Samples** and **Vector Samples** linked to events
- **Test Results** and **Analysis** linked to samples
- Maintains complete chain of custody

### 3. **Flexible JSON Fields**
- Used for complex, evolving data structures
- **Genetic data**, **resistance profiles**, **test results**
- Allows schema evolution without migrations
- Supports varied laboratory protocols

### 4. **Comprehensive Audit Trail**
- Every action logged with user, timestamp, IP
- **Before/after** values for data changes
- Supports compliance and data quality requirements
- Essential for GRC (Governance, Risk, Compliance)

### 5. **Role-Based Access Control**
- **User roles** with granular permissions
- **Organization-based** data access
- Supports multi-institutional collaboration
- Field workers, lab technicians, analysts, administrators

## Key Entity Relationships

### **Core Data Flow**
```
Collection Event → Sample → Test Results → Analysis → Reports
```

### **Geographic Hierarchy**
```
Country (Ghana) → Regions → Districts → Collection Sites
```

### **User Management**
```
Organizations → Users → Roles → Permissions
```

## Table Categories

### **1. Core System (Users & Organizations)**
- `users` - Authentication and user profiles
- `user_roles` - Role definitions with permissions
- `organizations` - Institutions (hospitals, labs, NGOs)

### **2. Geographic Data**
- `regions` - Ghana's 10 regions
- `districts` - 254+ districts in Ghana
- `collection_sites` - Specific collection locations

### **3. Sample Collection**
- `collection_events` - Field collection activities
- `parasite_samples` - Blood, stool, tissue samples
- `vector_samples` - Mosquito, other vector samples

### **4. Laboratory Results**
- `parasite_test_results` - Microscopy, RDT, PCR results
- `vector_test_results` - Sporozoite rates, blood meal analysis
- `genetic_analysis` - Drug resistance, molecular typing
- `insecticide_resistance` - Vector resistance testing

### **5. Surveillance & Monitoring**
- `surveillance_data` - Epidemiological data
- `interventions` - ITNs, IRS, drug distribution
- `risk_assessments` - Risk analysis and mitigation

### **6. GRC (Governance, Risk, Compliance)**
- `grc_reports` - WHO/Ministry compliance reports
- `compliance_metrics` - Performance indicators
- `audit_logs` - Complete audit trail
- `data_quality_checks` - Automated quality validation

### **7. Analytics & Dashboard**
- `dashboard_metrics` - Cached computed metrics
- Supports real-time dashboard performance

## Data Types & Constraints

### **Sample Identifiers**
- **Unique sample IDs** across all sample types
- **Event codes** for collection events
- **Site codes** for collection sites

### **Quality Scores**
- 1-5 scale for sample quality
- 1-5 scale for data quality
- Supports quality-based filtering and analysis

### **Status Tracking**
- **Sample status**: collected → processing → analyzed → archived
- **Report status**: draft → under_review → approved → submitted
- **Risk status**: active → mitigated → closed

### **Geographic Coordinates**
- **Latitude/Longitude** for precise mapping
- **Altitude** for environmental analysis
- Supports GIS integration

## JSON Field Structures

### **Genetic Analysis**
```json
{
  "gene_targets": ["pfcrt", "pfmdr1", "kelch13"],
  "mutations_detected": {
    "pfcrt": ["K76T"],
    "kelch13": ["C580Y"]
  },
  "resistance_profile": {
    "chloroquine": "resistant",
    "artemisinin": "delayed_clearance"
  }
}
```

### **Vector Test Results**
```json
{
  "sporozoite_rate": 0.045,
  "infected_count": 9,
  "total_tested": 200,
  "species_breakdown": {
    "An_gambiae": 150,
    "An_funestus": 50
  }
}
```

### **Interventions Tracking**
```json
{
  "ITNs_distributed": 1500,
  "IRS_coverage": 0.85,
  "ACT_doses": 300,
  "population_covered": 5000
}
```

## Indexing Strategy

### **Primary Indexes**
- All primary keys (automatic)
- Unique constraints on critical identifiers

### **Performance Indexes**
- **Sample lookups**: `sample_id`, `collection_event_id`
- **Geographic queries**: `site_id`, `district_id`, `region_id`
- **Temporal queries**: `collection_date`, `reporting_period`
- **User queries**: `email`, `role_id`
- **Status filtering**: `status`, `report_type`

### **Analytics Indexes**
- **Dashboard metrics**: `metric_category`, `calculation_date`
- **Audit queries**: `table_name`, `record_id`

## Data Integrity Features

### **Foreign Key Constraints**
- Ensures referential integrity
- Prevents orphaned records
- Maintains data consistency

### **Check Constraints**
- **Quality scores**: 1-5 range validation
- **Coordinates**: Valid latitude/longitude ranges
- **Dates**: Logical date relationships

### **Unique Constraints**
- **Sample IDs**: Globally unique
- **User emails**: Unique across system
- **Site codes**: Unique collection identifiers

## Scalability Considerations

### **Partitioning Ready**
- Tables designed for date-based partitioning
- **Collection events** by year/month
- **Test results** by date ranges
- **Audit logs** by time periods

### **Archival Strategy**
- **Sample status** supports archival workflow
- **Dashboard metrics** with `is_current` flag
- Old data can be moved to separate schemas

### **Performance Optimization**
- **JSON columns** for flexible, evolving data
- **Calculated fields** cached in dashboard_metrics
- **Batch processing** support for large datasets

## Security & Compliance

### **Data Privacy**
- **No personal health identifiers** in sample data
- **User access** controlled by organization and role
- **Audit trail** for all data access and changes

### **Regulatory Compliance**
- Supports **WHO surveillance standards**
- **Ghana Health Service** reporting requirements
- **Donor reporting** (Global Fund, PMI, etc.)
- **Data quality metrics** for compliance scoring

### **Backup & Recovery**
- **Critical tables** identified for priority backup
- **Audit logs** preserve complete change history
- **Foreign key constraints** ensure consistent restoration

## Future Extensions

### **Potential Additions**
- **Weather data** integration
- **Population demographics** tables
- **Supply chain** tracking
- **Mobile data collection** metadata
- **Real-time alerts** and notifications

### **Integration Points**
- **GIS systems** for mapping
- **Laboratory information systems** (LIS)
- **Health information systems** (DHIS2)
- **External APIs** for weather, population data

## Migration Strategy

### **Initial Setup**
1. Create core tables (users, organizations, geographic)
2. Load reference data (regions, districts, roles)
3. Create collection sites and test users
4. Begin with small pilot dataset

### **Data Migration**
1. **Legacy data** import through staging tables
2. **Data validation** before final import
3. **Audit trail** creation for migrated data
4. **Quality checks** after migration

This schema provides a robust foundation for comprehensive disease surveillance while maintaining flexibility for future enhancements and compliance with evolving public health requirements. 