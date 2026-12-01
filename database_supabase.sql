-- ====================================================================
-- ELORIA AWARDS - POSTGRESQL / SUPABASE READY DATABASE SCHEMA
-- Tinggal copy dan paste ke SQL Editor di Supabase (https://supabase.com)
-- ====================================================================

-- 1. TABEL ROLES
CREATE TABLE IF NOT EXISTS public.roles (
    id SERIAL PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABEL USERS
CREATE TABLE IF NOT EXISTS public.users (
    id VARCHAR(50) PRIMARY KEY,
    role_id INT NOT NULL REFERENCES public.roles(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    avatar TEXT,
    ballot_balance INT DEFAULT 35,
    membership VARCHAR(100) DEFAULT 'Honored Voter',
    status VARCHAR(50) DEFAULT 'Active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABEL EVENTS
CREATE TABLE IF NOT EXISTS public.events (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    edition VARCHAR(100) NOT NULL,
    tagline TEXT,
    status VARCHAR(50) DEFAULT 'Active',
    voting_start_date TIMESTAMPTZ,
    voting_end_date TIMESTAMPTZ,
    gala_date TIMESTAMPTZ,
    venue TEXT,
    description TEXT,
    total_ballots_cap INT DEFAULT 1000000,
    banner_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABEL BOOKS
CREATE TABLE IF NOT EXISTS public.books (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    publisher VARCHAR(150),
    year INT DEFAULT 2026,
    cover_url TEXT,
    description TEXT,
    votes_count INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_trending BOOLEAN DEFAULT FALSE,
    rating NUMERIC(3,2) DEFAULT 4.8,
    rating_count INT DEFAULT 1,
    isbn VARCHAR(50),
    pages INT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABEL MUSIC
CREATE TABLE IF NOT EXISTS public.music (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    artist VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    album VARCHAR(150),
    year INT DEFAULT 2026,
    cover_url TEXT,
    description TEXT,
    votes_count INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_trending BOOLEAN DEFAULT FALSE,
    rating NUMERIC(3,2) DEFAULT 4.8,
    rating_count INT DEFAULT 1,
    duration VARCHAR(20),
    spotify_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TABEL PACKAGES
CREATE TABLE IF NOT EXISTS public.packages (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    ballots INT NOT NULL,
    bonus_ballots INT DEFAULT 0,
    price NUMERIC(12,2) NOT NULL,
    original_price NUMERIC(12,2),
    tag VARCHAR(50),
    is_popular BOOLEAN DEFAULT FALSE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TABEL TRANSACTIONS
CREATE TABLE IF NOT EXISTS public.transactions (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    user_name VARCHAR(150) NOT NULL,
    user_email VARCHAR(150) NOT NULL,
    package_id VARCHAR(50),
    package_name VARCHAR(150),
    ballots INT NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    payment_method VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'Completed',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. TABEL VOTES_LOG
CREATE TABLE IF NOT EXISTS public.votes_log (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    item_id VARCHAR(50) NOT NULL,
    item_title VARCHAR(200) NOT NULL,
    item_type VARCHAR(50) NOT NULL,
    ballots_used INT NOT NULL,
    category VARCHAR(100),
    voted_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. TABEL RATINGS
CREATE TABLE IF NOT EXISTS public.ratings (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    user_name VARCHAR(150) NOT NULL,
    item_id VARCHAR(50) NOT NULL,
    item_type VARCHAR(50) NOT NULL,
    score INT NOT NULL CHECK (score BETWEEN 1 AND 5),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, item_id, item_type)
);

-- SEED DATA
INSERT INTO public.roles (id, role_name, description) VALUES
(1, 'admin', 'Administrator resmi sistem dengan wewenang mengelola event, nominasi, pengguna, dan audit suara'),
(2, 'user', 'Voter/Pengguna umum terverifikasi dengan hak pilih dan pembelian ballot')
ON CONFLICT (id) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO public.users (id, role_id, name, email, password, avatar, ballot_balance, membership, status) VALUES
('usr-admin', 1, 'Eloria Committee Admin', 'admin@admin.com', 'admin', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80', 9999, 'Executive Committee', 'Active'),
('usr-1', 2, 'Sophia Vance', 'sophia.vance@gmail.com', 'password123', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80', 65, 'Silver Patron', 'Active'),
('usr-2', 2, 'Julian Thorne', 'julian.thorne@gmail.com', 'password123', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', 140, 'Gold VIP Patron', 'Active'),
('usr-3', 2, 'Elena Rostova', 'elena.rostova@gmail.com', 'password123', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80', 25, 'Bronze Patron', 'Active')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- Enable Row Level Security (RLS) & Public access for demo
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Access Roles" ON public.roles FOR SELECT USING (true);
CREATE POLICY "Public All Access Users" ON public.users FOR ALL USING (true);
