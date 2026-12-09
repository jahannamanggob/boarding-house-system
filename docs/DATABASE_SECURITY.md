
# Database Security Documentation

## Overview

The Boarding House Management System uses Supabase Authentication and Row Level Security (RLS) to protect user accounts and database records.

The system has two user roles:

- Administrator
- Tenant

Each role has different permissions.

## 1. User Authentication

Supabase Authentication handles user registration and login.

- Tenants can register using the registration page.
- Newly registered tenants receive a pending approval status.
- Administrators approve or reject tenant registrations.
- Only approved tenants can access tenant features.
- Administrators use a separately created administrator account.

## 2. Role-Based Access

The system checks the user's role before providing access to protected features.

### Administrator Permissions

Administrators can:

- Manage rooms.
- Approve or reject tenant registrations.
- Assign tenants to rooms.
- Manage electricity charges.
- Generate monthly bills.
- Record tenant payments.
- Manage cleaning schedules.
- Post and delete announcements.
- View dashboard information.

### Tenant Permissions

Approved tenants can:

- View their own profile.
- View their assigned room.
- View their own bills.
- View their payment records.
- View applicable cleaning schedules.
- Read announcements.

## 3. Row Level Security (RLS)

Row Level Security is a PostgreSQL security feature that controls which records users can access or modify.

RLS policies are applied to the system's database tables.

The policies help ensure that:

- Administrators can manage authorized records.
- Tenants can only access their permitted information.
- Tenants cannot view other tenants' private bills or payment records.
- Pending and rejected tenants cannot access approved tenant features.
- Unauthorized users cannot modify protected information.

## 4. Database Protection

The system uses the following security measures:

- Authentication is required for protected features.
- User roles determine available permissions.
- RLS policies restrict database access.
- Foreign keys maintain relationships between records.
- Database functions handle selected protected operations.
- Environment variables store the Supabase project configuration.

## 5. Profile Picture Security

The system uses a Supabase Storage bucket named `profile-pictures`.

- Authenticated users can upload their own profile pictures.
- File operations are restricted to the user's own folder.
- The system validates supported image formats and file sizes.
- A database function updates the user's own profile picture path.

Note: The bucket is public for image viewing, while upload, update, and delete operations are restricted by storage policies.

## Conclusion

The system combines Supabase Authentication, role-based access, Row Level Security, and storage policies to protect user information and control access to boarding house management features.
