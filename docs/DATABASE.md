# Database Documentation

## Overview

The Boarding House Management System uses Supabase PostgreSQL as its database. It stores information about users, rooms, assignments, electricity charges, bills, payments, cleaning schedules, and announcements.

## Database Tables

The system contains nine main tables.

### 1. profiles
Stores user information.

- id – Primary Key; references the authenticated user.
- full_name – User's full name.
- email – User's email address.
- contact_number – User's contact number.
- role – Admin or tenant.
- approval_status – Pending, approved, or rejected.
- avatar_url – Profile picture path.
- created_at – Registration date.

### 2. rooms
Stores boarding house room information.

- id – Primary Key.
- room_number – Room identification.
- capacity – Maximum number of occupants.
- status – Room availability status.

### 3. room_assignments
Connects tenants to their assigned rooms.

- id – Primary Key.
- tenant_id – Foreign Key referencing profiles.
- room_id – Foreign Key referencing rooms.
- start_date – Assignment start date.
- end_date – Assignment end date.

### 4. room_electricity_charges
Stores monthly electricity charges for each room.

- id – Primary Key.
- room_id – Foreign Key referencing rooms.
- billing_month – Applicable billing month.
- total_amount – Total electricity charge.
- occupant_count – Number of occupants used for calculation.

### 5. bills
Stores monthly tenant billing information.

- id – Primary Key.
- tenant_id – Foreign Key referencing profiles.
- billing_month – Billing period.
- room_water_amount – Room and water charge.
- wifi_amount – Wi-Fi charge.
- electricity_amount – Tenant's electricity share.
- total_amount – Total bill.
- status – Unpaid, partially paid, or paid.

### 6. payments
Stores tenant payment records.

- id – Primary Key.
- bill_id – Foreign Key referencing bills.
- amount_paid – Amount received.
- payment_date – Date of payment.
- payment_method – Cash, bank, or other.
- reference_number – Optional payment reference.
- created_at – Record creation date.

### 7. cleaning_schedules
Stores weekly cleaning schedule information.

- id – Primary Key.
- week_start – Schedule start date.
- week_end – Schedule end date.
- notes – Cleaning instructions.

### 8. cleaning_schedule_rooms
A junction table connecting cleaning schedules and rooms.

- id – Primary Key.
- cleaning_schedule_id – Foreign Key referencing cleaning_schedules.
- room_id – Foreign Key referencing rooms.

### 9. announcements
Stores announcements posted by the administrator.

- id – Primary Key.
- posted_by – Foreign Key referencing profiles.
- title – Announcement title.
- message – Announcement content.
- created_at – Posting date.

## Database Relationships

The database uses primary keys and foreign keys to connect related records.

- One profile can have multiple room assignments over time.
- One room can have multiple tenant assignments over time.
- One tenant can have multiple monthly bills.
- One bill can have multiple payment records.
- One room can have multiple monthly electricity charges.
- One cleaning schedule can include multiple rooms.
- One room can be included in multiple cleaning schedules.
- One administrator can post multiple announcements.

## Many-to-Many Relationship

The relationship between cleaning schedules and rooms is many-to-many.

The `cleaning_schedule_rooms` junction table connects the two tables:

- One cleaning schedule can include several rooms.
- One room can appear in several cleaning schedules.

## Database Security

The system uses Supabase Row Level Security (RLS) to protect database records.

- Administrators can manage system records.
- Tenants can access their own permitted information.
- Pending and rejected tenants cannot access approved tenant features.

## Database Technology

- Database Management System: PostgreSQL
- Backend Platform: Supabase
- Authentication: Supabase Authentication
- Database Security: Row Level Security (RLS)