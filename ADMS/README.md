# Django Attendance Management System (ADMS)

A comprehensive Django-based attendance management system with QR code scanning functionality for browser-based attendance marking.

## System Architecture

### Key Features
- **Separate Dashboards**: Dedicated user and admin dashboards
- **QR Code Attendance**: Users scan QR codes to mark attendance
- **Live Updates**: Real-time attendance tracking for administrators
- **Security**: Secure token-based QR sessions with expiration
- **Prevention**: Multiple attendance prevention per user per day

### Technology Stack
- **Backend**: Django 6.0.1
- **Frontend**: Bootstrap 5, HTML5, JavaScript
- **QR Scanning**: html5-qrcode library
- **Database**: SQLite (configurable)
- **Authentication**: Django's built-in authentication system

## Models

### Employee
- Links Django User to employee profile
- Contains employee ID and department information
- One-to-one relationship with Django User model

### QRSession
- Generates unique session tokens (UUID)
- 15-minute expiration time
- Tracks who created the session
- Active/inactive status

### Attendance
- Records daily attendance per employee
- Prevents duplicate entries per day
- Tracks marking method (QR or Manual)
- Links to QR session for audit trail

## URL Structure

### User URLs
- `/user-dashboard/` - User dashboard with QR scanner
- `/qr-scan/<session_token>/` - QR code processing endpoint

### Admin URLs
- `/admin-attendance/` - Live attendance dashboard
- `/api/generate-qr-session/` - Generate new QR session
- `/api/live-attendance/` - Get live attendance data

## Security Features

1. **Authentication Required**: All attendance features require login
2. **Session Validation**: QR sessions are validated for expiration and activity
3. **Duplicate Prevention**: Users can only mark attendance once per day
4. **Admin Permissions**: QR generation restricted to staff users
5. **CSRF Protection**: All POST requests are CSRF protected

## Usage Flow

### For Users
1. Login to the system
2. Navigate to user dashboard (`/user-dashboard/`)
3. Click "Start QR Scan" to activate camera
4. Point camera at QR code displayed by admin
5. System automatically processes attendance
6. Success message shows attendance details

### For Admins
1. Login as staff user
2. Navigate to admin attendance dashboard (`/admin-attendance/`)
3. Click "Generate New QR Code"
4. Optional: Add session description
5. Display generated QR code to employees
6. Monitor live attendance updates
7. Download QR code if needed

## QR Code Generation

- **Token**: UUID-based secure tokens
- **Expiration**: 15 minutes from creation
- **URL Format**: `https://domain.com/qr-scan/<uuid>/`
- **Validation**: Checks for expiration and active status

## Browser-Based Scanning

The system uses html5-qrcode library which:
- Works with device cameras
- Supports multiple QR code formats
- Provides real-time scanning feedback
- Handles camera permissions gracefully

## Live Updates

Admin dashboard features:
- **Auto-refresh**: Updates every 5 seconds (optional)
- **Manual refresh**: Button for immediate updates
- **Summary stats**: Present, absent, late counts
- **Detailed table**: User, date, time, status, method

## Installation & Setup

1. Install dependencies:
   ```bash
   pip install django-jazzmin
   ```

2. Run migrations:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

3. Create superuser:
   ```bash
   python manage.py createsuperuser
   ```

4. Run development server:
   ```bash
   python manage.py runserver
   ```

## Data Management

### Creating Employee Profiles
1. Create Django users first
2. Link users to Employee model via admin interface
3. Assign unique employee IDs
4. Set departments as needed

### Attendance Records
- Automatically created when users scan QR codes
- Manual entries possible via admin interface
- Historical data maintained for reporting
- Unique constraint prevents duplicates

## Error Handling

### Common Issues
- **Camera Access**: Users must grant camera permissions
- **QR Expiration**: Sessions expire after 15 minutes
- **Duplicate Attendance**: Users cannot mark twice per day
- **Invalid QR**: System validates QR session tokens

### User Feedback
- Clear error messages for common issues
- Success confirmations with attendance details
- Visual indicators for scan status
- Real-time validation feedback

## Browser Compatibility

- **Modern Browsers**: Chrome, Firefox, Safari, Edge
- **Camera Support**: Requires device with camera
- **HTTPS**: Camera access requires HTTPS in production
- **Mobile Friendly**: Responsive design for mobile devices

## Security Considerations

- Always use HTTPS in production
- Implement rate limiting for QR generation
- Consider IP-based restrictions for admin functions
- Regular session cleanup for expired QR codes
- Audit trail maintained through attendance records

## Future Enhancements

- **Geolocation**: Add location validation
- **Face Recognition**: Enhanced security options
- **Mobile App**: Native mobile application
- **Analytics**: Detailed attendance reporting
- **Notifications**: Email/SMS notifications
- **API**: RESTful API for third-party integration