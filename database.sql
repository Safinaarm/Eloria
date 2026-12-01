-- ====================================================================
-- ELORIA AWARDS - RELATIONAL DATABASE SCHEMA & SEED DATA
-- Mendukung: MySQL, MariaDB, phpMyAdmin, PostgreSQL, Supabase, TiDB, Aiven, Railway
-- ====================================================================

-- 1. TABEL ROLES (Hak Akses Pengguna)
CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABEL USERS (Pengguna Sistem: Voter dan Administrator)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    role_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    avatar VARCHAR(255) NULL,
    ballot_balance INT DEFAULT 35,
    membership VARCHAR(100) DEFAULT 'Honored Voter',
    status VARCHAR(50) DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON UPDATE CASCADE ON DELETE RESTRICT
);

-- 3. TABEL EVENTS (Event Pemungutan Suara)
CREATE TABLE IF NOT EXISTS events (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    edition VARCHAR(100) NOT NULL,
    tagline VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Active',
    voting_start_date DATETIME,
    voting_end_date DATETIME,
    gala_date DATETIME,
    venue VARCHAR(255),
    description TEXT,
    total_ballots_cap INT DEFAULT 1000000,
    banner_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. TABEL BOOKS (Karya Buku Terdaftar)
CREATE TABLE IF NOT EXISTS books (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    publisher VARCHAR(150),
    year INT DEFAULT 2026,
    cover_url VARCHAR(500),
    description TEXT,
    votes_count INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_trending BOOLEAN DEFAULT FALSE,
    rating DECIMAL(3,2) DEFAULT 4.8,
    rating_count INT DEFAULT 1,
    isbn VARCHAR(50),
    pages INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. TABEL MUSIC (Karya Musik Terdaftar)
CREATE TABLE IF NOT EXISTS music (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    artist VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    album VARCHAR(150),
    year INT DEFAULT 2026,
    cover_url VARCHAR(500),
    description TEXT,
    votes_count INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_trending BOOLEAN DEFAULT FALSE,
    rating DECIMAL(3,2) DEFAULT 4.8,
    rating_count INT DEFAULT 1,
    duration VARCHAR(20),
    spotify_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. TABEL PACKAGES (Paket Pembelian Ballot Suara)
CREATE TABLE IF NOT EXISTS packages (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    ballots INT NOT NULL,
    bonus_ballots INT DEFAULT 0,
    price DECIMAL(12,2) NOT NULL,
    original_price DECIMAL(12,2),
    tag VARCHAR(50),
    is_popular BOOLEAN DEFAULT FALSE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. TABEL TRANSACTIONS (Transaksi Pembelian Ballot)
CREATE TABLE IF NOT EXISTS transactions (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    user_name VARCHAR(150) NOT NULL,
    user_email VARCHAR(150) NOT NULL,
    package_id VARCHAR(50),
    package_name VARCHAR(150),
    ballots INT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    payment_method VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'Completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 8. TABEL VOTES_LOG (Log Riwayat Pemberian Suara)
CREATE TABLE IF NOT EXISTS votes_log (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    item_id VARCHAR(50) NOT NULL,
    item_title VARCHAR(200) NOT NULL,
    item_type VARCHAR(50) NOT NULL, -- 'book' atau 'music'
    ballots_used INT NOT NULL,
    category VARCHAR(100),
    voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 9. TABEL RATINGS (Penilaian Bintang oleh Pengguna)
CREATE TABLE IF NOT EXISTS ratings (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    user_name VARCHAR(150) NOT NULL,
    item_id VARCHAR(50) NOT NULL,
    item_type VARCHAR(50) NOT NULL, -- 'book' atau 'music'
    score INT NOT NULL, -- 1 sampai 5
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_item_rating (user_id, item_id, item_type),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ====================================================================
-- SEED DATA (DATA AWAL)
-- ====================================================================

-- Isi Tabel Roles
INSERT INTO roles (id, role_name, description) VALUES
(1, 'admin', 'Administrator resmi sistem dengan wewenang mengelola event, nominasi, pengguna, dan audit suara'),
(2, 'user', 'Voter/Pengguna umum terverifikasi dengan hak pilih dan pembelian ballot')
ON DUPLICATE KEY UPDATE description=VALUES(description);

-- Isi Tabel Users
-- Role 1 = Admin (email harus berakhiran @admin.com)
-- Role 2 = User  (email harus berakhiran @gmail.com)
INSERT INTO users (id, role_id, name, email, password, avatar, ballot_balance, membership, status) VALUES
('usr-admin', 1, 'Eloria Committee Admin', 'admin@admin.com', 'admin', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80', 9999, 'Executive Committee', 'Active'),
('usr-1', 2, 'Sophia Vance', 'sophia.vance@gmail.com', 'password123', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80', 65, 'Silver Patron', 'Active'),
('usr-2', 2, 'Julian Thorne', 'julian.thorne@gmail.com', 'password123', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', 140, 'Gold VIP Patron', 'Active'),
('usr-3', 2, 'Elena Rostova', 'elena.rostova@gmail.com', 'password123', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80', 25, 'Bronze Patron', 'Active')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Isi Tabel Events
INSERT INTO events (id, title, edition, tagline, status, voting_start_date, voting_end_date, gala_date, venue, description, total_ballots_cap, banner_url) VALUES
('evt-2026-annual', 'Eloria Grand Annual Awards 2026', '6th Annual Global Ceremony', 'Honoring Literary Brilliance & Sonic Mastery', 'Active', '2026-10-01 00:00:00', '2026-12-31 23:59:59', '2027-01-15 19:00:00', 'Royal Symphony Hall & Digital Broadcast', 'VOTERA powered public ballot platform for the worlds premier independent book and music honours.', 1000000, 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80')
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- Isi Contoh Tabel Packages
INSERT INTO packages (id, name, ballots, bonus_ballots, price, original_price, tag, is_popular, description) VALUES
('pkg-starter', 'Initiate Ballot Pack', 15, 0, 30000, 45000, 'Starter', FALSE, 'Perfect entry bundle for first-time voters.'),
('pkg-patron', 'Grand Patron VIP Pack', 500, 120, 750000, 1100000, 'Patron VIP', TRUE, 'The definitive prestige package for ultimate influence and cultural patronage.')
ON DUPLICATE KEY UPDATE name=VALUES(name);
