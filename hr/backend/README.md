# HR Attendance Dashboard - Django Backend

This is a fully functional Django REST API backend for the HR Attendance Dashboard. It uses **in-memory mock data** instead of a database, making it perfect for development and testing without requiring database setup.

## Features

- ✅ **JWT Authentication** - Secure token-based authentication
- ✅ **Complete REST API** - All CRUD operations for HR data
- ✅ **In-Memory Storage** - No database required
- ✅ **Mock Data** - Pre-populated with realistic test data
- ✅ **CORS Enabled** - Ready to connect with React frontend
- ✅ **Audit Logging** - Automatic tracking of all actions
- ✅ **9 Core Modules**:
  - Accounts (Auth & Settings)
  - Employees
  - Attendance
  - Leave Requests
  - Shift Management
  - Holiday Calendar
  - Reports & Analytics
  - Audit Logs
  - Notifications

## Quick Start

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Setup Environment Variables

```bash
cp .env.example .env
```

Edit `.env` if needed (default values work out of the box).

### 3. Run the Server

```bash
python manage.py runserver 8000
```

The API will be available at `http://localhost:8000/api/v1/`

## Default Credentials

**Username:** `admin`  
**Password:** `admin123`

## API Documentation

### Base URL
```
http://localhost:8000/api/v1/
```

### Authentication Endpoints

#### Login
```bash
POST /api/v1/auth/login/
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}

# Response
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "username": "admin",
    "full_name": "HR Administrator",
    "avatar_initials": "HA"
  }
}
```

#### Protected Endpoints
All other endpoints require JWT authentication:
```bash
Authorization: Bearer <access_token>
```

### Core Endpoints

#### Employees
- `GET /api/v1/employees/` - List all employees
- `POST /api/v1/employees/` - Create employee
- `GET /api/v1/employees/{id}/` - Get employee details
- `PUT/PATCH /api/v1/employees/{id}/` - Update employee
- `DELETE /api/v1/employees/{id}/` - Delete employee
- `GET /api/v1/employees/stats/` - Get employee statistics

**Query Parameters:**
- `?search=<name>` - Search by name, email, or position
- `?dept=Engineering` - Filter by department
- `?status=Active` - Filter by status

#### Attendance
- `GET /api/v1/attendance/` - List attendance records
- `POST /api/v1/attendance/` - Create record
- `GET /api/v1/attendance/{id}/` - Get record details
- `PUT/PATCH /api/v1/attendance/{id}/` - Update record
- `GET /api/v1/attendance/summary/` - Daily summary
- `GET /api/v1/attendance/monthly-trend/` - 12-month trend
- `GET /api/v1/attendance/late-by-dept/` - Late incidents by dept
- `POST /api/v1/attendance/export/` - Export data

**Query Parameters:**
- `?date=2026-02-28` - Filter by date
- `?dept=Engineering` - Filter by department
- `?status=Present` - Filter by status
- `?employee_id=1` - Filter by employee

#### Leave Requests
- `GET /api/v1/leaves/` - List leave requests
- `POST /api/v1/leaves/` - Create leave request
- `GET /api/v1/leaves/{id}/` - Get request details
- `PUT/PATCH /api/v1/leaves/{id}/` - Update request
- `DELETE /api/v1/leaves/{id}/` - Delete request (pending only)
- `POST /api/v1/leaves/{id}/approve/` - Approve request
- `POST /api/v1/leaves/{id}/reject/` - Reject request
- `GET /api/v1/leaves/stats/` - Get statistics
- `GET /api/v1/leaves/distribution/` - Leave type distribution

#### Shifts
- `GET /api/v1/shifts/` - List all shifts
- `POST /api/v1/shifts/` - Create shift
- `GET /api/v1/shifts/{id}/` - Get shift details
- `PUT/PATCH /api/v1/shifts/{id}/` - Update shift
- `DELETE /api/v1/shifts/{id}/` - Delete shift
- `GET /api/v1/shifts/{id}/employees/` - List assigned employees
- `POST /api/v1/shifts/{id}/assign/` - Assign employees
- `DELETE /api/v1/shifts/{id}/unassign/` - Unassign employees
- `GET /api/v1/shifts/weekly-schedule/` - Weekly schedule

#### Holidays
- `GET /api/v1/holidays/` - List holidays
- `POST /api/v1/holidays/` - Create holiday
- `GET /api/v1/holidays/{id}/` - Get holiday details
- `PUT/PATCH /api/v1/holidays/{id}/` - Update holiday
- `DELETE /api/v1/holidays/{id}/` - Delete holiday
- `GET /api/v1/holidays/by-month/` - Holidays by month

**Query Parameters:**
- `?year=2026` - Filter by year
- `?month=3` - Filter by month
- `?holiday_type=Public` - Filter by type

#### Reports
- `GET /api/v1/reports/dashboard/` - Dashboard KPIs
- `GET /api/v1/reports/monthly-attendance/` - 12-month trend
- `GET /api/v1/reports/leave-distribution/` - Leave distribution
- `GET /api/v1/reports/late-by-dept/` - Late by department
- `GET /api/v1/reports/dept-performance/` - Department performance
- `GET /api/v1/reports/summary-stats/` - YTD statistics
- `POST /api/v1/reports/export/` - Export report

