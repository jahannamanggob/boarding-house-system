
# Deployment Documentation

## 1. Introduction

This document describes the deployment process for the Boarding House Management System.

The application is developed using React.js and Vite, with Supabase providing authentication, database services, and file storage.

## 2. Deployment Requirements

Before deployment, prepare the following:

- GitHub account
- GitHub repository containing the project
- Vercel account
- Supabase project
- Required environment variables

## 3. Source Code Repository

The project's source code is maintained using Git and hosted on GitHub.

GitHub Repository:

https://github.com/jahannamanggob/boarding-house-system

## 4. Deployment Using Vercel

The following steps describe how to deploy the application:

1. Log in to Vercel.
2. Select Add New Project.
3. Import the Boarding House Management System repository from GitHub.
4. Select Vite as the framework preset.
5. Set the build command to `npm run build`.
6. Set the output directory to `dist`.
7. Configure the required environment variables.
8. Deploy the application.

## 5. Environment Variables

Configure the following variables in the Vercel project settings:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Use the values from the Supabase project settings. Do not upload `.env.local` or private credentials to GitHub.

## 6. Supabase Configuration

The deployed application connects to the existing Supabase project.

Supabase provides:

- User authentication
- PostgreSQL database
- Row Level Security policies
- Profile picture storage

Ensure that the database tables, authentication settings, storage bucket, and security policies are configured before deployment.

## 7. Post-Deployment Testing

After deployment:

- Open the deployed application.
- Test administrator login.
- Test tenant registration and login.
- Check room management.
- Check billing and payment features.
- Check profile picture uploads.
- Check cleaning schedules and announcements.
- Verify that unauthorized users cannot access restricted information.

## 8. Conclusion

Deployment makes the Boarding House Management System accessible through a web browser. The deployed application should be tested to ensure that its main features work correctly.
