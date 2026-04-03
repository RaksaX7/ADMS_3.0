from accounts.models import Employee

updated = Employee.objects.filter(leave_balance=15).update(leave_balance=5)
print(f'Updated {updated} employees: annual leave balance set to 5 days.')
