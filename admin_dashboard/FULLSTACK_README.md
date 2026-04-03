# HR Attendance Dashboard - Full Stack Application

Complete HR Attendance Dashboard with React frontend and Django backend.

## 🎯 Overview

A modern, full-featured HR management system with:
- **Frontend**: React + TypeScript + Tailwind CSS + Recharts
- **Backend**: Django REST API with in-memory mock data
- **Authentication**: JWT tokens
- **Styling**: Dark navy theme (#050c1e) with cyan accents (#22d3ee)

## 📁 Project Structure

```
.
├── src/                      # React Frontend
│   ├── app/
│   │   ├── pages/           # 9 dashboard pages
│   │   ├── components/      # Reusable React components
│   │   ├── data/            # Frontend mock data
│   │   └── routes.tsx       # React Router configuration
│   └── styles/              # Tailwind CSS styles
├── backend/                 # Django Backend
│   ├── apps/                # 9 Django apps
│   │   ├── accounts/        # Auth & settings
│   │   ├── employees/       # Employee management
│   │   ├── attendance/      # Attendance tracking
│   │   ├── leaves/          # Leave requests
│   │   ├── shifts/          # Shift management
│   │   ├── holidays/        # Holiday calendar
│   │   ├── reports/         # Analytics
│   │   ├── audit/           # Audit logs
│   │   └── notifications/   # Notifications
│   ├── core/                # Utilities & middleware
│   ├── hr_backend/          # Django project config
│   └── manage.py            # Django CLI
└── package.json             # Frontend dependencies
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ (for frontend)
- **Python** 3.11+ (for backend)
- **npm** or **pnpm** (for frontend packages)
- **pip** (for Python packages)

### Frontend Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Frontend runs on http://localhost:5173
```

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Copy environment variables
cp .env.example .env

# Start Django server
python manage.py runserver 8000

# Or use the helper script:
# Linux/Mac: chmod +x run.sh && ./run.sh
# Windows: run.bat

# Backend runs on http://localhost:8000
```

### Default Credentials

**Username**: `admin`  
**Password**: `admin123`

## 🎨 Features

### Frontend (React)
- ✅ **9 Complete Pages**:
  - Dashboard (KPIs, charts, recent activity)
  - Employees (list, search, filter, CRUD)
  - Attendance (records, daily summary)
  - Leave Requests (approval workflow)
  - Shift Management (scheduling)
  - Holiday Calendar (public & company holidays)
  - Reports (analytics, charts, export)
  - Audit Logs (activity tracking)
  - Settings (profile, notifications, appearance)
- ✅ **PDF Export**: Multi-page PDF generation
- ✅ **Responsive Design**: Mobile-friendly
- ✅ **Dark Theme**: Navy background with cyan accents
- ✅ **Data Visualization**: Recharts library
- ✅ **Routing**: React Router v7 data mode
- ✅ **Mock Data**: Pre-populated realistic data

### Backend (Django)
- ✅ **REST API**: Complete CRUD operations
- ✅ **JWT Authentication**: Secure token-based auth
- ✅ **9 Core Modules**: All HR functionality
- ✅ **In-Memory Storage**: No database required
- ✅ **Auto Audit Logging**: Track all actions
- ✅ **CORS Enabled**: Ready for frontend integration
- ✅ **Mock Data**: 20 employees, attendance, leaves, etc.
- ✅ **API Documentation**: Comprehensive endpoint docs

## 📡 API Endpoints

### Authentication
```
POST   /api/v1/auth/login/
POST   /api/v1/auth/refresh/
POST   /api/v1/auth/logout/
GET    /api/v1/auth/me/
```

### Employees
```
GET    /api/v1/employees/
POST   /api/v1/employees/
GET    /api/v1/employees/{id}/
PUT    /api/v1/employees/{id}/
DELETE /api/v1/employees/{id}/
GET    /api/v1/employees/stats/
```

### Attendance
```
GET    /api/v1/attendance/
POST   /api/v1/attendance/
GET    /api/v1/attendance/{id}/
PUT    /api/v1/attendance/{id}/
GET    /api/v1/attendance/summary/
GET    /api/v1/attendance/monthly-trend/
GET    /api/v1/attendance/late-by-dept/
POST   /api/v1/attendance/export/
```

### Leave Requests
```
GET    /api/v1/leaves/
POST   /api/v1/leaves/
GET    /api/v1/leaves/{id}/
PUT    /api/v1/leaves/{id}/
DELETE /api/v1/leaves/{id}/
POST   /api/v1/leaves/{id}/approve/
POST   /api/v1/leaves/{id}/reject/
GET    /api/v1/leaves/stats/
GET    /api/v1/leaves/distribution/
```

### Shifts
```
GET    /api/v1/shifts/
POST   /api/v1/shifts/
GET    /api/v1/shifts/{id}/
PUT    /api/v1/shifts/{id}/
DELETE /api/v1/shifts/{id}/
POST   /api/v1/shifts/{id}/assign/
DELETE /api/v1/shifts/{id}/unassign/
GET    /api/v1/shifts/weekly-schedule/
```

### Holidays
```
GET    /api/v1/holidays/
POST   /api/v1/holidays/
GET    /api/v1/holidays/{id}/
PUT    /api/v1/holidays/{id}/
DELETE /api/v1/holidays/{id}/
GET    /api/v1/holidays/by-month/
```

### Reports
```
GET    /api/v1/reports/dashboard/
GET    /api/v1/reports/monthly-attendance/
GET    /api/v1/reports/leave-distribution/
GET    /api/v1/reports/late-by-dept/
GET    /api/v1/reports/dept-performance/
GET    /api/v1/reports/summary-stats/
POST   /api/v1/reports/export/
```

### Audit & Notifications
```
GET    /api/v1/audit/
GET    /api/v1/audit/stats/
GET    /api/v1/notifications/
PATCH  /api/v1/notifications/{id}/read/
POST   /api/v1/notifications/mark-all-read/
GET    /api/v1/notifications/unread-count/
```

### Settings
```
GET    /api/v1/settings/profile/
PATCH  /api/v1/settings/profile/
PATCH  /api/v1/settings/notifications/
PATCH  /api/v1/settings/appearance/
PATCH  /api/v1/settings/security/
POST   /api/v1/settings/change-password/
GET    /api/v1/settings/company/
PATCH  /api/v1/settings/company/
```

## 🔗 Connecting Frontend to Backend

### Option 1: Using Mock Data (Current)
The frontend currently uses mock data from `/src/app/data/mockData.ts`. This works without the backend running.

### Option 2: Connect to Backend API

1. **Start both servers**:
   ```bash
   # Terminal 1 - Backend
   cd backend
   python manage.py runserver 8000
   
   # Terminal 2 - Frontend
   npm run dev
   ```

2. **Update API client** (create `/src/app/utils/api.ts`):
   ```typescript
   const API_BASE_URL = 'http://localhost:8000/api/v1';
   
   export async function apiRequest(endpoint: string, options = {}) {
     const token = localStorage.getItem('access_token');
     const headers = {
       'Content-Type': 'application/json',
       ...(token && { 'Authorization': `Bearer ${token}` }),
     };
     
     const response = await fetch(`${API_BASE_URL}${endpoint}`, {
       ...options,
       headers,
     });
     
     if (!response.ok) throw new Error('API request failed');
     return response.json();
   }
   
   // Login
   export async function login(username: string, password: string) {
     const data = await apiRequest('/auth/login/', {
       method: 'POST',
       body: JSON.stringify({ username, password }),
     });
     localStorage.setItem('access_token', data.access);
     localStorage.setItem('refresh_token', data.refresh);
     return data;
   }
   
   // Get employees
   export async function getEmployees() {
     return apiRequest('/employees/');
   }
   ```

3. **Replace mock data** with API calls in your pages

## 🧪 Testing

### Test Backend API

```bash
# Get JWT token
curl -X POST http://localhost:8000/api/v1/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Use token in subsequent requests
curl -H "Authorization: Bearer <token>" \
  http://localhost:8000/api/v1/employees/
```

### Test Frontend

1. Open `http://localhost:5173`
2. Navigate through all 9 pages
3. Try CRUD operations
4. Test PDF export at `/pdf-export`

## 📦 Tech Stack

### Frontend
- **React** 18.3.1
- **TypeScript**
- **Tailwind CSS** 4.x
- **React Router** 7.x
- **Recharts** 2.15.2
- **Lucide Icons**
- **Vite** 6.x

### Backend
- **Django** 4.2.13
- **Django REST Framework** 3.15.1
- **djangorestframework-simplejwt** 5.3.1
- **django-cors-headers** 4.3.1
- **django-filter** 24.2

## 🎨 Design System

- **Primary Background**: `#050c1e` (Dark navy)
- **Accent Color**: `#22d3ee` (Cyan)
- **Typography**: Inter font family
- **Components**: Radix UI + Tailwind CSS
- **Charts**: Recharts library

## 📝 Development Notes

### In-Memory Data
- Backend uses Python dictionaries instead of a database
- Perfect for development and testing
- Data resets when server restarts
- Easy to migrate to real database later

### Mock Data
- 20 employees across 6 departments
- Attendance records for Feb 2026
- 8 leave requests (pending, approved, rejected)
- 4 shift schedules
- 10 holidays (2026)
- 12 audit log entries
- 5 notifications

### File Organization
- Backend: Each app has `models.py`, `data_store.py`, `serializers.py`, `views.py`, `urls.py`
- Frontend: Pages in `/src/app/pages/`, components in `/src/app/components/`
- Shared styles in `/src/styles/`

## 🚢 Deployment

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy the dist/ directory
```

### Backend (Heroku/Railway/DigitalOcean)
1. Set environment variables
2. Update `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS`
3. Use production WSGI server (Gunicorn)
4. Consider migrating to PostgreSQL

## 📚 Additional Resources

- [Backend README](./backend/README.md) - Detailed backend documentation
- [Django Docs](https://docs.djangoproject.com/)
- [DRF Docs](https://www.django-rest-framework.org/)
- [React Router Docs](https://reactrouter.com/)
- [Tailwind CSS Docs](https://tailwindcss.com/)

## 🤝 Contributing

This is a complete full-stack application. Feel free to:
- Add new features
- Migrate to real database
- Enhance UI/UX
- Add tests
- Improve documentation

## 📄 License

Development project for HR Attendance Dashboard.
