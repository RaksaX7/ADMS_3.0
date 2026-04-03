"""
In-memory data store for users and company settings.
"""
from .models import User, CompanySettings


class UserStore:
    """In-memory user storage."""
    
    def __init__(self):
        # Initialize with a default admin user
        self.users = {
            1: User(
                id=1,
                username="admin",
                email="admin@company.com",
                password="admin123",  # In production, use hashed passwords
                full_name="HR Administrator",
                job_title="HR Administrator",
                phone="+1-555-0100",
                avatar_initials="HA",
                notification_prefs={
                    "new_leave_request": True,
                    "leave_approved": True,
                    "leave_rejected": True,
                    "attendance_alert": True,
                    "shift_change": True,
                    "system_updates": True,
                },
            )
        }
        self.next_id = 2
        self.company_settings = CompanySettings()
    
    def get_user_by_username(self, username):
        """Get user by username."""
        for user in self.users.values():
            if user.username == username:
                return user
        return None
    
    def get_user_by_id(self, user_id):
        """Get user by ID."""
        return self.users.get(user_id)
    
    def create_user(self, **kwargs):
        """Create a new user."""
        user = User(id=self.next_id, **kwargs)
        self.users[self.next_id] = user
        self.next_id += 1
        return user
    
    def update_user(self, user_id, **kwargs):
        """Update user data."""
        user = self.users.get(user_id)
        if user:
            for key, value in kwargs.items():
                if hasattr(user, key):
                    setattr(user, key, value)
        return user
    
    def get_company_settings(self):
        """Get company settings."""
        return self.company_settings
    
    def update_company_settings(self, **kwargs):
        """Update company settings."""
        for key, value in kwargs.items():
            if hasattr(self.company_settings, key):
                setattr(self.company_settings, key, value)
        return self.company_settings


# Global user store instance
user_store = UserStore()
