
erDiagram
    PROFILES ||--o{ ROOM_ASSIGNMENTS : has
    ROOMS ||--o{ ROOM_ASSIGNMENTS : assigned_to
    ROOMS ||--o{ ROOM_ELECTRICITY_CHARGES : receives
    PROFILES ||--o{ BILLS : receives
    BILLS ||--o{ PAYMENTS : has
    CLEANING_SCHEDULES ||--o{ CLEANING_SCHEDULE_ROOMS : includes
    ROOMS ||--o{ CLEANING_SCHEDULE_ROOMS : included_in
    PROFILES ||--o{ ANNOUNCEMENTS : posts

    PROFILES {
        uuid id PK
        string full_name
        string email
        string contact_number
        string role
        string approval_status
        string avatar_url
    }

    ROOMS {
        bigint id PK
        string room_number
        int capacity
        string status
    }

    ROOM_ASSIGNMENTS {
        bigint id PK
        uuid tenant_id FK
        bigint room_id FK
        date start_date
        date end_date
    }

    ROOM_ELECTRICITY_CHARGES {
        bigint id PK
        bigint room_id FK
        date billing_month
        decimal total_amount
        int occupant_count
    }

    BILLS {
        bigint id PK
        uuid tenant_id FK
        date billing_month
        decimal room_water_amount
        decimal wifi_amount
        decimal electricity_amount
        decimal total_amount
        string status
    }

    PAYMENTS {
        bigint id PK
        bigint bill_id FK
        decimal amount_paid
        date payment_date
        string payment_method
        string reference_number
    }

    CLEANING_SCHEDULES {
        bigint id PK
        date week_start
        date week_end
        string notes
    }

    CLEANING_SCHEDULE_ROOMS {
        bigint id PK
        bigint cleaning_schedule_id FK
        bigint room_id FK
    }

    ANNOUNCEMENTS {
        bigint id PK
        uuid posted_by FK
        string title
        string message
        timestamp created_at
    }
