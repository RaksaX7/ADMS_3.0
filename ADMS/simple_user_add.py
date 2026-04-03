#!/usr/bin/env python
"""
Simple script to add missing users directly to the database
"""
import sqlite3
import hashlib
import secrets
import datetime

def add_user_to_db(username, password, email, is_superuser=False, is_staff=False):
    """Add a user directly to the SQLite database"""
    
    # Connect to the database
    conn = sqlite3.connect('ADMS/db.sqlite3')
    cursor = conn.cursor()
    
    # Check if user already exists
    cursor.execute("SELECT id FROM auth_user WHERE username = ?", (username,))
    if cursor.fetchone():
        print(f"User '{username}' already exists")
        conn.close()
        return
    
    # Generate password hash (Django uses PBKDF2)
    algorithm = 'pbkdf2_sha256'
    iterations = 260000
    salt = secrets.token_hex(12)
    
    # Create the password hash
    dk = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), iterations)
    hash_value = dk.hex()
    password_hash = f"{algorithm}${iterations}${salt}${hash_value}"
    
    # Get current datetime
    now = datetime.datetime.now().isoformat()
    
    # Insert user
    cursor.execute("""
        INSERT INTO auth_user (password, last_login, is_superuser, username, first_name, last_name, email, is_staff, is_active, date_joined)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (password_hash, None, is_superuser, username, '', '', email, is_staff, True, now))
    
    user_id = cursor.lastrowid
    
    # Create employee record
    employee_id = f"EMP{user_id:04d}"
    cursor.execute("""
        INSERT INTO accounts_employee (user_id, employee_id, department, is_active, role, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (user_id, employee_id, "General", True, "USER", now))
    
    conn.commit()
    conn.close()
    
    print(f"Created user: {username} with password: {password}")

def main():
    # Add admin1 user
    add_user_to_db('admin1', 'admin 123', 'admin1@example.com', True, True)
    
    # Add shan user
    add_user_to_db('shan', 'shan123', 'shan@example.com', False, False)
    
    print("\nUser creation complete!")

if __name__ == '__main__':
    main()
