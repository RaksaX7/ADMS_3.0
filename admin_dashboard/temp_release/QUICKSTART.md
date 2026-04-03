# 🚀 Quick Start Guide - HR Attendance Dashboard

Get the full-stack HR Attendance Dashboard running in 5 minutes!

## Prerequisites Check

Before starting, make sure you have:
- ✅ **Node.js** 18+ installed → `node --version`
- ✅ **Python** 3.11+ installed → `python --version`
- ✅ **npm** installed → `npm --version`
- ✅ **pip** installed → `pip --version`

## Step 1️⃣: Start the Backend (Django)

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies (one time only)
pip install -r requirements.txt

# Copy environment file (one time only)
cp .env.example .env

# Start Django server
python manage.py runserver 8000
```

**✅ Backend should now be running at http://localhost:8000**

### Alternative (Using Helper Scripts):

**Linux/Mac:**
```bash
cd backend
chmod +x run.sh
./run.sh
```

**Windows:**
```bash
cd backend
run.bat
```

## Step 2️⃣: Start the Frontend (React)

Open a **new terminal window** (keep backend running):

```bash
# Make sure you're in the root directory (not in /backend)
cd ..  # if you're still in /backend

# Install Node dependencies (one time only)
npm install

# Start development server
npm run dev
```

**✅ Frontend should now be running at http://localhost:5173**

## Step 3️⃣: Access the Application

1. **Open your browser** and go to:
   ```
   http://localhost:5173
   ```

2. **You should see the HR Dashboard!**
   - All pages work with mock data (no backend required)
   - The dashboard includes: Dashboard, Employees, Attendance, Leave Requests, Shifts, Holidays, Reports, Audit Logs, Settings

3. **Try the PDF Export feature**:
   ```
   http://localhost:5173/pdf-export
   ```

## 🔐 Default Login Credentials

If you want to test the backend API:

**Username:** `admin`  
**Password:** `admin123`

## 📡 Testing the Backend API

With the backend running, test it:

```bash
# Option 1: Using the test script
cd backend
pip install requests  # if not already installed
python test_api.py

# Option 2: Using cURL
curl -X POST http://localhost:8000/api/v1/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

## 🎯 What You Have Now

### Frontend Features:
- ✅ 9 fully functional dashboard pages
- ✅ Dark navy theme with cyan accents
- ✅ Interactive charts and visualizations
- ✅ PDF export functionality
- ✅ Responsive design
- ✅ Mock data pre-loaded

### Backend Features:
- ✅ Complete REST API (40+ endpoints)
- ✅ JWT authentication
- ✅ In-memory data storage (no database required)
- ✅ Auto audit logging
- ✅ CORS enabled for frontend
- ✅ Mock data for 20 employees

## 📚 Explore the Pages

1. **Dashboard** (`/`) - KPIs, charts, recent activity
2. **Employees** (`/employees`) - Employee directory with CRUD
3. **Attendance** (`/attendance`) - Daily attendance tracking
4. **Leave Requests** (`/leave-requests`) - Approval workflow
5. **Shifts** (`/shifts`) - Shift scheduling
6. **Holidays** (`/holidays`) - Holiday calendar
7. **Reports** (`/reports`) - Analytics and charts
8. **Audit Logs** (`/audit-logs`) - Activity tracking
9. **Settings** (`/settings`) - User & company settings

## 🔗 API Endpoints

With backend running, visit:
```
http://localhost:8000/api/v1/
```

Key endpoints:
- `/api/v1/auth/login/` - Login
- `/api/v1/employees/` - Employee CRUD
- `/api/v1/attendance/` - Attendance records
- `/api/v1/leaves/` - Leave requests
- `/api/v1/reports/dashboard/` - Dashboard data
- `/api/v1/settings/profile/` - User settings

Full API documentation: [`/backend/README.md`](./backend/README.md)

## 🛠️ Troubleshooting

### Backend won't start?
```bash
# Make sure Python dependencies are installed
cd backend
pip install -r requirements.txt

# Check if port 8000 is already in use
# Linux/Mac: lsof -i :8000
# Windows: netstat -ano | findstr :8000
```

### Frontend won't start?
```bash
# Make sure you're in the root directory (not /backend)
pwd  # should show the project root

# Reinstall dependencies
rm -rf node_modules
npm install

# Try running again
npm run dev
```

### Port conflicts?
```bash
# Backend: Change port in manage.py runserver command
python manage.py runserver 8001

# Frontend: Vite will auto-increment if 5173 is busy
# Or set a custom port in vite.config.ts
```

## 📖 Next Steps

### Connect Frontend to Backend API

Currently, the frontend uses mock data. To connect to the real backend:

1. Create an API client (`/src/app/utils/api.ts`)
2. Replace mock data imports with API calls
3. Add authentication flow
4. Update endpoints to match backend URLs

See [`FULLSTACK_README.md`](./FULLSTACK_README.md) for detailed integration guide.

### Customize the Application

- **Colors**: Edit `/src/styles/theme.css`
- **Mock Data**: Edit `/src/app/data/mockData.ts` (frontend) or `/backend/apps/*/data_store.py` (backend)
- **Pages**: Add new pages in `/src/app/pages/`
- **API**: Add endpoints in `/backend/apps/*/views.py`

### Deploy to Production

- **Frontend**: Build with `npm run build`, deploy to Vercel/Netlify
- **Backend**: Deploy to Heroku/Railway/DigitalOcean
- **Database**: Migrate from in-memory to PostgreSQL

See deployment guides in [`FULLSTACK_README.md`](./FULLSTACK_README.md)

## 🆘 Need Help?

- **Full Documentation**: [`FULLSTACK_README.md`](./FULLSTACK_README.md)
- **Backend Guide**: [`backend/README.md`](./backend/README.md)
- **API Test Script**: `python backend/test_api.py`

## ✨ You're All Set!

You now have a complete, fully-functional HR Attendance Dashboard running locally!

**Frontend**: http://localhost:5173  
**Backend**: http://localhost:8000/api/v1/

Happy coding! 🎉
