"""
QR Session data store with expiry logic.
"""
from datetime import datetime, timedelta


class QRSession:
    def __init__(self, id, session_code, created_at, expires_at, status='Active', scan_count=0):
        self.id = id
        self.session_code = session_code
        self.created_at = created_at
        self.expires_at = expires_at
        self.status = status
        self.scan_count = scan_count


class QRSessionStore:
    QR_EXPIRY_MINUTES = 5
    
    def __init__(self):
        now = datetime.now()
        self.sessions = {
            1: QRSession(
                1, 'SES-018',
                (now - timedelta(days=1)).isoformat(),
                (now - timedelta(days=1, hours=-15)).isoformat(),
                'Completed', 87
            ),
            2: QRSession(
                2, 'SES-017',
                (now - timedelta(days=2)).isoformat(),
                (now - timedelta(days=2, hours=-16)).isoformat(),
                'Completed', 91
            ),
            3: QRSession(
                3, 'SES-016',
                (now - timedelta(days=3)).isoformat(),
                (now - timedelta(days=3, hours=-16)).isoformat(),
                'Completed', 79
            ),
        }
        self.next_id = 4
    
    def create_session(self):
        now = datetime.now()
        session = QRSession(
            id=self.next_id,
            session_code=f'SES-{20 + self.next_id:03d}',
            created_at=now.isoformat(),
            expires_at=(now + timedelta(minutes=self.QR_EXPIRY_MINUTES)).isoformat(),
            status='Active',
            scan_count=0
        )
        self.sessions[self.next_id] = session
        self.next_id += 1
        return session
    
    def end_session(self, session_id):
        session = self.sessions.get(session_id)
        if session and session.status == 'Active':
            session.status = 'Completed'
        return session
    
    def increment_scan(self, session_id):
        session = self.sessions.get(session_id)
        if session and session.status == 'Active':
            session.scan_count += 1
        return session
    
    def is_valid(self, session_code):
        now = datetime.now()
        for session in self.sessions.values():
            if session.session_code == session_code:
                if session.status == 'Active':
                    expires = datetime.fromisoformat(session.expires_at)
                    if now < expires:
                        return True
                    else:
                        session.status = 'Expired'
        return False
    
    def all(self):
        return list(self.sessions.values())
    
    def get_active(self):
        now = datetime.now()
        active = []
        for session in self.sessions.values():
            if session.status == 'Active':
                expires = datetime.fromisoformat(session.expires_at)
                if now < expires:
                    active.append(session)
                else:
                    session.status = 'Expired'
        return active


qr_session_store = QRSessionStore()
