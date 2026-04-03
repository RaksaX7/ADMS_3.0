"""
In-memory data store for employees.
"""
from .models import Employee


class EmployeeStore:
    """In-memory employee storage."""
    
    def __init__(self):
        # Initialize with mock data matching the frontend
        self.employees = {
            1: Employee(1, 'Emma Thompson', 'emma.t@company.com', 'Engineering', 'Senior Developer', 'Active', 14, '2021-06-15', 'ET'),
            2: Employee(2, 'James Wilson', 'james.w@company.com', 'Marketing', 'Marketing Manager', 'Active', 10, '2020-03-22', 'JW'),
            3: Employee(3, 'Sarah Chen', 'sarah.c@company.com', 'HR', 'HR Specialist', 'Active', 12, '2022-01-10', 'SC'),
            4: Employee(4, 'Michael Brown', 'michael.b@company.com', 'Finance', 'Financial Analyst', 'Active', 8, '2019-09-05', 'MB'),
            5: Employee(5, 'Jessica Davis', 'jessica.d@company.com', 'Operations', 'Operations Lead', 'On Leave', 3, '2021-11-20', 'JD'),
            6: Employee(6, 'Robert Martinez', 'robert.m@company.com', 'Sales', 'Sales Representative', 'Active', 15, '2023-02-14', 'RM'),
            7: Employee(7, 'Lisa Anderson', 'lisa.a@company.com', 'Engineering', 'DevOps Engineer', 'Active', 11, '2022-07-08', 'LA'),
            8: Employee(8, 'David Taylor', 'david.t@company.com', 'Marketing', 'Content Strategist', 'Active', 9, '2021-04-30', 'DT'),
            9: Employee(9, 'Amanda White', 'amanda.w@company.com', 'Finance', 'Senior Accountant', 'Active', 13, '2020-08-12', 'AW'),
            10: Employee(10, 'Christopher Lee', 'chris.l@company.com', 'Engineering', 'QA Engineer', 'Active', 7, '2023-05-22', 'CL'),
            11: Employee(11, 'Michelle Johnson', 'michelle.j@company.com', 'HR', 'HR Manager', 'Active', 12, '2019-12-01', 'MJ'),
            12: Employee(12, 'Kevin Garcia', 'kevin.g@company.com', 'Sales', 'Sales Manager', 'Active', 6, '2020-06-18', 'KG'),
            13: Employee(13, 'Stephanie Harris', 'steph.h@company.com', 'Operations', 'Project Coordinator', 'Active', 10, '2022-09-14', 'SH'),
            14: Employee(14, 'Daniel Clark', 'daniel.c@company.com', 'Engineering', 'Tech Lead', 'Active', 14, '2020-01-20', 'DC'),
            15: Employee(15, 'Rachel Lewis', 'rachel.l@company.com', 'Marketing', 'Brand Designer', 'Inactive', 0, '2021-08-03', 'RL'),
            16: Employee(16, 'Thomas Robinson', 'thomas.r@company.com', 'Finance', 'Budget Analyst', 'Active', 9, '2022-03-07', 'TR'),
            17: Employee(17, 'Emily Walker', 'emily.w@company.com', 'Sales', 'Account Executive', 'Active', 11, '2023-01-16', 'EW'),
            18: Employee(18, 'Jason Hall', 'jason.h@company.com', 'Operations', 'Logistics Manager', 'On Leave', 2, '2021-10-25', 'JH'),
            19: Employee(19, 'Nicole Young', 'nicole.y@company.com', 'HR', 'Recruiter', 'Active', 13, '2022-05-09', 'NY'),
            20: Employee(20, 'Steven King', 'steven.k@company.com', 'Engineering', 'Backend Developer', 'Active', 8, '2023-04-01', 'SK'),
        }
        self.next_id = 21
    
    def all(self):
        """Get all employees."""
        return list(self.employees.values())
    
    def get(self, employee_id):
        """Get employee by ID."""
        return self.employees.get(employee_id)
    
    def filter(self, **kwargs):
        """Filter employees."""
        results = self.employees.values()
        
        # Apply filters
        if 'dept' in kwargs and kwargs['dept']:
            results = [e for e in results if e.dept == kwargs['dept']]
        
        if 'status' in kwargs and kwargs['status']:
            results = [e for e in results if e.status == kwargs['status']]
        
        if 'search' in kwargs and kwargs['search']:
            search = kwargs['search'].lower()
            results = [
                e for e in results
                if search in e.name.lower() or
                   search in e.email.lower() or
                   search in e.position.lower()
            ]
        
        return list(results)
    
    def create(self, data):
        """Create new employee."""
        # Auto-generate avatar from name
        if 'avatar' not in data or not data['avatar']:
            parts = data['name'].split()
            data['avatar'] = ''.join(p[0].upper() for p in parts[:2])
        
        employee = Employee(id=self.next_id, **data)
        self.employees[self.next_id] = employee
        self.next_id += 1
        return employee
    
    def update(self, employee_id, data):
        """Update employee."""
        employee = self.employees.get(employee_id)
        if employee:
            for key, value in data.items():
                if hasattr(employee, key):
                    setattr(employee, key, value)
            employee.updated_at = datetime.now().isoformat()
        return employee
    
    def delete(self, employee_id):
        """Soft delete employee (set status to Inactive)."""
        employee = self.employees.get(employee_id)
        if employee:
            employee.status = 'Inactive'
        return employee
    
    def stats(self):
        """Get employee statistics."""
        employees = list(self.employees.values())
        total = len(employees)
        active = len([e for e in employees if e.status == 'Active'])
        on_leave = len([e for e in employees if e.status == 'On Leave'])
        inactive = len([e for e in employees if e.status == 'Inactive'])
        
        # By department
        dept_counts = {}
        for emp in employees:
            dept_counts[emp.dept] = dept_counts.get(emp.dept, 0) + 1
        
        by_dept = [{'dept': dept, 'count': count} for dept, count in dept_counts.items()]
        
        return {
            'total': total,
            'active': active,
            'on_leave': on_leave,
            'inactive': inactive,
            'by_dept': by_dept,
        }


# Global employee store instance
employee_store = EmployeeStore()
