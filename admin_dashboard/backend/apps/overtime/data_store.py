"""
Overtime data store.
"""
from datetime import datetime


class OvertimeRecord:
    def __init__(self, id, employee_id, employee_name, date, hours, reason, status='Pending', approved_by=None, approved_at=None, created_at=None):
        self.id = id
        self.employee_id = employee_id
        self.employee_name = employee_name
        self.date = date
        self.hours = hours
        self.reason = reason
        self.status = status
        self.approved_by = approved_by
        self.approved_at = approved_at
        self.created_at = created_at or datetime.now().isoformat()


class OvertimeStore:
    def __init__(self):
        self.records = {
            1: OvertimeRecord(1, 1, 'Emma Thompson', '2026-02-20', 3, 'Project deadline completion'),
            2: OvertimeRecord(2, 2, 'James Wilson', '2026-02-21', 2, 'Month-end reporting'),
            3: OvertimeRecord(3, 3, 'Sarah Chen', '2026-02-22', 4, 'Emergency server maintenance', 'Approved', 'Manager'),
        }
        self.next_id = 4
    
    def all(self):
        return list(self.records.values())
    
    def get(self, record_id):
        return self.records.get(record_id)
    
    def filter(self, employee_id=None, status=None):
        results = self.records.values()
        
        if employee_id:
            results = [r for r in results if r.employee_id == int(employee_id)]
        
        if status:
            results = [r for r in results if r.status == status]
        
        return list(results)
    
    def create(self, data):
        record = OvertimeRecord(id=self.next_id, **data)
        self.records[self.next_id] = record
        self.next_id += 1
        return record
    
    def approve(self, record_id, approved_by):
        record = self.records.get(record_id)
        if record and record.status == 'Pending':
            record.status = 'Approved'
            record.approved_by = approved_by
            record.approved_at = datetime.now().isoformat()
        return record
    
    def reject(self, record_id):
        record = self.records.get(record_id)
        if record and record.status == 'Pending':
            record.status = 'Rejected'
        return record
    
    def total_hours(self, employee_id):
        records = self.filter(employee_id=str(employee_id), status='Approved')
        return sum(r.hours for r in records)


overtime_store = OvertimeStore()
