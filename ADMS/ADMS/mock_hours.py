import os
import sys
import django
from datetime import time, timedelta
import random

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ADMS.settings')
django.setup()

from accounts.models import Attendance
from django.utils import timezone

today = timezone.now().date()
count = 0

for i in range(5):
    target_date = today - timedelta(days=i)
    if target_date.weekday() >= 5: # Skip weekends
        continue
    
    # Give all attendance records on this valid weekday a realistic check out time
    atts_on_day = Attendance.objects.filter(date=target_date)
    for a in atts_on_day:
        hours = random.randint(6, 9)
        mins = random.randint(0, 59)
        a.check_in_time = time(9, 0)
        a.check_out_time = time(9 + hours, mins)
        a.work_hours = f'{hours}h {mins}m'
        a.status = 'PRESENT'
        a.save()
        count += 1

print(f'Done! Successfully injected realistic hours for {count} attendance records this week.')
