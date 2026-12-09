
# System Architecture Documentation

## Overview

The Boarding House Management System uses a client-server architecture. It is developed using React, Vite, and Supabase.

The system allows administrators and tenants to access different features based on their account roles.

## 1. Frontend

The frontend is developed using React and Vite.

Its responsibilities include:

- Displaying the user interface.
- Handling user interactions.
- Displaying administrator and tenant dashboards.
- Managing forms and user inputs.
- Showing room, billing, payment, and schedule information.

## 2. Backend Services

Supabase provides the backend services used by the application.

Its responsibilities include:

- User authentication.
- Database operations.
- Data storage.
- Row Level Security.
- Profile picture storage.

## 3. Database

PostgreSQL is used to store the system's information.

The database contains nine main tables:

1. profiles
2. rooms
3. room_assignments
4. room_electricity_charges
5. bills
6. payments
7. cleaning_schedules
8. cleaning_schedule_rooms
9. announcements

## 4. System Process

The system follows this general process:

1. The user opens the web application.
2. The user registers or logs in.
3. Supabase Authentication verifies the account.
4. The application checks the user's role and approval status.
5. The user is directed to the appropriate dashboard.
6. The application requests permitted information from Supabase.
7. Supabase checks database security policies.
8. The application displays the retrieved information.

## 5. Technologies Used

- React – Builds the user interface.
- Vite – Provides the development environment and build tools.
- JavaScript – Handles application logic.
- Supabase – Provides backend services.
- PostgreSQL – Stores application data.
- Git – Tracks project changes.
- GitHub – Hosts the project repository.

## Development Assistance Tools

The following AI tools were used to assist during the development of the system:

- **ChatGPT:** Used for coding guidance, debugging assistance, and technical explanations.
- **Claude:** Used for UI/UX design suggestions and development assistance.

## Conclusion

The system combines React and Supabase to provide a centralized boarding house management application. Its architecture separates the user interface from backend services and database operations.
