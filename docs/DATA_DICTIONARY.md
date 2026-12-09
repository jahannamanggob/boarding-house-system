
# Database Data Dictionary

## Overview

This document describes the database tables, columns, data types, keys, and their purposes in the Boarding House Management System.

The system uses Supabase PostgreSQL as its database.

---

## 1. Profiles

**Purpose:** Stores the personal information and account details of administrators and tenants.

### Columns

- **id**
  - Data Type: UUID
  - Key: Primary Key (PK), Foreign Key (FK)
  - Description: Unique user ID connected to Supabase Authentication.

- **full_name**
  - Data Type: TEXT
  - Description: Full name of the user.

- **email**
  - Data Type: TEXT
  - Description: User's email address.

- **contact_number**
  - Data Type: TEXT
  - Description: User's contact number.

- **role**
  - Data Type: TEXT
  - Description: Identifies whether the user is an administrator or tenant.

- **approval_status**
  - Data Type: TEXT
  - Description: Shows whether the tenant is pending, approved, or rejected.

- **avatar_url**
  - Data Type: TEXT
  - Description: Stores the profile picture path.

- **created_at**
  - Data Type: TIMESTAMPTZ
  - Description: Date and time the account was created.

---

## 2. Rooms

**Purpose:** Stores information about the boarding house rooms.

### Columns

- **id**
  - Data Type: BIGINT
  - Key: Primary Key (PK)
  - Description: Unique room ID.

- **room_number**
  - Data Type: TEXT
  - Description: Room identification number.

- **capacity**
  - Data Type: INTEGER
  - Description: Maximum number of occupants allowed.

- **status**
  - Data Type: TEXT
  - Description: Shows the room's availability status.

---

## 3. Room Assignments

**Purpose:** Stores the room assigned to each tenant.

### Columns

- **id**
  - Data Type: BIGINT
  - Key: Primary Key (PK)
  - Description: Unique assignment ID.

- **tenant_id**
  - Data Type: UUID
  - Key: Foreign Key (FK)
  - Description: References the tenant in the profiles table.

- **room_id**
  - Data Type: BIGINT
  - Key: Foreign Key (FK)
  - Description: References the assigned room in the rooms table.

- **start_date**
  - Data Type: DATE
  - Description: Date when the tenant's room assignment started.

- **end_date**
  - Data Type: DATE
  - Description: Date when the assignment ended. A NULL value means the assignment is still active.

---

## 4. Room Electricity Charges

**Purpose:** Stores the monthly electricity expenses for each room.

### Columns

- **id**
  - Data Type: BIGINT
  - Key: Primary Key (PK)
  - Description: Unique electricity charge ID.

- **room_id**
  - Data Type: BIGINT
  - Key: Foreign Key (FK)
  - Description: References the room being charged.

- **billing_month**
  - Data Type: DATE
  - Description: Month covered by the electricity charge.

- **total_amount**
  - Data Type: NUMERIC
  - Description: Total electricity cost for the room.

- **occupant_count**
  - Data Type: INTEGER
  - Description: Number of occupants used to calculate the electricity share.

---

## 5. Bills

**Purpose:** Stores the monthly bills of tenants.

### Columns

- **id**
  - Data Type: BIGINT
  - Key: Primary Key (PK)
  - Description: Unique bill ID.

- **tenant_id**
  - Data Type: UUID
  - Key: Foreign Key (FK)
  - Description: References the tenant who receives the bill.

- **billing_month**
  - Data Type: DATE
  - Description: Month covered by the bill.

- **room_water_amount**
  - Data Type: NUMERIC
  - Description: Room and water charge.

- **wifi_amount**
  - Data Type: NUMERIC
  - Description: Wi-Fi charge.

- **electricity_amount**
  - Data Type: NUMERIC
  - Description: Tenant's share of the room's electricity cost.

- **total_amount**
  - Data Type: NUMERIC
  - Description: Total amount the tenant needs to pay.

- **status**
  - Data Type: TEXT
  - Description: Shows whether the bill is unpaid, partially paid, or paid.

---

## 6. Payments

**Purpose:** Stores the payment transactions made by tenants.

### Columns

- **id**
  - Data Type: BIGINT
  - Key: Primary Key (PK)
  - Description: Unique payment ID.

- **bill_id**
  - Data Type: BIGINT
  - Key: Foreign Key (FK)
  - Description: References the bill being paid.

- **amount_paid**
  - Data Type: NUMERIC
  - Description: Amount paid by the tenant.

- **payment_date**
  - Data Type: DATE
  - Description: Date when the payment was made.

- **payment_method**
  - Data Type: TEXT
  - Description: Payment method, such as cash, bank, or other.

- **reference_number**
  - Data Type: TEXT
  - Description: Optional payment reference number.

- **created_at**
  - Data Type: TIMESTAMPTZ
  - Description: Date and time the payment record was created.

---

## 7. Cleaning Schedules

**Purpose:** Stores the weekly cleaning schedules.

### Columns

- **id**
  - Data Type: BIGINT
  - Key: Primary Key (PK)
  - Description: Unique cleaning schedule ID.

- **week_start**
  - Data Type: DATE
  - Description: Starting date of the cleaning schedule.

- **week_end**
  - Data Type: DATE
  - Description: Ending date of the cleaning schedule.

- **notes**
  - Data Type: TEXT
  - Description: Additional cleaning instructions.

---

## 8. Cleaning Schedule Rooms

**Purpose:** Connects cleaning schedules to their assigned rooms. This is the junction table for the many-to-many relationship between cleaning schedules and rooms.

### Columns

- **id**
  - Data Type: BIGINT
  - Key: Primary Key (PK)
  - Description: Unique record ID.

- **cleaning_schedule_id**
  - Data Type: BIGINT
  - Key: Foreign Key (FK)
  - Description: References the cleaning schedule.

- **room_id**
  - Data Type: BIGINT
  - Key: Foreign Key (FK)
  - Description: References the assigned room.

---

## 9. Announcements

**Purpose:** Stores announcements posted by the administrator.

### Columns

- **id**
  - Data Type: BIGINT
  - Key: Primary Key (PK)
  - Description: Unique announcement ID.

- **posted_by**
  - Data Type: UUID
  - Key: Foreign Key (FK)
  - Description: References the administrator who posted the announcement.

- **title**
  - Data Type: TEXT
  - Description: Title of the announcement.

- **message**
  - Data Type: TEXT
  - Description: Content of the announcement.

- **created_at**
  - Data Type: TIMESTAMPTZ
  - Description: Date and time the announcement was posted.

---

## Key Abbreviations

- **PK:** Primary Key – uniquely identifies each record.
- **FK:** Foreign Key – connects one table to another.
- **UUID:** Universally Unique Identifier.
- **TEXT:** Stores text values.
- **INTEGER:** Stores whole numbers.
- **BIGINT:** Stores large whole numbers.
- **NUMERIC:** Stores decimal numbers.
- **DATE:** Stores dates.
- **TIMESTAMPTZ:** Stores dates and times with time zone information.

---

## Conclusion

The data dictionary provides a clear reference for understanding the database structure, the purpose of each column, and the relationships between the nine tables in the Boarding House Management System.
