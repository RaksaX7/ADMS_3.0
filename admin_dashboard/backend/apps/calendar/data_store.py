"""
Calendar data store for team and personal calendar views.
"""
from datetime import datetime


class CalendarEvent:
    def __init__(self, id, employee_id, employee_name, event_type, title, date, end_date=None, color='#22d3ee'):
        self.id = id
        self.employee_id = employee_id
        self.employee_name = employee_name
        self.event_type = event_type
        self.title = title
        self.date = date
        self.end_date = end_date
        self.color = color


class CalendarStore:
    def __init__(self):
        self.events = {}
        self.next_id = 1
    
    def add_event(self, data):
        event = CalendarEvent(id=self.next_id, **data)
        self.events[self.next_id] = event
        self.next_id += 1
        return event
    
    def get_team_calendar(self, team_ids=None):
        events = []
        
        from apps.attendance.data_store import attendance_store
        from apps.leaves.data_store import leave_store
        from apps.shifts.data_store import shift_store
        
        for record in attendance_store.all():
            if team_ids and record.employee_id not in team_ids:
                continue
            
            if record.status in ['Late']:
                events.append({
                    'id': f'att-{record.id}',
                    'type': 'attendance',
                    'title': f'{record.employee_name} - Late',
                    'date': record.date,
                    'color': '#f59e0b',
                    'employee_id': record.employee_id,
                })
        
        for leave in leave_store.all():
            if team_ids and leave.employee_id not in team_ids:
                continue
            
            if leave.status == 'Approved':
                events.append({
                    'id': f'leave-{leave.id}',
                    'type': 'leave',
                    'title': f'{leave.employee_name} - {leave.leave_type}',
                    'date': leave.from_date,
                    'end_date': leave.to_date,
                    'color': '#8b5cf6',
                    'employee_id': leave.employee_id,
                })
        
        return events
    
    def get_personal_calendar(self, employee_id):
        events = []
        
        from apps.attendance.data_store import attendance_store
        from apps.leaves.data_store import leave_store
        from apps.holidays.data_store import holiday_store
        
        for record in attendance_store.filter(employee_id=str(employee_id)):
            if record.status == 'Late':
                events.append({
                    'id': f'att-{record.id}',
                    'type': 'attendance',
                    'title': 'Late Arrival',
                    'date': record.date,
                    'color': '#f59e0b',
                })
        
        for leave in leave_store.filter(employee_id=str(employee_id)):
            if leave.status == 'Approved':
                events.append({
                    'id': f'leave-{leave.id}',
                    'type': 'leave',
                    'title': leave.leave_type,
                    'date': leave.from_date,
                    'end_date': leave.to_date,
                    'color': '#8b5cf6',
                })
        
        for holiday in holiday_store.all():
            events.append({
                'id': f'holiday-{holiday.id}',
                'type': 'holiday',
                'title': holiday.name,
                'date': holiday.date,
                'color': '#10b981',
            })
        
        return events


calendar_store = CalendarStore()
