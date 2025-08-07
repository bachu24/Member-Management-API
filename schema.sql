CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    date_registration DATE NOT NULL,
    membership_type VARCHAR(50) NOT NULL DEFAULT 'Regular'
);

-- Create index on phone for faster lookups (since it's our primary search field)
CREATE INDEX IF NOT EXISTS idx_phone ON members(phone);

-- Create index on membership_type for potential future queries
CREATE INDEX IF NOT EXISTS idx_membership_type ON members(membership_type);

-- Insert sample data for testing
INSERT INTO members (name, phone, date_registration, membership_type) VALUES 
('Bachu', '+66812345678', '2025-08-1', 'Regular'),
('Chewang', '+66223456789', '2025-08-2', 'Silver'),
('Pelden', '+66333456789', '2025-08-3', 'Platinum');

-- Verify the data
SELECT * FROM members;