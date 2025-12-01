# FastAPI Backend Setup with Supabase

## Prerequisites

1. Python 3.8 or higher
2. Supabase project (create one at https://supabase.com)

## Quick Start

### 1. Install Dependencies

Navigate to the backend directory and install the required packages:

```bash
cd backend
pip install -r requirements.txt
```

### 2. Supabase Setup

#### Create a Supabase Project:
1. Go to https://supabase.com
2. Create a new project
3. Wait for the project to initialize

#### Get Your Supabase Credentials:
1. Go to Settings > API in your Supabase dashboard
2. Copy the following:
   - Project URL
   - Anon public key
   - Service role secret key

#### Get Database URL:
1. Go to Settings > Database in your Supabase dashboard
2. Copy the connection string (use the one with password)

### 3. Environment Configuration

1. Copy the environment template:
```bash
cp environment_template.txt .env
```

2. Edit the `.env` file with your Supabase credentials:
```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-anon-public-key-here
SUPABASE_SERVICE_KEY=your-service-role-secret-key-here
DATABASE_URL=postgresql://postgres:your-password@db.your-project-id.supabase.co:5432/postgres
SECRET_KEY=generate-a-strong-secret-key-here
```

### 4. Generate Secret Key

Generate a strong secret key for JWT tokens:
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 5. Run the Application

Start the FastAPI development server:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The API will be available at:
- API: http://localhost:8000
- Documentation: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Database Tables

The application will automatically create the following tables in your Supabase database:

- `users` - User authentication and profiles
- `dashboard_data` - Dashboard metrics and data
- `parasite_data` - Parasite sample data and results
- `vector_data` - Vector sample data and analysis
- `grc_reports` - GRC compliance reports and audit trails

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `GET /api/v1/auth/me` - Get current user

### Dashboard
- `GET /api/v1/dashboard/overview` - Dashboard overview
- `GET /api/v1/dashboard/metrics` - Dashboard metrics
- `GET /api/v1/dashboard/charts` - Chart data

### Parasite Data
- `GET /api/v1/parasite/data` - Get parasite data
- `POST /api/v1/parasite/data` - Create parasite data
- `GET /api/v1/parasite/reports` - Get parasite reports

### Vector Data
- `GET /api/v1/vector/data` - Get vector data
- `POST /api/v1/vector/data` - Create vector data
- `GET /api/v1/vector/reports` - Get vector reports

### GRC Reports
- `GET /api/v1/grc/reports` - Get GRC reports
- `POST /api/v1/grc/reports` - Create GRC report
- `GET /api/v1/grc/compliance` - Get compliance metrics
- `GET /api/v1/grc/audit-trail` - Get audit trail

## Next Steps

1. Test the Supabase connection
2. Implement authentication logic
3. Add data validation schemas
4. Implement CRUD operations for each model
5. Add proper error handling
6. Write tests

## Troubleshooting

### Connection Issues
- Verify your Supabase URL and keys are correct
- Check if your IP is allowed in Supabase (Network Restrictions)
- Ensure your database password is correct

### Import Errors
- Make sure all dependencies are installed: `pip install -r requirements.txt`
- Verify you're in the correct directory: `cd backend` 