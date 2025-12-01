#!/usr/bin/env python3
"""
Script to create or update a user with admin privileges
Usage: python admin.py
"""

import asyncio

import sys
import os

# Add the backend directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from passlib.context import CryptContext
from app.core.database import async_session
from app.models.user import User

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def create_or_update_admin_user(email: str, username: str, password: str):
    """Create or update a user with admin privileges."""
    
    async with async_session() as session:
        try:
            # Check if user already exists (by email or username)
            result = await session.execute(
                select(User).where((User.email == email) | (User.username == username))
            )
            existing_user = result.scalar_one_or_none()
            
            if existing_user:
                # Update existing user
                print(f"User found with email: {existing_user.email}, username: {existing_user.username}")
                
                # Update password and admin status
                existing_user.hashed_password = pwd_context.hash(password)
                existing_user.is_superuser = True
                existing_user.is_active = True
                
                # Update email and username if different
                if existing_user.email != email:
                    existing_user.email = email
                    print(f"Updated email to: {email}")
                    
                if existing_user.username != username:
                    existing_user.username = username
                    print(f"Updated username to: {username}")
                
                print(f"Updated user '{username}' with admin privileges")
                
            else:
                # Create new user
                hashed_password = pwd_context.hash(password)
                new_user = User(
                    email=email,
                    username=username,
                    hashed_password=hashed_password,
                    is_superuser=True,
                    is_active=True
                )
                session.add(new_user)
                print(f"Created new admin user '{username}' with email '{email}'")
            
            await session.commit()
            print("User operation completed successfully!")
            
            # Verify the user
            result = await session.execute(select(User).where(User.email == email))
            verified_user = result.scalar_one_or_none()
            
            if verified_user:
                print(f"Verification:")
                print(f"   Email: {verified_user.email}")
                print(f"   Username: {verified_user.username}")
                print(f"   Is Admin: {verified_user.is_superuser}")
                print(f"   Is Active: {verified_user.is_active}")
                print(f"   User ID: {verified_user.id}")
            else:
                print("Verification failed - user not found after creation/update")
                
        except SQLAlchemyError as exc:
            await session.rollback()
            print(f"Database error: {exc}")
            sys.exit(1)
        except Exception as exc:
            await session.rollback()
            print(f"Unexpected error: {exc}")
            sys.exit(1)

async def main():
    """Main function to create the specific admin user."""
    
    # User details from request
    email = "stephenaddo201@gmail.com"
    username = "Stephen1"
    password = "password"
    
    print("Creating/updating admin user...")
    print(f"   Email: {email}")
    print(f"   Username: {username}")
    print("   Admin: Yes")
    print()
    
    await create_or_update_admin_user(email, username, password)

if __name__ == "__main__":
    asyncio.run(main())