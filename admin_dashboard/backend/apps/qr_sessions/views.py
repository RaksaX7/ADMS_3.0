"""
QR Session views with expiry logic.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from datetime import datetime, timedelta

from .data_store import qr_session_store
from apps.audit.data_store import audit_store


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def session_list_create(request):
    """
    List QR sessions or create new session.
    """
    if request.method == 'GET':
        sessions = qr_session_store.all()
        result = []
        for s in sessions:
            result.append({
                'id': s.id,
                'session_code': s.session_code,
                'created_at': s.created_at,
                'expires_at': s.expires_at,
                'status': s.status,
                'scan_count': s.scan_count,
                'is_expired': datetime.now() > datetime.fromisoformat(s.expires_at) if s.status == 'Active' else False,
            })
        return Response(result)
    
    elif request.method == 'POST':
        expiry_minutes = request.data.get('expiry_minutes', 5)
        qr_session_store.QR_EXPIRY_MINUTES = max(1, min(expiry_minutes, 30))
        
        session = qr_session_store.create_session()
        
        audit_store.create({
            'user': 'HR',
            'action': f'Created QR session {session.session_code} (expires in {qr_session_store.QR_EXPIRY_MINUTES} min)',
            'log_type': 'QR Session',
        })
        
        return Response({
            'id': session.id,
            'session_code': session.session_code,
            'created_at': session.created_at,
            'expires_at': session.expires_at,
            'expiry_minutes': qr_session_store.QR_EXPIRY_MINUTES,
            'status': session.status,
        }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def session_detail(request, pk):
    """
    Get session details.
    """
    session = qr_session_store.sessions.get(pk)
    
    if not session:
        return Response(
            {"detail": "Session not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    return Response({
        'id': session.id,
        'session_code': session.session_code,
        'created_at': session.created_at,
        'expires_at': session.expires_at,
        'status': session.status,
        'scan_count': session.scan_count,
        'is_expired': datetime.now() > datetime.fromisoformat(session.expires_at) if session.status == 'Active' else False,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def end_session(request, pk):
    """
    End an active QR session.
    """
    session = qr_session_store.end_session(pk)
    
    if not session:
        return Response(
            {"detail": "Session not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    audit_store.create({
        'user': 'HR',
        'action': f'Ended QR session {session.session_code}',
        'log_type': 'QR Session',
    })
    
    return Response({
        'id': session.id,
        'session_code': session.session_code,
        'status': session.status,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def scan_qr(request):
    """
    Scan QR code and mark attendance.
    Validates session expiry before processing.
    """
    session_code = request.data.get('session_code')
    employee_id = request.data.get('employee_id')
    
    if not session_code or not employee_id:
        return Response(
            {"detail": "session_code and employee_id are required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if not qr_session_store.is_valid(session_code):
        return Response(
            {"detail": "QR session is expired or invalid"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    for session in qr_session_store.sessions.values():
        if session.session_code == session_code:
            qr_session_store.increment_scan(session.id)
            
            audit_store.create({
                'user': 'System',
                'action': f'Employee {employee_id} scanned QR session {session_code}',
                'log_type': 'QR Scan',
            })
            
            return Response({
                'message': 'Attendance recorded successfully',
                'session_code': session_code,
                'scan_count': session.scan_count,
            })
    
    return Response(
        {"detail": "Session not found"},
        status=status.HTTP_404_NOT_FOUND
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def active_session(request):
    """
    Get current active session.
    """
    active = qr_session_store.get_active()
    
    if not active:
        return Response({'active_session': None})
    
    session = active[0]
    return Response({
        'active_session': {
            'id': session.id,
            'session_code': session.session_code,
            'expires_at': session.expires_at,
            'status': session.status,
        }
    })
