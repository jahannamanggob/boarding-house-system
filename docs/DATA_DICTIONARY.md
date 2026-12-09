# Database Data Dictionary

## Overview

This document describes the database tables, their columns, data types, keys, and purposes in the Boarding House Management System.

The database uses PostgreSQL through Supabase.

## 1. profiles

Stores user account and personal information.

| Column | Data Type | Key | Description |
|---|---|---|---|
| id | UUID | PK, FK | User ID linked to Supabase Auth |
| full_name | TEXT | | User's full name |
| email | TEXT | | User's email |
| contact_number | TEXT | | Contact number |
| role | TEXT | | Admin or tenant |
| approval_status | TEXT | | Registration approval status |
| avatar_url | TEXT | | Profile picture path |
| created_at | TIMESTAMPTZ | | Account creation date |

## 2. rooms

Stores boarding house room details.

| Column | Data Type | Key | Description |
|---|---|---|---|
| id | BIGINT | PK | Unique room ID |
| room_number | TEXT | | Room identification |
| capacity | INTEGER | | Maximum occupants |
| status | TEXT | | Room availability |

## 3. room_assignments

Stores tenant room assignments.

| Column | Data Type | Key | Description |
|---|---|---|---|
| id | BIGINT | PK | Unique assignment ID |
| tenant_id | UUID | FK | References profiles |
| room_id | BIGINT | FK | References rooms |
| start_date | DATE | | Assignment start |
| end_date | DATE | | Assignment end |

## 4. room_electricity_charges

Stores monthly electricity charges per room.

| Column | Data Type | Key | Description |
|---|---|---|---|
| id | BIGINT | PK | Unique charge ID |
| room_id | BIGINT | FK | References rooms |
| billing_month | DATE | | Billing period |
| total_amount | NUMERIC | | Total room electricity cost |
| occupant_count | INTEGER | | Number of occupants used for calculation |

## 5. bills

Stores monthly tenant bills.

| Column | Data Type | Key | Description |
|---|---|---|---|
| id | BIGINT | PK | Unique bill ID |
| tenant_id | UUID | FK | References profiles |
| billing_month | DATE | | Billing period |
| room_water_amount | NUMERIC | | Room and water charge |
| wifi_amount | NUMERIC | | Wi-Fi charge |
| electricity_amount | NUMERIC | | Tenant electricity share |
| total_amount | NUMERIC | | Total bill |
| status | TEXT | | Payment status |

## 6. payments

Stores tenant payment transactions.

| Column | Data Type | Key | Description |
|---|---|---|---|
| id | BIGINT | PK | Unique payment ID |
| bill_id | BIGINT | FK | References bills |
| amount_paid | NUMERIC | | Amount received |
| payment_date | DATE | | Payment date |
| payment_method | TEXT | | Cash, bank, or other |
| reference_number | TEXT | | Optional reference |
| created_at | TIMESTAMPTZ | | Record creation date |

## 7. cleaning_schedules

Stores weekly cleaning schedules.

| Column | Data Type | Key | Description |
|---|---|---|---|
| id | BIGINT | PK | Unique schedule ID |
| week_start | DATE | | Schedule start |
| week_end | DATE | | Schedule end |
| notes | TEXT | | Cleaning instructions |

## 8. cleaning_schedule_rooms

Connects cleaning schedules and rooms.

| Column | Data Type | Key | Description |
|---|---|---|---|
| id | BIGINT | PK | Unique record ID |
| cleaning_schedule_id | BIGINT | FK | References cleaning_schedules |
| room_id | BIGINT | FK | References rooms |

## 9. announcements

Stores administrator announcements.

| Column | Data Type | Key | Description |
|---|---|---|---|
| id | BIGINT | PK | Unique announcement ID |
| posted_by | UUID | FK | References profiles |
| title | TEXT | | Announcement title |
| message | TEXT | | Announcement content |
| created_at | TIMESTAMPTZ | | Posting date |

## Key Abbreviations

- PK – Primary Key
- FK – Foreign Key
- UUID – Universally Unique Identifier
- TEXT – Text data
- INTEGER – Whole number
- BIGINT – Large whole number
- NUMERIC – Decimal number
- DATE – Date value
- TIMESTAMPTZ – Date and time with time zone

## Conclusion

The data dictionary provides a reference for understanding the database structure and the relationships between its tables.