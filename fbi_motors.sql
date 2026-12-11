PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS garage_profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    garage_name TEXT NOT NULL DEFAULT 'F. B. I Motors Premium Garage',
    address TEXT NOT NULL DEFAULT '1030 Chitowa Rd, Budiriro',
    whatsapp_number TEXT NOT NULL DEFAULT '0780766912',
    workshop_hours TEXT NOT NULL DEFAULT 'Mon - Sat, 7:00 AM - 7:00 PM',
    car_park_hours TEXT NOT NULL DEFAULT 'Open 24 Hours, 7 Days a Week',
    total_parking_spaces INTEGER NOT NULL DEFAULT 70
);

INSERT OR IGNORE INTO garage_profile (id) VALUES (1);

CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_code TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    phone_whatsapp TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    vehicle_details TEXT,
    account_type TEXT NOT NULL DEFAULT 'VIP Member'
        CHECK (account_type IN ('Standard Customer', 'VIP Member', 'Staff')),
    verified INTEGER NOT NULL DEFAULT 1 CHECK (verified IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS service_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_code TEXT NOT NULL UNIQUE,
    customer_id INTEGER,
    customer_name TEXT NOT NULL,
    phone_whatsapp TEXT NOT NULL,
    service_type TEXT NOT NULL
        CHECK (service_type IN ('repair', 'park', 'wash', 'volunteer')),
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS repair_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_code TEXT NOT NULL UNIQUE,
    request_id INTEGER,
    customer_id INTEGER,
    vehicle_details TEXT NOT NULL,
    fault_description TEXT NOT NULL,
    parts_used TEXT,
    quote_amount REAL NOT NULL DEFAULT 0.00,
    status TEXT NOT NULL DEFAULT 'Awaiting Inspection'
        CHECK (status IN ('Awaiting Inspection', 'In Bay', 'Awaiting Parts', 'Ready for Collection', 'Completed')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (request_id) REFERENCES service_requests(id) ON DELETE SET NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS parking_bays (
    bay_number TEXT PRIMARY KEY,
    is_vip_reserved INTEGER NOT NULL DEFAULT 0 CHECK (is_vip_reserved IN (0, 1)),
    status TEXT NOT NULL DEFAULT 'Available'
        CHECK (status IN ('Available', 'Occupied', 'Maintenance'))
);

CREATE TABLE IF NOT EXISTS parking_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_code TEXT NOT NULL UNIQUE,
    bay_number TEXT NOT NULL,
    customer_id INTEGER,
    reg_plate TEXT NOT NULL,
    pass_type TEXT NOT NULL DEFAULT 'Daily'
        CHECK (pass_type IN ('Hourly', 'Daily ($1/12h)', 'Monthly ($20/mo)', 'VIP Pass')),
    check_in_at TEXT NOT NULL DEFAULT (datetime('now')),
    check_out_at TEXT,
    amount_due REAL NOT NULL DEFAULT 0.00,
    paid_status TEXT NOT NULL DEFAULT 'Unpaid'
        CHECK (paid_status IN ('Unpaid', 'Paid')),
    FOREIGN KEY (bay_number) REFERENCES parking_bays(bay_number),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS car_wash_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wash_code TEXT NOT NULL UNIQUE,
    request_id INTEGER,
    customer_id INTEGER,
    reg_plate TEXT,
    package_name TEXT NOT NULL DEFAULT 'Express Wash'
        CHECK (package_name IN ('Express Wash', 'Full Valet Detailing', 'Engine & Underbody Wash')),
    price REAL NOT NULL DEFAULT 0.00,
    status TEXT NOT NULL DEFAULT 'Queued'
        CHECK (status IN ('Queued', 'Washing', 'Ready', 'Collected')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (request_id) REFERENCES service_requests(id) ON DELETE SET NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS cleanup_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_date TEXT NOT NULL,
    time_window TEXT NOT NULL DEFAULT '07:30 AM - 10:00 AM',
    location_focus TEXT NOT NULL DEFAULT '1030 Chitowa Rd, Budiriro',
    bags_collected INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS cleanup_participations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cleanup_event_id INTEGER,
    customer_id INTEGER,
    participant_name TEXT NOT NULL,
    phone_whatsapp TEXT NOT NULL,
    entry_type TEXT NOT NULL CHECK (entry_type IN ('Volunteer', 'Donation')),
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (cleanup_event_id) REFERENCES cleanup_events(id) ON DELETE SET NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);
