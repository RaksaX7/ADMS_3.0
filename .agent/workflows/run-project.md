---
description: How to run the decoupled HR Dashboard project
---

To get the full system running, follow these steps in two separate terminal windows:

### Window 1: Backend (Django API)
1. Navigate to the Django project root:
   ```powershell
   cd d:\backup\5\CODE\ADMS\ADMS
   ```
2. Start the DRF server:
   ```powershell
   python manage.py runserver 0.0.0.0:8000
   ```

### Window 2: React Admin Dashboard (NEW)
1. Navigate to the React project root:
   ```powershell
   cd d:\backup\5\CODE\hr
   ```
2. Start the Vite dev server at port 5327:
   ```powershell
   npm run dev -- --port 5327 --host
   ```

### ⚠️ IMPORTANT: Which URL to use?

| System | URL | Purpose |
|---|---|---|
| **React Admin Dashboard (NEW)** | **http://localhost:5327** | The redesigned Admin dashboard based on Figma — USE THIS |
| Django template HR (OLD) | http://localhost:8000 | Legacy HTML HR pages — do NOT use for admin activities |

### Access & Login for Admin Dashboard
- **URL**: [http://localhost:5327](http://localhost:5327)
- **User**: `admin`
- **Pass**: `admin123`

> Non-staff accounts (e.g. `HR1`) will be blocked at the login page and redirected back out.
