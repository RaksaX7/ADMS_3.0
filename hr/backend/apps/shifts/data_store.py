"""
In-memory data store for shifts.
"""
from .models import Shift, ShiftAssignment


class ShiftStore:
    """In-memory shift storage."""
    
    def __init__(self):
        # Initialize with mock data
        self.shifts = {
            1: Shift(1, 'Morning Shift', '07:00', '15:00', '#10b981', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], 45),
            2: Shift(2, 'Day Shift', '09:00', '17:00', '#22d3ee', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], 120),
            3: Shift(3, 'Evening Shift', '14:00', '22:00', '#f59e0b', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], 52),
            4: Shift(4, 'Night Shift', '22:00', '06:00', '#8b5cf6', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], 30),
        }
        self.assignments = {}
        self.next_shift_id = 5
        self.next_assignment_id = 1
    
    def all(self):
        """Get all shifts."""
        return list(self.shifts.values())
    
    def get(self, shift_id):
        """Get shift by ID."""
        return self.shifts.get(shift_id)
    
    def create(self, data):
        """Create new shift."""
        shift = Shift(id=self.next_shift_id, **data)
        self.shifts[self.next_shift_id] = shift
        self.next_shift_id += 1
        return shift
    
    def update(self, shift_id, data):
        """Update shift."""
        shift = self.shifts.get(shift_id)
        if shift:
            for key, value in data.items():
                if hasattr(shift, key):
                    setattr(shift, key, value)
        return shift
    
    def delete(self, shift_id):
        """Delete shift."""
        if shift_id in self.shifts:
            del self.shifts[shift_id]
            return True
        return False
    
    def get_employees(self, shift_id):
        """Get employees assigned to a shift."""
        assignments = [
            a for a in self.assignments.values()
            if a.shift_id == shift_id and a.is_active
        ]
        return assignments
    
    def assign_employees(self, shift_id, employee_ids, assigned_by="Admin"):
        """
        Assign employees to a shift.

        Rule: an employee can only be assigned to
        ONE shift for the same working days.
        If an employee already has an active assignment whose
        shift shares at least one day with the target shift,
        they will be skipped and not re-assigned.
        """
        newly_assigned = 0

        for emp_id in employee_ids:
            # Skip if this employee already has an active assignment
            # on any of the same days as this shift.
            conflict_found = False
            target_shift = self.shifts.get(shift_id)
            target_days = set(target_shift.days) if target_shift else set()

            for a in self.assignments.values():
                if not a.is_active or a.employee_id != emp_id:
                    continue

                existing_shift = self.shifts.get(a.shift_id)
                if not existing_shift:
                    continue

                existing_days = set(existing_shift.days)
                if target_days & existing_days:
                    conflict_found = True
                    break

            if conflict_found:
                continue

            assignment = ShiftAssignment(
                id=self.next_assignment_id,
                shift_id=shift_id,
                employee_id=emp_id,
                assigned_by=assigned_by
            )
            self.assignments[self.next_assignment_id] = assignment
            self.next_assignment_id += 1
            newly_assigned += 1
        
        # Update assigned count based on actual new assignments
        shift = self.shifts.get(shift_id)
        if shift and newly_assigned:
            shift.assigned_count += newly_assigned
    
    def unassign_employees(self, shift_id, employee_ids):
        """Remove employees from a shift."""
        for assignment in list(self.assignments.values()):
            if assignment.shift_id == shift_id and assignment.employee_id in employee_ids:
                assignment.is_active = False
        
        # Update assigned count
        shift = self.shifts.get(shift_id)
        if shift:
            shift.assigned_count = max(0, shift.assigned_count - len(employee_ids))
    
    def weekly_schedule(self):
        """Get weekly schedule."""
        shifts = []
        for shift in self.shifts.values():
            schedule = {}
            for day in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']:
                if day in shift.days:
                    schedule[day] = shift.assigned_count // len(shift.days)
                else:
                    schedule[day] = 0
            
            shifts.append({
                'id': shift.id,
                'name': shift.name,
                'color': shift.color,
                'start_time': shift.start_time,
                'end_time': shift.end_time,
                'schedule': schedule,
                'total': shift.assigned_count,
            })
        
        return {'shifts': shifts}


# Global shift store instance
shift_store = ShiftStore()
