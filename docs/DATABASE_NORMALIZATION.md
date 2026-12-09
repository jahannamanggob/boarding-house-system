# Database Normalization

## Overview

Database normalization is the process of organizing data into related tables to reduce duplication, improve consistency, and maintain data integrity.

The Boarding House Management System uses database normalization up to Third Normal Form (3NF).

## 1. First Normal Form (1NF)

A table satisfies 1NF when:

- Each column contains only one value.
- Each record is unique.
- There are no repeating groups or multiple values in a single column.

### Application in the System

The system stores tenant information separately in the `profiles` table. Room assignments are stored in `room_assignments`, instead of placing multiple tenant names in one room record.

This makes each record easier to manage and retrieve.

## 2. Second Normal Form (2NF)

A table satisfies 2NF when:

- It already satisfies 1NF.
- Every non-key attribute depends on the entire primary key.
- There are no partial dependencies on only part of a composite key.

### Application in the System

The system separates related information into different tables.

For example:

- Tenant details are stored in `profiles`.
- Room details are stored in `rooms`.
- Tenant-room relationships are stored in `room_assignments`.

This prevents tenant and room information from being unnecessarily repeated in assignment records.

## 3. Third Normal Form (3NF)

A table satisfies 3NF when:

- It already satisfies 2NF.
- Non-key attributes depend only on the primary key.
- There are no transitive dependencies.

### Application in the System

The system separates billing, payments, room information, and cleaning schedules into their own tables.

For example:

- Monthly billing details are stored in `bills`.
- Individual payment transactions are stored in `payments`.
- Electricity charges are stored in `room_electricity_charges`.
- Cleaning schedule details are stored in `cleaning_schedules`.

This avoids storing unrelated information in the same table.

## Normalization Summary

| Normal Form | Main Purpose | Application |
|---|---|---|
| 1NF | Remove repeating groups and multiple values | Store individual records and separate assignments |
| 2NF | Remove partial dependencies | Separate tenant, room, and assignment information |
| 3NF | Remove transitive dependencies | Separate billing, payment, electricity, and cleaning information |

## Conclusion

The Boarding House Management System organizes its database into related tables to reduce unnecessary duplication and improve data consistency.

Its table structure is designed to follow 1NF, 2NF, and 3NF principles. The final schema should be checked against actual functional dependencies to verify normalization.