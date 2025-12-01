-- Ghana Sample Watch Database Schema
-- Comprehensive schema for disease surveillance and public health monitoring

-- =============================================
-- CORE SYSTEM TABLES
-- =============================================

-- Users and Authentication
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    is_superuser BOOLEAN DEFAULT FALSE,
    role_id INTEGER,
    organization_id INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE
);

-- User Roles
CREATE TABLE user_roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    permissions JSON,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Organizations
CREATE TABLE organizations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    type VARCHAR(50), -- 'ministry', 'hospital', 'lab', 'research', 'ngo'
    address TEXT,
    region VARCHAR(100),
    district VARCHAR(100),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- GEOGRAPHIC AND LOCATION DATA
-- =============================================

-- Regions of Ghana
CREATE TABLE regions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    code VARCHAR(10) UNIQUE,
    population INTEGER,
    area_km2 DECIMAL(10,2),
    capital VARCHAR(100)
);

-- Districts
CREATE TABLE districts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10),
    region_id INTEGER,
    population INTEGER,
    area_km2 DECIMAL(10,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Communities/Collection Sites
CREATE TABLE collection_sites (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    site_code VARCHAR(50) UNIQUE,
    district_id INTEGER,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    altitude INTEGER,
    site_type VARCHAR(50), -- 'urban', 'rural', 'peri-urban'
    environment_type VARCHAR(50), -- 'household', 'breeding_site', 'clinic'
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- SAMPLE COLLECTION AND TRACKING
-- =============================================

-- Collection Events
CREATE TABLE collection_events (
    id SERIAL PRIMARY KEY,
    event_code VARCHAR(100) UNIQUE NOT NULL,
    site_id INTEGER,
    collector_id INTEGER,
    collection_date DATE NOT NULL,
    collection_time TIME,
    weather_conditions VARCHAR(100),
    temperature DECIMAL(5,2),
    humidity DECIMAL(5,2),
    season VARCHAR(20), -- 'dry', 'wet'
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- PARASITE DATA
-- =============================================

-- Parasite Samples
CREATE TABLE parasite_samples (
    id SERIAL PRIMARY KEY,
    sample_id VARCHAR(100) UNIQUE NOT NULL,
    collection_event_id INTEGER,
    sample_type VARCHAR(50), -- 'blood', 'stool', 'urine', 'tissue'
    parasite_species VARCHAR(100), -- 'P. falciparum', 'P. vivax', etc.
    collection_method VARCHAR(100),
    storage_conditions VARCHAR(100),
    volume_ml DECIMAL(8,3),
    quality_score INTEGER CHECK (quality_score >= 1 AND quality_score <= 5),
    status VARCHAR(50) DEFAULT 'collected', -- 'collected', 'processing', 'analyzed', 'archived'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Parasite Test Results
CREATE TABLE parasite_test_results (
    id SERIAL PRIMARY KEY,
    sample_id INTEGER,
    test_type VARCHAR(100), -- 'microscopy', 'RDT', 'PCR', 'ELISA'
    test_date DATE NOT NULL,
    tested_by INTEGER,
    result VARCHAR(50), -- 'positive', 'negative', 'inconclusive'
    parasite_density INTEGER, -- parasites per µL
    gametocyte_density INTEGER,
    test_kit VARCHAR(100),
    batch_number VARCHAR(50),
    quality_control_passed BOOLEAN,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Genetic Analysis (for drug resistance, etc.)
CREATE TABLE genetic_analysis (
    id SERIAL PRIMARY KEY,
    sample_id INTEGER,
    analysis_type VARCHAR(100), -- 'drug_resistance', 'molecular_typing', 'phylogenetic'
    gene_targets JSON, -- ['pfcrt', 'pfmdr1', 'kelch13', etc.]
    mutations_detected JSON,
    resistance_profile JSON,
    analysis_date DATE,
    analyzed_by INTEGER,
    sequencing_platform VARCHAR(100),
    confidence_score DECIMAL(5,2),
    raw_data_path TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- VECTOR DATA
-- =============================================

-- Vector Samples (Mosquitoes, etc.)
CREATE TABLE vector_samples (
    id SERIAL PRIMARY KEY,
    sample_id VARCHAR(100) UNIQUE NOT NULL,
    collection_event_id INTEGER,
    species VARCHAR(100), -- 'An. gambiae', 'An. funestus', etc.
    collection_method VARCHAR(100), -- 'indoor_spray', 'light_trap', 'human_landing'
    life_stage VARCHAR(50), -- 'adult', 'larva', 'pupa', 'egg'
    sex VARCHAR(10), -- 'male', 'female', 'unknown'
    feeding_status VARCHAR(50), -- 'unfed', 'blood_fed', 'gravid'
    preservation_method VARCHAR(100),
    total_count INTEGER,
    quality_score INTEGER CHECK (quality_score >= 1 AND quality_score <= 5),
    status VARCHAR(50) DEFAULT 'collected',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Vector Test Results
CREATE TABLE vector_test_results (
    id SERIAL PRIMARY KEY,
    sample_id INTEGER,
    test_type VARCHAR(100), -- 'sporozoite_rate', 'insecticide_resistance', 'blood_meal'
    test_date DATE NOT NULL,
    tested_by INTEGER,
    result JSON, -- flexible structure for different test types
    positive_count INTEGER,
    total_tested INTEGER,
    infection_rate DECIMAL(5,4),
    test_kit VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insecticide Resistance Data
CREATE TABLE insecticide_resistance (
    id SERIAL PRIMARY KEY,
    sample_id INTEGER,
    insecticide_class VARCHAR(100), -- 'organochlorine', 'organophosphate', 'carbamate', 'pyrethroid'
    insecticide_name VARCHAR(100),
    concentration DECIMAL(8,4),
    exposure_time INTEGER, -- minutes
    mortality_rate DECIMAL(5,4),
    resistance_status VARCHAR(50), -- 'susceptible', 'probable_resistance', 'confirmed_resistance'
    kdr_mutations JSON,
    test_date DATE,
    who_tube_test BOOLEAN,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- SURVEILLANCE AND MONITORING
-- =============================================

-- Disease Surveillance Data
CREATE TABLE surveillance_data (
    id SERIAL PRIMARY KEY,
    site_id INTEGER,
    reporting_period DATE, -- usually monthly
    population_at_risk INTEGER,
    cases_confirmed INTEGER,
    cases_probable INTEGER,
    cases_total INTEGER,
    deaths INTEGER,
    interventions JSON, -- ITNs distributed, IRS conducted, etc.
    reported_by INTEGER,
    verified_by INTEGER,
    data_quality_score INTEGER CHECK (data_quality_score >= 1 AND data_quality_score <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Intervention Tracking
CREATE TABLE interventions (
    id SERIAL PRIMARY KEY,
    intervention_type VARCHAR(100), -- 'ITN', 'IRS', 'LLIN', 'ACT_distribution'
    site_id INTEGER,
    implementation_date DATE,
    coverage_target INTEGER,
    coverage_achieved INTEGER,
    cost_usd DECIMAL(12,2),
    implementing_partner VARCHAR(200),
    effectiveness_score DECIMAL(5,2),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- GRC (Governance, Risk, Compliance)
-- =============================================

-- Compliance Reports
CREATE TABLE grc_reports (
    id SERIAL PRIMARY KEY,
    report_type VARCHAR(100), -- 'who_surveillance', 'ministry_monthly', 'donor_quarterly'
    title VARCHAR(300) NOT NULL,
    description TEXT,
    reporting_period_start DATE,
    reporting_period_end DATE,
    status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'under_review', 'approved', 'submitted'
    compliance_score DECIMAL(5,2),
    data_completeness DECIMAL(5,2),
    data_quality_score DECIMAL(5,2),
    created_by INTEGER,
    reviewed_by INTEGER,
    approved_by INTEGER,
    submitted_date DATE,
    due_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Compliance Metrics
CREATE TABLE compliance_metrics (
    id SERIAL PRIMARY KEY,
    report_id INTEGER,
    metric_name VARCHAR(200),
    metric_category VARCHAR(100), -- 'data_quality', 'timeliness', 'completeness'
    target_value DECIMAL(10,2),
    actual_value DECIMAL(10,2),
    unit VARCHAR(50),
    performance_status VARCHAR(50), -- 'met', 'partially_met', 'not_met'
    variance_percentage DECIMAL(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Risk Assessment
CREATE TABLE risk_assessments (
    id SERIAL PRIMARY KEY,
    assessment_date DATE,
    site_id INTEGER,
    risk_category VARCHAR(100), -- 'disease_outbreak', 'resistance_emergence', 'data_quality'
    risk_level VARCHAR(50), -- 'low', 'medium', 'high', 'critical'
    risk_description TEXT,
    mitigation_measures JSON,
    assessed_by INTEGER,
    review_date DATE,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- AUDIT AND LOGGING
-- =============================================

-- Audit Trail
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,
    record_id INTEGER NOT NULL,
    action VARCHAR(50) NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
    old_values JSON,
    new_values JSON,
    changed_by INTEGER,
    change_reason TEXT,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Data Quality Checks
CREATE TABLE data_quality_checks (
    id SERIAL PRIMARY KEY,
    check_name VARCHAR(200),
    table_name VARCHAR(100),
    check_query TEXT,
    expected_result JSON,
    actual_result JSON,
    status VARCHAR(50), -- 'passed', 'failed', 'warning'
    severity VARCHAR(50), -- 'low', 'medium', 'high', 'critical'
    checked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    checked_by INTEGER
);

-- =============================================
-- DASHBOARD AND ANALYTICS
-- =============================================

-- Dashboard Metrics (for caching computed values)
CREATE TABLE dashboard_metrics (
    id SERIAL PRIMARY KEY,
    metric_name VARCHAR(200) NOT NULL,
    metric_category VARCHAR(100), -- 'surveillance', 'laboratory', 'vector', 'compliance'
    metric_value DECIMAL(15,4),
    metric_data JSON, -- for complex metrics like charts
    calculation_date DATE,
    period_type VARCHAR(50), -- 'daily', 'weekly', 'monthly', 'quarterly', 'yearly'
    period_start DATE,
    period_end DATE,
    geographic_level VARCHAR(50), -- 'national', 'regional', 'district', 'site'
    geographic_id INTEGER, -- references regions, districts, or sites
    is_current BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- FOREIGN KEY CONSTRAINTS
-- =============================================

ALTER TABLE users ADD CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES user_roles(id);
ALTER TABLE users ADD CONSTRAINT fk_users_organization FOREIGN KEY (organization_id) REFERENCES organizations(id);
ALTER TABLE districts ADD CONSTRAINT fk_districts_region FOREIGN KEY (region_id) REFERENCES regions(id);
ALTER TABLE collection_sites ADD CONSTRAINT fk_sites_district FOREIGN KEY (district_id) REFERENCES districts(id);
ALTER TABLE collection_events ADD CONSTRAINT fk_events_site FOREIGN KEY (site_id) REFERENCES collection_sites(id);
ALTER TABLE collection_events ADD CONSTRAINT fk_events_collector FOREIGN KEY (collector_id) REFERENCES users(id);
ALTER TABLE parasite_samples ADD CONSTRAINT fk_parasite_event FOREIGN KEY (collection_event_id) REFERENCES collection_events(id);
ALTER TABLE parasite_test_results ADD CONSTRAINT fk_parasite_test_sample FOREIGN KEY (sample_id) REFERENCES parasite_samples(id);
ALTER TABLE parasite_test_results ADD CONSTRAINT fk_parasite_test_user FOREIGN KEY (tested_by) REFERENCES users(id);
ALTER TABLE genetic_analysis ADD CONSTRAINT fk_genetic_sample FOREIGN KEY (sample_id) REFERENCES parasite_samples(id);
ALTER TABLE genetic_analysis ADD CONSTRAINT fk_genetic_user FOREIGN KEY (analyzed_by) REFERENCES users(id);
ALTER TABLE vector_samples ADD CONSTRAINT fk_vector_event FOREIGN KEY (collection_event_id) REFERENCES collection_events(id);
ALTER TABLE vector_test_results ADD CONSTRAINT fk_vector_test_sample FOREIGN KEY (sample_id) REFERENCES vector_samples(id);
ALTER TABLE vector_test_results ADD CONSTRAINT fk_vector_test_user FOREIGN KEY (tested_by) REFERENCES users(id);
ALTER TABLE insecticide_resistance ADD CONSTRAINT fk_resistance_sample FOREIGN KEY (sample_id) REFERENCES vector_samples(id);
ALTER TABLE surveillance_data ADD CONSTRAINT fk_surveillance_site FOREIGN KEY (site_id) REFERENCES collection_sites(id);
ALTER TABLE surveillance_data ADD CONSTRAINT fk_surveillance_reporter FOREIGN KEY (reported_by) REFERENCES users(id);
ALTER TABLE surveillance_data ADD CONSTRAINT fk_surveillance_verifier FOREIGN KEY (verified_by) REFERENCES users(id);
ALTER TABLE interventions ADD CONSTRAINT fk_interventions_site FOREIGN KEY (site_id) REFERENCES collection_sites(id);
ALTER TABLE grc_reports ADD CONSTRAINT fk_grc_creator FOREIGN KEY (created_by) REFERENCES users(id);
ALTER TABLE grc_reports ADD CONSTRAINT fk_grc_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id);
ALTER TABLE grc_reports ADD CONSTRAINT fk_grc_approver FOREIGN KEY (approved_by) REFERENCES users(id);
ALTER TABLE compliance_metrics ADD CONSTRAINT fk_compliance_report FOREIGN KEY (report_id) REFERENCES grc_reports(id);
ALTER TABLE risk_assessments ADD CONSTRAINT fk_risk_site FOREIGN KEY (site_id) REFERENCES collection_sites(id);
ALTER TABLE risk_assessments ADD CONSTRAINT fk_risk_assessor FOREIGN KEY (assessed_by) REFERENCES users(id);
ALTER TABLE audit_logs ADD CONSTRAINT fk_audit_user FOREIGN KEY (changed_by) REFERENCES users(id);
ALTER TABLE data_quality_checks ADD CONSTRAINT fk_quality_checker FOREIGN KEY (checked_by) REFERENCES users(id);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

-- Critical indexes for performance
CREATE INDEX idx_parasite_samples_collection_event ON parasite_samples(collection_event_id);
CREATE INDEX idx_parasite_samples_sample_id ON parasite_samples(sample_id);
CREATE INDEX idx_vector_samples_collection_event ON vector_samples(collection_event_id);
CREATE INDEX idx_vector_samples_sample_id ON vector_samples(sample_id);
CREATE INDEX idx_collection_events_site_date ON collection_events(site_id, collection_date);
CREATE INDEX idx_surveillance_data_site_period ON surveillance_data(site_id, reporting_period);
CREATE INDEX idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX idx_dashboard_metrics_category_date ON dashboard_metrics(metric_category, calculation_date);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_grc_reports_status ON grc_reports(status);
CREATE INDEX idx_grc_reports_type ON grc_reports(report_type);

-- =============================================
-- SAMPLE DATA FOR INITIAL SETUP
-- =============================================

-- Insert default user roles
INSERT INTO user_roles (name, description, permissions) VALUES
('Super Admin', 'Full system access', '{"all": true}'),
('Lab Manager', 'Laboratory data management', '{"lab": true, "samples": true}'),
('Field Coordinator', 'Field data collection', '{"field": true, "collection": true}'),
('Data Analyst', 'Data analysis and reporting', '{"reports": true, "analytics": true}'),
('Viewer', 'Read-only access', '{"view": true}');

-- Insert Ghana regions
INSERT INTO regions (name, code, capital) VALUES
('Greater Accra', 'GAR', 'Accra'),
('Ashanti', 'ASH', 'Kumasi'),
('Western', 'WR', 'Sekondi-Takoradi'),
('Central', 'CR', 'Cape Coast'),
('Eastern', 'ER', 'Koforidua'),
('Volta', 'VR', 'Ho'),
('Northern', 'NR', 'Tamale'),
('Upper East', 'UER', 'Bolgatanga'),
('Upper West', 'UWR', 'Wa'),
('Brong-Ahafo', 'BAR', 'Sunyani');

-- Insert sample organization
INSERT INTO organizations (name, type, region, district, contact_email) VALUES
('Ghana Health Service', 'ministry', 'Greater Accra', 'Accra Metropolitan', 'info@ghs.gov.gh'),
('Noguchi Memorial Institute', 'research', 'Greater Accra', 'Ga East Municipal', 'info@noguchi.ug.edu.gh'),
('NMIMR Vector Control Unit', 'research', 'Greater Accra', 'Ga East Municipal', 'vector@noguchi.ug.edu.gh'); 