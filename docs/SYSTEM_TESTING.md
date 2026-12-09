
# System Testing

## 1. Introduction

This document describes the testing activities performed on the Boarding House Management System to verify that its features work as expected.

## 2. Testing Objectives

- Verify that users can register and log in.
- Ensure that only approved tenants can access tenant features.
- Verify that administrators can manage boarding house records.
- Check that billing and payment calculations are correct.
- Ensure that tenants can only access their authorized information.
- Identify and correct errors during development.

## 3. Functional Testing

### 3.1 Authentication

- Test tenant registration.
- Test admin login.
- Test tenant login.
- Test pending and rejected account restrictions.
- Test logout functionality.

### 3.2 Room Management

- Test room listing.
- Test tenant assignment.
- Test room capacity checking.
- Test active room assignment display.

### 3.3 Tenant Management

- Test tenant search.
- Test approval and rejection.
- Test tenant information display.
- Test profile picture display.

### 3.4 Billing and Electricity

- Test electricity charge entry.
- Test electricity sharing calculation.
- Test monthly bill generation.
- Test existing bill duplication prevention.

### 3.5 Payment Management

- Test payment recording.
- Test payment method selection.
- Test remaining balance calculation.
- Test bill payment status updates.

### 3.6 Cleaning Schedules and Announcements

- Test cleaning schedule creation.
- Test room selection.
- Test tenant cleaning schedule display.
- Test announcement creation and display.

## 4. Security Testing

- Verify that Row Level Security (RLS) policies restrict unauthorized access.
- Verify that tenants can only view their own bills and payment records.
- Verify that tenants cannot approve accounts or access administrator functions.
- Verify that protected pages require authentication.

## 5. Testing Results

Testing was performed during development. Individual features were checked using available admin and tenant accounts. Issues discovered during testing were corrected when necessary.

Detailed test results should be recorded after completing the final system testing.

## 6. Conclusion

System testing helps ensure that the Boarding House Management System performs its intended functions and that its main features operate correctly.