#### Audit Logs
- `GET /api/v1/audit/` - List audit logs (read-only)
- `GET /api/v1/audit/stats/` - Audit statistics

**Query Parameters:**
- `?search=<action or user>` - Search logs
- `?log_type=Leave` - Filter by type
- `?date_from=2026-02-01` - Filter by date range
- `?date_to=2026-02-28` - Filter by date range

#### Notifications
- `GET /api/v1/notifications/` - List notifications
- `PATCH /api/v1/notifications/{id}/read/` - Mark as read
- `POST /api/v1/notifications/mark-all-read/` - Mark all as read
- `GET /api/v1/notifications/unread-count/` - Get unread count

**Query Parameters:**
- `?unread_only=true` - Show only unread

#### Settings
- `GET /api/v1/settings/profile/` - Get user profile
- `PATCH /api/v1/settings/profile/` - Update profile
- `PATCH /api/v1/settings/notifications/` - Update notification prefs
- `PATCH /api/v1/settings/appearance/` - Update appearance settings
- `PATCH /api/v1/settings/security/` - Update security settings
- `POST /api/v1/settings/change-password/` - Change password
- `GET /api/v1/settings/company/` - Get company settings
- `PATCH /api/v1/settings/company/` - Update company settings

## Example API Calls

### Get Dashboard KPIs
```bash
curl -H "Authorization: Bearer <token>" \
  http://localhost:8000/api/v1/reports/dashboard/
```

### Create Employee
```bash
curl -X POST \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john.doe@company.com",
    "dept": "Engineering",
    "position": "Software Engineer",
    "join_date": "2026-03-01",
    "leave_balance": 20
  }' \
  http://localhost:8000/api/v1/employees/
```

### Approve Leave Request
```bash
curl -X POST \
  -H "Authorization: Bearer <token>" \
  http://localhost:8000/api/v1/leaves/1/approve/
```

## Project Structure

```
backend/
├── manage.py                 # Django management script
├── requirements.txt          # Python dependencies
├── .env.example             # Environment variables template
├── hr_backend/              # Main Django project
│   ├── settings.py          # Django settings
│   ├── urls.py              # URL configuration
│   └── wsgi.py              # WSGI application
├── apps/                    # Django apps
│   ├── accounts/            # Authentication & user settings
│   ├── employees/           # Employee management
│   ├── attendance/          # Attendance records
│   ├── leaves/              # Leave request management
│   ├── shifts/              # Shift scheduling
│   ├── holidays/            # Holiday calendar
│   ├── reports/             # Analytics & reports
│   ├── audit/               # Audit logging
│   └── notifications/       # In-app notifications
└── core/                    # Core utilities
    ├── middleware.py        # Custom middleware
    ├── pagination.py        # Pagination classes
    └── permissions.py       # Custom permissions
```

## Data Storage

This backend uses **in-memory data stores** instead of a traditional database:
- Each app has a `data_store.py` file containing mock data
- Data is stored in Python dictionaries
- Changes persist during server runtime but reset on restart
- Perfect for development and testing without database overhead

## CORS Configuration

CORS is pre-configured for the React frontend:
- Allowed origins: `http://localhost:5173`, `http://127.0.0.1:5173`
- Credentials: Enabled
- Customize in `hr_backend/settings.py` if needed

## Testing the API

### Using cURL

```bash
# Login
TOKEN=$(curl -X POST http://localhost:8000/api/v1/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  | jq -r '.access')

# Get employees
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8000/api/v1/employees/

# Get dashboard stats
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8000/api/v1/reports/dashboard/
```

### Using Postman

1. Import the API endpoints
2. Set up authentication with JWT token
3. Start making requests

## Connecting to React Frontend

The React frontend (in `/src/app/`) is already configured to work with this backend:

1. Start the backend: `python manage.py runserver 8000`
2. Start the frontend: `npm run dev` (in root directory)
3. Frontend runs on `http://localhost:5173`
4. Backend API on `http://localhost:8000/api/v1/`

Update the API base URL in your React app if needed.

## Environment Variables

Key environment variables (`.env` file):

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
JWT_ACCESS_TOKEN_LIFETIME=60
JWT_REFRESH_TOKEN_LIFETIME=1440
```

## Deployment Notes

### For Production:
1. Change `DEBUG=False` in settings
2. Update `SECRET_KEY` to a secure random string
3. Configure proper `ALLOWED_HOSTS`
4. Consider migrating to a real database (PostgreSQL recommended)
5. Use a production WSGI server (Gunicorn, uWSGI)
6. Set up proper static file serving

### Converting to Database:
If you want to migrate from in-memory storage to a real database:
1. Update models in each app to use proper Django ORM models
2. Create migrations: `python manage.py makemigrations`
3. Run migrations: `python manage.py migrate`
4. Update views to use Django ORM queries instead of data stores

## Support

For issues or questions:
- Check the Django documentation: https://docs.djangoproject.com/
- Check DRF documentation: https://www.django-rest-framework.org/
- Review the frontend code in `/src/app/` for integration examples

## License

This is a development backend for the HR Attendance Dashboard project.
