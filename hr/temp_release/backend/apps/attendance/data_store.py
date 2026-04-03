"""
In-memory data store for attendance records.
"""
from .models import AttendanceRecord
from datetime import datetime


class AttendanceStore:
    """In-memory attendance storage."""
    
    def __init__(self):
        # Initialize with mock data
        self.records = {
            1: AttendanceRecord(1, 1, 'Emma Thompson', 'Engineering', '2026-02-28', '08:45', '17:30', '8h 45m', 'Present'),
            2: AttendanceRecord(2, 2, 'James Wilson', 'Marketing', '2026-02-28', '09:22', '18:15', '8h 53m', 'Late'),
            3: AttendanceRecord(3, 3, 'Sarah Chen', 'HR', '2026-02-28', '08:00', '17:00', '9h 00m', 'Present'),
            4: AttendanceRecord(4, 4, 'Michael Brown', 'Finance', '2026-02-28', '—', '—', '—', 'Absent'),
            5: AttendanceRecord(5, 5, 'Jessica Davis', 'Operations', '2026-02-28', '—', '—', '—', 'Leave'),
            6: AttendanceRecord(6, 6, 'Robert Martinez', 'Sales', '2026-02-28', '09:05', '18:00', '8h 55m', 'Present'),
            7: AttendanceRecord(7, 7, 'Lisa Anderson', 'Engineering', '2026-02-28', '08:30', '17:45', '9h 15m', 'Present'),
            8: AttendanceRecord(8, 8, 'David Taylor', 'Marketing', '2026-02-28', '09:45', '18:30', '8h 45m', 'Late'),
            9: AttendanceRecord(9, 9, 'Amanda White', 'Finance', '2026-02-28', '08:55', '17:55', '9h 00m', 'Present'),
            10: AttendanceRecord(10, 10, 'Christopher Lee', 'Engineering', '2026-02-28', '08:20', '17:20', '9h 00m', 'Present'),
            11: AttendanceRecord(11, 11, 'Michelle Johnson', 'HR', '2026-02-28', '08:00', '17:00', '9h 00m', 'Present'),
            12: AttendanceRecord(12, 12, 'Kevin Garcia', 'Sales', '2026-02-28', '—', '—', '—', 'Absent'),
            13: AttendanceRecord(13, 13, 'Stephanie Harris', 'Operations', '2026-02-28', '09:30', '18:15', '8h 45m', 'Late'),
            14: AttendanceRecord(14, 14, 'Daniel Clark', 'Engineering', '2026-02-28', '08:15', '17:30', '9h 15m', 'Present'),
            15: AttendanceRecord(15, 16, 'Thomas Robinson', 'Finance', '2026-02-28', '08:50', '17:50', '9h 00m', 'Present'),
        }
        self.next_id = 16
    
    def all(self):
        """Get all attendance records."""
        return list(self.records.values())
    
    def get(self, record_id):
        """Get attendance record by ID."""
        return self.records.get(record_id)
    
    def filter(self, **kwargs):
        """Filter attendance records."""
        results = self.records.values()
        
        if 'date' in kwargs and kwargs['date']:
            results = [r for r in results if r.date == kwargs['date']]
        
        if 'dept' in kwargs and kwargs['dept']:
            results = [r for r in results if r.employee_dept == kwargs['dept']]
        
        if 'status' in kwargs and kwargs['status']:
            results = [r for r in results if r.status == kwargs['status']]
        
        if 'employee_id' in kwargs and kwargs['employee_id']:
            results = [r for r in results if r.employee_id == int(kwargs['employee_id'])]
        
        if 'search' in kwargs and kwargs['search']:
            search = kwargs['search'].lower()
            results = [r for r in results if search in r.employee_name.lower()]
        
        return list(results)
    
    def create(self, data):
        """Create new attendance record."""
        record = AttendanceRecord(id=self.next_id, **data)
        self.records[self.next_id] = record
        self.next_id += 1
        return record
    
    def update(self, record_id, data):
        """Update attendance record."""
        record = self.records.get(record_id)
        if record:
            for key, value in data.items():
                if hasattr(record, key):
                    setattr(record, key, value)
            record.updated_at = datetime.now().isoformat()
        return record
    
    def summary(self, date='2026-02-28'):
        """Get attendance summary for a date."""
        records = self.filter(date=date)
        total = len(records)
        present = len([r for r in records if r.status == 'Present'])
        late = len([r for r in records if r.status == 'Late'])
        absent = len([r for r in records if r.status == 'Absent'])
        leave = len([r for r in records if r.status == 'Leave'])
        
        attendance_rate = round((present + late) / total * 100, 1) if total else 0
        
        return {
            'date': date,
            'present': present,
            'late': late,
            'absent': absent,
            'leave': leave,
            'total': total,
            'attendance_rate': attendance_rate,
        }
    
    def monthly_trend(self):
        """Get 12-month attendance trend."""
        return [
            {'month': 'Mar 25', 'present': 82, 'absent': 11, 'late': 7},
            {'month': 'Apr 25', 'present': 86, 'absent': 9, 'late': 5},
            {'month': 'May 25', 'present': 84, 'absent': 10, 'late': 6},
            {'month': 'Jun 25', 'present': 79, 'absent': 14, 'late': 7},
            {'month': 'Jul 25', 'present': 73, 'absent': 18, 'late': 9},
            {'month': 'Aug 25', 'present': 80, 'absent': 12, 'late': 8},
            {'month': 'Sep 25', 'present': 85, 'absent': 9, 'late': 6},
            {'month': 'Oct 25', 'present': 87, 'absent': 8, 'late': 5},
            {'month': 'Nov 25', 'present': 83, 'absent': 11, 'late': 6},
            {'month': 'Dec 25', 'present': 75, 'absent': 15, 'late': 10},
            {'month': 'Jan 26', 'present': 88, 'absent': 7, 'late': 5},
            {'month': 'Feb 26', 'present': 86, 'absent': 9, 'late': 5},
        ]
    
    def late_by_dept(self):
        """Get late incidents by department."""
        return [
            {'dept': 'Sales', 'late': 20},
            {'dept': 'Operations', 'late': 15},
            {'dept': 'Engineering', 'late': 12},
            {'dept': 'Finance', 'late': 7},
            {'dept': 'Marketing', 'late': 8},
            {'dept': 'HR', 'late': 5},
        ]


# Global attendance store instance
attendance_store = AttendanceStore()
