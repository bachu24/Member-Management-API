const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize SQLite database
const dbPath = path.join(__dirname, 'members.db');
const db = new sqlite3.Database(dbPath);

// Initialize database schema
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(255) NOT NULL,
            phone VARCHAR(20) UNIQUE NOT NULL,
            date_registration DATE NOT NULL,
            membership_type VARCHAR(50) NOT NULL DEFAULT 'Regular'
        )
    `);
    
    db.run('CREATE INDEX IF NOT EXISTS idx_phone ON members(phone)');
});

// Validation functions
const validatePhone = (phone) => {
    const phoneRegex = /^\+?[\d\s\-\(\)]{8,15}$/;
    return phoneRegex.test(phone);
};

const validateMembershipType = (type) => {
    const validTypes = ['Regular', 'Silver', 'Platinum'];
    return validTypes.includes(type);
};

const validateName = (name) => {
    return name && name.trim().length >= 2 && name.trim().length <= 255;
};

const formatMemberResponse = (member) => ({
    name: member.name,
    phone: member.phone,
    date_registration: member.date_registration,
    membership_type: member.membership_type
});

// 1. POST /members - Register 
app.post('/members', (req, res) => {
    const { name, phone, date_registration, membership_type = 'Regular' } = req.body;

    // Validation
    if (!validateName(name)) {
        return res.status(400).json({ 
            error: 'Name is required and must be 2-255 characters long' 
        });
    }

    if (!validatePhone(phone)) {
        return res.status(400).json({ 
            error: 'Invalid phone number format' 
        });
    }

    if (!date_registration) {
        return res.status(400).json({ 
            error: 'Date of registration is required' 
        });
    }

    if (!validateMembershipType(membership_type)) {
        return res.status(400).json({ 
            error: 'Membership type must be Regular, Silver, or Platinum' 
        });
    }

    // Validate date format
    const dateObj = new Date(date_registration);
    if (isNaN(dateObj.getTime())) {
        return res.status(400).json({ 
            error: 'Invalid date format. Use YYYY-MM-DD' 
        });
    }

    const query = `
        INSERT INTO members (name, phone, date_registration, membership_type)
        VALUES (?, ?, ?, ?)
    `;

    db.run(query, [name.trim(), phone, date_registration, membership_type], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ 
                    error: 'Phone number already exists' 
                });
            }
            console.error('Database error:', err);
            return res.status(500).json({ 
                error: 'Internal server error' 
            });
        }

        res.status(201).json({
            message: 'Member registered successfully',
            member: {
                id: this.lastID,
                name: name.trim(),
                phone,
                date_registration,
                membership_type
            }
        });
    });
});

// 2. GET /members/:phone - Retrieve 
app.get('/members/:phone', (req, res) => {
    const { phone } = req.params;

    if (!validatePhone(phone)) {
        return res.status(400).json({ 
            error: 'Invalid phone number format' 
        });
    }

    const query = 'SELECT * FROM members WHERE phone = ?';

    db.get(query, [phone], (err, row) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ 
                error: 'Internal server error' 
            });
        }

        if (!row) {
            return res.status(404).json({ 
                error: 'Member not found' 
            });
        }

        res.json({
            message: 'Member found',
            member: formatMemberResponse(row)
        });
    });
});

// 3. PUT /members/:phone- Update
app.put('/members/:phone', (req, res) => {
    const { phone } = req.params;
    const { membership_type } = req.body;

    if (!validatePhone(phone)) {
        return res.status(400).json({ 
            error: 'Invalid phone number format' 
        });
    }

    if (!membership_type) {
        return res.status(400).json({ 
            error: 'Membership type is required' 
        });
    }

    if (!validateMembershipType(membership_type)) {
        return res.status(400).json({ 
            error: 'Membership type must be Regular, Silver, or Platinum' 
        });
    }

    const query = `
        UPDATE members 
        SET membership_type = ?, updated_at = CURRENT_TIMESTAMP 
        WHERE phone = ?
    `;

    db.run(query, [membership_type, phone], function(err) {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ 
                error: 'Internal server error' 
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({ 
                error: 'Member not found' 
            });
        }

        // Get updated member info
        db.get('SELECT * FROM members WHERE phone = ?', [phone], (err, row) => {
            if (err || !row) {
                return res.json({ 
                    message: 'Member updated successfully' 
                });
            }

            res.json({
                message: 'Member updated successfully',
                member: formatMemberResponse(row)
            });
        });
    });
});

// 4. DELETE /members/:phone - Delete 
app.delete('/members/:phone', (req, res) => {
    const { phone } = req.params;

    if (!validatePhone(phone)) {
        return res.status(400).json({ 
            error: 'Invalid phone number format' 
        });
    }

    const query = 'DELETE FROM members WHERE phone = ?';

    db.run(query, [phone], function(err) {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ 
                error: 'Internal server error' 
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({ 
                error: 'Member not found' 
            });
        }

        res.json({ 
            message: 'Member deleted successfully' 
        });
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Handle 404 for undefined routes
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Member Management API running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err);
        } else {
            console.log('Database connection closed.');
        }
        process.exit(0);
    });
});