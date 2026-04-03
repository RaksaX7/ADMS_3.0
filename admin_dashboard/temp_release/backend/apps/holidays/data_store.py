"""
In-memory data store for holidays.
"""
from .models import Holiday


class HolidayStore:
    """In-memory holiday storage."""
    
    def __init__(self):
        # Initialize with mock data
        self.holidays = {
            1: Holiday(1, "New Year's Day", '2026-01-01', 'Public', 'National public holiday'),
            2: Holiday(2, 'Martin Luther King Jr. Day', '2026-01-19', 'Public', 'National public holiday'),
            3: Holiday(3, "Presidents' Day", '2026-02-16', 'Public', 'National public holiday'),
            4: Holiday(4, 'Company Anniversary', '2026-03-15', 'Company', 'Company founding day — office closed'),
            5: Holiday(5, 'Memorial Day', '2026-05-25', 'Public', 'National public holiday'),
            6: Holiday(6, 'Independence Day', '2026-07-04', 'Public', 'National public holiday'),
            7: Holiday(7, 'Mid-Year Review Day', '2026-06-30', 'Company', 'Office closed for annual review'),
            8: Holiday(8, 'Labor Day', '2026-09-07', 'Public', 'National public holiday'),
            9: Holiday(9, 'Thanksgiving Day', '2026-11-26', 'Public', 'National public holiday'),
            10: Holiday(10, 'Christmas Day', '2026-12-25', 'Public', 'National public holiday'),
        }
        self.next_id = 11
    
    def all(self):
        """Get all holidays."""
        return sorted(list(self.holidays.values()), key=lambda h: h.date)
    
    def get(self, holiday_id):
        """Get holiday by ID."""
        return self.holidays.get(holiday_id)
    
    def filter(self, **kwargs):
        """Filter holidays."""
        results = self.holidays.values()
        
        if 'year' in kwargs and kwargs['year']:
            year = str(kwargs['year'])
            results = [h for h in results if h.date.startswith(year)]
        
        if 'month' in kwargs and kwargs['month']:
            month = str(kwargs['month']).zfill(2)
            results = [h for h in results if h.date[5:7] == month]
        
        if 'holiday_type' in kwargs and kwargs['holiday_type']:
            results = [h for h in results if h.type == kwargs['holiday_type']]
        
        return sorted(list(results), key=lambda h: h.date)
    
    def create(self, data):
        """Create new holiday."""
        holiday = Holiday(id=self.next_id, **data)
        self.holidays[self.next_id] = holiday
        self.next_id += 1
        return holiday
    
    def update(self, holiday_id, data):
        """Update holiday."""
        holiday = self.holidays.get(holiday_id)
        if holiday:
            for key, value in data.items():
                if hasattr(holiday, key):
                    setattr(holiday, key, value)
            holiday.updated_at = datetime.now().isoformat()
        return holiday
    
    def delete(self, holiday_id):
        """Delete holiday."""
        if holiday_id in self.holidays:
            del self.holidays[holiday_id]
            return True
        return False
    
    def by_month(self, year, month):
        """Get holidays for a specific month."""
        holidays = self.filter(year=year, month=month)
        return {
            'year': year,
            'month': month,
            'holidays': [h.__dict__ for h in holidays]
        }


# Global holiday store instance
holiday_store = HolidayStore()
