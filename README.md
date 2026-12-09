# Boarding House Management System

A web-based system designed to manage boarding house operations, tenant information, room assignments, billing, payments, and cleaning schedules.

## Technologies Used

- React.js
- Vite
- Supabase
- PostgreSQL
- JavaScript
- HTML and CSS
- Git and GitHub

## User Roles

### Administrator
- Manage rooms and room assignments.
- Approve or reject tenant registrations.
- Manage electricity charges.
- Generate monthly bills.
- Record tenant payments.
- Create weekly cleaning schedules.
- Post announcements.
- View dashboard summaries.

### Tenant
- Register and log in.
- View personal profile and upload a profile picture.
- View assigned room and room occupants.
- View monthly bills and payment records.
- View cleaning schedules.
- Read announcements.

## Main Features

- User authentication
- Role-based access
- Room management
- Tenant management
- Electricity charge management
- Monthly billing
- Payment recording
- Cleaning schedule management
- Announcement management
- Tenant profile management

## Database

The system uses Supabase and PostgreSQL.

Main database tables:

1. profiles
2. rooms
3. room_assignments
4. room_electricity_charges
5. bills
6. payments
7. cleaning_schedules
8. cleaning_schedule_rooms
9. announcements

Row Level Security (RLS) is used to restrict access to protected data.

## Installation and Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/jahannamanggob/boarding-house-system.git
   ```

2. Open the project folder:

   ```bash
   cd boarding-house-system
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file in the project root and add your Supabase project URL and publishable key:

   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

## Project Status

The main authentication, admin, tenant, room, billing, payment, cleaning schedule, and announcement features have been implemented. Further improvements and testing are ongoing.

## Developer

Developed as an academic project for Information Technology.
