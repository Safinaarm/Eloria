/**
 * ELORIA AWARDS - RELATIONAL DATABASE & API ENGINE
 * Menggunakan SQLite Database Asli (eloria.db)
 * Menyediakan Full CRUD & Relasional untuk Semua Modul:
 * Roles, Users, Events, Books, Music, Packages, Transactions, Votes Log.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, 'eloria.db');

// Inisialisasi SQLite Database Engine
let db = null;
let useSqlite = false;

try {
  const { DatabaseSync } = await import('node:sqlite');
  db = new DatabaseSync(DB_FILE);
  useSqlite = true;
  console.log('[DB] SQLite initialized:', DB_FILE);
} catch (err) {
  console.warn('[DB] Native SQLite DatabaseSync error:', err.message);
}

// Skema Lengkap Relasional & Seed Data
function initDatabase() {
  if (!useSqlite || !db) return;

  // 1. Roles
  db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role_name TEXT NOT NULL UNIQUE,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 2. Users
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      role_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      avatar TEXT,
      ballot_balance INTEGER DEFAULT 35,
      membership TEXT DEFAULT 'Honored Voter',
      status TEXT DEFAULT 'Active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (role_id) REFERENCES roles(id)
    );
  `);

  // 3. Events
  db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      edition TEXT NOT NULL,
      tagline TEXT,
      status TEXT DEFAULT 'Active',
      voting_start_date TEXT,
      voting_end_date TEXT,
      gala_date TEXT,
      venue TEXT,
      description TEXT,
      total_ballots_cap INTEGER DEFAULT 1000000,
      banner_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 4. Books
  db.exec(`
    CREATE TABLE IF NOT EXISTS books (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      category TEXT NOT NULL,
      publisher TEXT,
      year INTEGER DEFAULT 2026,
      cover_url TEXT,
      description TEXT,
      votes_count INTEGER DEFAULT 0,
      is_featured INTEGER DEFAULT 0,
      is_trending INTEGER DEFAULT 0,
      rating REAL DEFAULT 4.8,
      rating_count INTEGER DEFAULT 1,
      isbn TEXT,
      pages INTEGER DEFAULT 320,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 5. Music
  db.exec(`
    CREATE TABLE IF NOT EXISTS music (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      category TEXT NOT NULL,
      album TEXT,
      release_year INTEGER DEFAULT 2026,
      duration TEXT,
      cover_url TEXT,
      preview_audio_url TEXT,
      description TEXT,
      votes_count INTEGER DEFAULT 0,
      is_featured INTEGER DEFAULT 0,
      is_trending INTEGER DEFAULT 0,
      rating REAL DEFAULT 4.8,
      rating_count INTEGER DEFAULT 1,
      plays_count TEXT DEFAULT '1.0M',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 6. Packages
  db.exec(`
    CREATE TABLE IF NOT EXISTS packages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      ballots INTEGER NOT NULL,
      bonus_ballots INTEGER DEFAULT 0,
      price INTEGER NOT NULL,
      original_price INTEGER,
      tag TEXT,
      is_popular INTEGER DEFAULT 0,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 7. Transactions
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      user_email TEXT NOT NULL,
      package_id TEXT,
      package_name TEXT,
      ballots INTEGER NOT NULL,
      amount INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      status TEXT DEFAULT 'Completed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // 8. Votes Log
  db.exec(`
    CREATE TABLE IF NOT EXISTS votes_log (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      nominee_id TEXT NOT NULL,
      nominee_title TEXT NOT NULL,
      type TEXT NOT NULL,
      category TEXT,
      ballots INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // 9. Ratings (Penilaian Bintang dari User)
  db.exec(`
    CREATE TABLE IF NOT EXISTS ratings (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      item_id TEXT NOT NULL,
      item_type TEXT NOT NULL,
      score INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, item_id, item_type),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // Safe migration for existing SQLite databases
  try { db.exec('ALTER TABLE books ADD COLUMN rating_count INTEGER DEFAULT 1'); } catch {}
  try { db.exec('ALTER TABLE music ADD COLUMN rating REAL DEFAULT 4.8'); } catch {}
  try { db.exec('ALTER TABLE music ADD COLUMN rating_count INTEGER DEFAULT 1'); } catch {}
  try { db.exec('ALTER TABLE transactions ADD COLUMN failure_reason TEXT'); } catch {}

  // Seed default data when empty
  // Seed Roles
  const countRoles = db.prepare('SELECT COUNT(*) as count FROM roles').get();
  if (countRoles.count === 0) {
    const insertRole = db.prepare('INSERT INTO roles (id, role_name, description) VALUES (?, ?, ?)');
    insertRole.run(1, 'admin', 'Administrator Resmi Sistem');
    insertRole.run(2, 'user', 'Pemilih / Voter Umum');
  }

  // Seed Users
  const countUsers = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (countUsers.count === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (id, role_id, name, email, password, avatar, ballot_balance, membership, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertUser.run('usr-admin', 1, 'Eloria Committee Admin', 'admin@admin.com', 'admin', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80', 9999, 'Executive Committee', 'Active', '2024-01-01');
    insertUser.run('usr-1', 2, 'Sophia Vance', 'sophia.vance@gmail.com', 'password123', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80', 65, 'Silver Patron', 'Active', '2025-11-12');
    insertUser.run('usr-2', 2, 'Julian Thorne', 'julian.thorne@gmail.com', 'password123', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', 140, 'Gold VIP Patron', 'Active', '2026-01-08');
    insertUser.run('usr-3', 2, 'Elena Rostova', 'elena.rostova@gmail.com', 'password123', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80', 25, 'Bronze Patron', 'Active', '2026-02-14');
  }

  // Seed Events
  const countEvents = db.prepare('SELECT COUNT(*) as count FROM events').get();
  if (countEvents.count === 0) {
    const insertEvent = db.prepare(`
      INSERT INTO events (id, title, edition, tagline, status, voting_start_date, voting_end_date, gala_date, venue, description, total_ballots_cap, banner_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertEvent.run(
      'evt-2026-annual',
      'Eloria Grand Annual Awards 2026',
      '6th Annual Global Ceremony',
      'Honoring Literary Brilliance & Sonic Mastery',
      'Active',
      '2026-10-01T00:00:00Z',
      '2026-12-31T23:59:59Z',
      '2027-01-15T19:00:00Z',
      'Royal Symphony Hall & Digital Broadcast',
      'VOTERA powered public ballot platform for the worlds premier independent book and music honours.',
      1000000,
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80'
    );
    insertEvent.run(
      'evt-2026-indie',
      'Eloria Mid-Season Indie Spotlight',
      'Spring Edition 2026',
      'Spotlighting Emerging Voices and Independent Prodigies',
      'Upcoming',
      '2027-03-01T00:00:00Z',
      '2027-04-15T23:59:59Z',
      '2027-04-25T18:00:00Z',
      'Atelier Elysian Pavilion',
      'A dedicated showcase for self-published authors and independent recording artists from around the globe.',
      500000,
      'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1600&q=80'
    );
  }

  // Seed Books
  const countBooks = db.prepare('SELECT COUNT(*) as count FROM books').get();
  if (countBooks.count === 0) {
    const insertBook = db.prepare(`
      INSERT INTO books (id, title, author, category, publisher, year, cover_url, description, votes_count, is_featured, is_trending, rating, isbn, pages)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const initialBooks = [
      ['book-1', 'Echoes of the Obsidian Sea', 'Aurelia Hawthorne', 'Fantasy & Sci-Fi', 'Valen & Croft Publishing', 2026, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80', 'An expansive gothic fantasy following an archivist who discovers an uncharted oceanic rift beneath the imperial capital where lost civilizational memories whisper to the living.', 4280, 1, 1, 4.9, '978-0-19-953556-9', 486],
      ['book-2', 'The Architecture of Solitude', 'Kaelen Vance', 'Literary Masterpiece', 'Elysian Press', 2026, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80', 'A searing exploration of modern alienation and urban quietude set across three generations of brutalist architects reshaping post-war European coastlines.', 3950, 1, 1, 4.8, '978-1-4028-9462-6', 368],
      ['book-3', 'When Night Swallowed the Sun', 'Miriam Al-Mansoor', 'Fiction of the Year', 'Meridian Books', 2025, 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=800&q=80', 'Set during a celestial eclipse that refuses to end, a desert nomadic clan embarks on an odyssey toward the northern ice shelf carrying the embers of ancient starlight.', 3420, 0, 1, 4.7, '978-0-307-27767-1', 412],
      ['book-4', 'The Clockwork Murders', 'Sebastian Sterling', 'Mystery & Thriller', 'Blackwood Gazette Press', 2026, 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=800&q=80', 'A Victorian horologist is implicated in an impossible string of palace assassinations executed with astronomical chronometers ticking down in synchronized harmony.', 2890, 0, 0, 4.6, '978-0-06-112008-4', 350],
      ['book-5', 'Silent Hymns for Starlight', 'Leona Chen', 'Poetry & Essays', 'Constellation Editions', 2026, 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=800&q=80', 'Lyrical reflections on astronomical observations, silence in the digital epoch, and the enduring resonance of human empathy across quiet horizons.', 2310, 1, 0, 4.9, '978-0-14-310595-4', 204],
      ['book-6', 'The Glass Orchard', 'Damian Rousseau', 'Debut Author', 'Silverthorn Press', 2026, 'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&w=800&q=80', 'A dazzling magical realism debut centered on an inherited greenhouse in Normandy where crystallised memories bloom as fragile glass fruit.', 2150, 0, 1, 4.8, '978-0-374-10409-2', 298],
      ['book-7', 'Chrono-Spire', 'Dr. Ronald Kim', 'Fantasy & Sci-Fi', 'Aetherion Media', 2026, 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=800&q=80', 'In an orbital metropolis built above Jupiter, an apprentice astrophysicist unearths a device that shifts the perception of time for an entire sector.', 1820, 0, 0, 4.5, '978-0-553-38016-3', 520],
      ['book-8', 'Whispers of the Seine', 'Camille Delacroix', 'Literary Masterpiece', 'Lutetia Literary', 2026, 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80', 'A poetic monologue reflecting upon Parisian riverside bookstalls, forgotten letters from resistance fighters, and the fragrance of old leather.', 1640, 0, 0, 4.7, '978-2-07-036822-8', 240]
    ];
    for (const b of initialBooks) {
      insertBook.run(...b);
    }
  }

  // Seed Music
  const countMusic = db.prepare('SELECT COUNT(*) as count FROM music').get();
  if (countMusic.count === 0) {
    const insertTrack = db.prepare(`
      INSERT INTO music (id, title, artist, category, album, release_year, duration, cover_url, preview_audio_url, description, votes_count, is_featured, is_trending, plays_count)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const initialTracks = [
      ['music-1', 'Midnight Symphony in D Minor', 'Valeria & The Orchestra', 'Classical & Cinematic', 'Nocturnes of the Capital', 2026, '4:18', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 'A haunting orchestral composition featuring sweeping cello solos and subtle modular synthesis, capturing the solitary grandeur of midnight rain.', 4620, 1, 1, '1.4M'],
      ['music-2', 'Elysian Horizon', 'Sora Nova', 'Song of the Year', 'Starlight Architecture', 2026, '3:45', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', 'An ethereal indie-pop anthem celebrating quiet resilience and dawn over mountain peaks, layered with acoustic guitars and atmospheric reverbs.', 4190, 1, 1, '2.8M'],
      ['music-3', 'Velvet Constellations', 'Marcus Thorne ft. Maya Sol', 'R&B / Neo-Soul', 'Indigo Hours', 2026, '4:02', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', 'Warm rhodes electric pianos, syncopated vintage drum grooves, and buttery vocal harmonies addressing modern romantic devotion.', 3780, 0, 1, '980K'],
      ['music-4', 'Chronicles of Solitude', 'The Northward Collective', 'Best Album', 'Chronicles of Solitude (LP)', 2025, '42:15', 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=80', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', 'An internationally lauded concept album exploring arctic geography, solitude, and post-rock crescendos that swell like maritime squalls.', 3240, 1, 0, '3.1M'],
      ['music-5', 'Aura of the Phoenix', 'Elena Rinaldi', 'Artist of the Year', 'Metamorphosis', 2026, '3:52', 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', 'Groundbreaking multidisciplinary producer and vocal virtuoso redefining global pop with avant-garde brass arrangements.', 2980, 0, 1, '4.5M'],
      ['music-6', 'Paper Boats in Autumn', 'Finnian & The Fables', 'Indie & Alternative', 'Folk Tales for Sleepwalkers', 2026, '3:30', 'https://images.unsplash.com/photo-1445985543468-79f864bc8c53?auto=format&fit=crop&w=800&q=80', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', 'Intimate fingerpicked acoustic storytelling reminiscing on childhood friendships, riverbanks, and memories preserved in amber.', 2470, 0, 0, '620K'],
      ['music-7', 'Labyrinth of Neon', 'Cipher X', 'Indie & Alternative', 'Cybernetic Monologue', 2026, '4:45', 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', 'Driving analog synth basslines juxtaposed with delicate vocoder whispers portraying nocturnal cityscapes.', 1950, 0, 0, '740K'],
      ['music-8', 'Resonance of Peace', 'Amira Hassan', 'Song of the Year', 'Oasis Hymns', 2026, '3:58', 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=800&q=80', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', 'Traditional oud strings meet modern ambient choral harmonies in a prayer for international unity and healing.', 1810, 0, 0, '890K']
    ];
    for (const m of initialTracks) {
      insertTrack.run(...m);
    }
  }

  // Seed Packages
  const countPackages = db.prepare('SELECT COUNT(*) as count FROM packages').get();
  if (countPackages.count === 0) {
    const insertPackage = db.prepare(`
      INSERT INTO packages (id, name, ballots, bonus_ballots, price, original_price, tag, is_popular, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const initialPackages = [
      ['pkg-starter', 'Starter Ballot Pack', 10, 0, 25000, 25000, 'Beginner', 0, 'Perfect for supporting your single favorite book or breakout musical artist.'],
      ['pkg-enthusiast', 'Enthusiast Ballot Pack', 50, 5, 100000, 125000, 'Most Popular', 1, 'Cast decisive votes across multiple literary and musical award categories.'],
      ['pkg-connoisseur', 'Connoisseur Ballot Pack', 150, 25, 250000, 350000, 'Best Value', 0, 'Empower your favored authors and artists with significant voting weight.'],
      ['pkg-patron', 'Grand Patron VIP Pack', 500, 120, 750000, 1100000, 'Patron VIP', 0, 'The definitive prestige package for ultimate influence and cultural patronage.']
    ];
    for (const p of initialPackages) {
      insertPackage.run(...p);
    }
  }

  // Seed Transactions
  const countTransactions = db.prepare('SELECT COUNT(*) as count FROM transactions').get();
  if (countTransactions.count === 0) {
    const insertTxn = db.prepare(`
      INSERT INTO transactions (id, user_id, user_name, user_email, package_id, package_name, ballots, amount, payment_method, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertTxn.run('TXN-882910', 'usr-1', 'Sophia Vance', 'sophia.vance@gmail.com', 'pkg-enthusiast', 'Enthusiast Ballot Pack', 55, 100000, 'BCA Virtual Account', 'Completed', '2026-11-28T14:32:00Z');
    insertTxn.run('TXN-882911', 'usr-2', 'Julian Thorne', 'julian.thorne@gmail.com', 'pkg-connoisseur', 'Connoisseur Ballot Pack', 175, 250000, 'QRIS / GoPay', 'Completed', '2026-11-29T10:15:00Z');
    insertTxn.run('TXN-882912', 'usr-3', 'Elena Rostova', 'elena.rostova@gmail.com', 'pkg-starter', 'Starter Ballot Pack', 10, 25000, 'Mandiri Livin Virtual Account', 'Completed', '2026-11-30T09:40:00Z');
  }

  // Seed Votes Log
  const countVotes = db.prepare('SELECT COUNT(*) as count FROM votes_log').get();
  if (countVotes.count === 0) {
    const insertVote = db.prepare(`
      INSERT INTO votes_log (id, user_id, user_name, nominee_id, nominee_title, type, category, ballots, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertVote.run('vote-log-1', 'usr-1', 'Sophia Vance', 'book-1', 'Echoes of the Obsidian Sea', 'book', 'Fantasy & Sci-Fi', 20, '2026-11-28T15:10:00Z');
    insertVote.run('vote-log-2', 'usr-2', 'Julian Thorne', 'music-1', 'Midnight Symphony in D Minor', 'music', 'Classical & Cinematic', 35, '2026-11-29T11:05:00Z');
    insertVote.run('vote-log-3', 'usr-2', 'Julian Thorne', 'music-2', 'Elysian Horizon', 'music', 'Song of the Year', 50, '2026-11-29T11:20:00Z');
    insertVote.run('vote-log-4', 'usr-3', 'Elena Rostova', 'book-2', 'The Architecture of Solitude', 'book', 'Literary Masterpiece', 10, '2026-11-30T10:02:00Z');
  }

  // Seed Ratings
  const countRatings = db.prepare('SELECT COUNT(*) as count FROM ratings').get();
  if (countRatings.count === 0) {
    const insertRating = db.prepare(`
      INSERT INTO ratings (id, user_id, user_name, item_id, item_type, score, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertRating.run('rat-seed-1', 'usr-1', 'Sophia Vance', 'book-1', 'book', 5, '2026-11-28T15:15:00Z', '2026-11-28T15:15:00Z');
    insertRating.run('rat-seed-2', 'usr-2', 'Julian Thorne', 'music-1', 'music', 5, '2026-11-29T11:10:00Z', '2026-11-29T11:10:00Z');
  }

  console.log('[DB] Tables ready: roles, users, events, books, music, packages, transactions, votes_log, ratings');
}

initDatabase();

// Helpers
function getRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

// Model adapters
function mapBookRow(r) {
  return {
    id: r.id,
    title: r.title,
    author: r.author,
    category: r.category,
    publisher: r.publisher || '',
    year: r.year,
    coverUrl: r.cover_url,
    description: r.description || '',
    votesCount: r.votes_count || 0,
    isFeatured: !!r.is_featured,
    isTrending: !!r.is_trending,
    rating: r.rating || 4.8,
    ratingCount: r.rating_count || 1,
    isbn: r.isbn || '',
    pages: r.pages || 320,
    createdAt: r.created_at
  };
}

function mapMusicRow(r) {
  return {
    id: r.id,
    title: r.title,
    artist: r.artist,
    category: r.category,
    album: r.album || '',
    releaseYear: r.release_year || 2026,
    duration: r.duration || '3:30',
    coverUrl: r.cover_url,
    previewAudioUrl: r.preview_audio_url || '',
    description: r.description || '',
    votesCount: r.votes_count || 0,
    isFeatured: !!r.is_featured,
    isTrending: !!r.is_trending,
    rating: r.rating || 4.8,
    ratingCount: r.rating_count || 1,
    playsCount: r.plays_count || '1.0M',
    createdAt: r.created_at
  };
}

function mapEventRow(r) {
  return {
    id: r.id,
    title: r.title,
    edition: r.edition,
    tagline: r.tagline || '',
    status: r.status || 'Active',
    votingStartDate: r.voting_start_date,
    votingEndDate: r.voting_end_date,
    galaDate: r.gala_date,
    venue: r.venue || '',
    description: r.description || '',
    totalBallotsCap: r.total_ballots_cap || 1000000,
    bannerUrl: r.banner_url || '',
    createdAt: r.created_at
  };
}

function mapPackageRow(r) {
  return {
    id: r.id,
    name: r.name,
    ballots: r.ballots,
    bonusBallots: r.bonus_ballots || 0,
    price: r.price,
    originalPrice: r.original_price || r.price,
    tag: r.tag || '',
    isPopular: !!r.is_popular,
    description: r.description || '',
    createdAt: r.created_at
  };
}

function mapTxnRow(r) {
  return {
    id: r.id,
    userId: r.user_id,
    userName: r.user_name,
    userEmail: r.user_email,
    packageId: r.package_id,
    packageName: r.package_name,
    ballots: r.ballots,
    amount: r.amount,
    paymentMethod: r.payment_method,
    status: r.status,
    failureReason: r.failure_reason || '',
    createdAt: r.created_at
  };
}

function mapVoteRow(r) {
  return {
    id: r.id,
    userId: r.user_id,
    userName: r.user_name,
    nomineeId: r.nominee_id,
    nomineeTitle: r.nominee_title,
    type: r.type,
    category: r.category,
    ballots: r.ballots,
    timestamp: r.created_at
  };
}

// HTTP Server
const server = http.createServer(async (req, res) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;
  const parts = pathname.split('/').filter(Boolean); // ['api', 'books', 'book-1']

  try {
    // 1. HEALTH CHECK & DATABASE STATS
    if (pathname === '/api/health' && req.method === 'GET') {
      const stats = {};
      const tableNames = ['roles', 'users', 'events', 'books', 'music', 'packages', 'transactions', 'votes_log', 'ratings'];
      if (useSqlite && db) {
        for (const tbl of tableNames) {
          try {
            const count = db.prepare(`SELECT COUNT(*) as c FROM ${tbl}`).get().c;
            stats[tbl] = { count };
          } catch (e) {
            stats[tbl] = { count: 0, error: e.message };
          }
        }
      }
      return sendJSON(res, 200, {
        status: 'online',
        server: 'Eloria Full Relational Database Engine',
        hostingReady: true,
        database: useSqlite ? 'SQLite (eloria.db)' : 'In-Memory',
        dbPath: DB_FILE,
        tables: stats,
        timestamp: new Date().toISOString()
      });
    }

    // Database Explorer API (/api/db/tables & /api/db/table/:name)
    if (pathname === '/api/db/tables' && req.method === 'GET') {
      if (useSqlite && db) {
        const tablesInfo = [];
        const tableNames = ['roles', 'users', 'events', 'books', 'music', 'packages', 'transactions', 'votes_log', 'ratings'];
        for (const tbl of tableNames) {
          try {
            const count = db.prepare(`SELECT COUNT(*) as c FROM ${tbl}`).get().c;
            const columns = db.prepare(`PRAGMA table_info(${tbl})`).all();
            const sampleRows = db.prepare(`SELECT * FROM ${tbl} LIMIT 5`).all();
            tablesInfo.push({
              tableName: tbl,
              count,
              columns: columns.map(c => ({
                cid: c.cid,
                name: c.name,
                type: c.type,
                notnull: c.notnull === 1,
                dflt_value: c.dflt_value,
                pk: c.pk === 1
              })),
              sampleRows
            });
          } catch (err) {
            tablesInfo.push({ tableName: tbl, count: 0, columns: [], error: err.message });
          }
        }
        return sendJSON(res, 200, {
          success: true,
          databaseFile: DB_FILE,
          totalTables: tablesInfo.length,
          tables: tablesInfo
        });
      }
      return sendJSON(res, 500, { success: false, error: 'Database belum siap' });
    }

    // Ambil isi tabel spesifik untuk DB Viewer
    if (parts[0] === 'api' && parts[1] === 'db' && parts[2] === 'table' && parts[3] && req.method === 'GET') {
      const tblName = parts[3];
      const validTables = ['roles', 'users', 'events', 'books', 'music', 'packages', 'transactions', 'votes_log', 'ratings'];
      if (!validTables.includes(tblName)) {
        return sendJSON(res, 400, { success: false, error: 'Tabel tidak valid' });
      }
      if (useSqlite && db) {
        const columns = db.prepare(`PRAGMA table_info(${tblName})`).all();
        const rows = db.prepare(`SELECT * FROM ${tblName} ORDER BY rowid DESC LIMIT 200`).all();
        return sendJSON(res, 200, { success: true, tableName: tblName, columns, rows });
      }
    }

    // 3. ROLES API (/api/roles)
    if (pathname === '/api/roles' && req.method === 'GET') {
      if (useSqlite && db) {
        const roles = db.prepare('SELECT * FROM roles ORDER BY id ASC').all();
        return sendJSON(res, 200, { success: true, data: roles });
      }
    }

    // 4. USERS API (/api/users) - GET, POST, PUT, DELETE
    if (parts[0] === 'api' && parts[1] === 'users') {
      const userId = parts[2];

      // GET ALL USERS
      if (!userId && req.method === 'GET') {
        const query = `
          SELECT 
            u.id, u.role_id, r.role_name as role, u.name, u.email, u.password, 
            u.avatar, u.ballot_balance as ballotBalance, u.membership, u.status, 
            u.created_at as joinedDate
          FROM users u
          JOIN roles r ON u.role_id = r.id
          ORDER BY u.created_at DESC
        `;
        const users = db.prepare(query).all();
        return sendJSON(res, 200, { success: true, data: users });
      }

      // POST CREATE USER (Admin CRUD)
      if (!userId && req.method === 'POST') {
        const body = await getRequestBody(req);
        const newId = body.id || `usr-${Date.now()}`;
        const cleanEmail = (body.email || '').trim().toLowerCase();
        const roleId = (body.role === 'admin' || cleanEmail.endsWith('@admin.com')) ? 1 : 2;
        const roleName = roleId === 1 ? 'admin' : 'user';

        const insert = db.prepare(`
          INSERT INTO users (id, role_id, name, email, password, avatar, ballot_balance, membership, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        insert.run(
          newId,
          roleId,
          body.name || 'Pengguna Baru',
          cleanEmail,
          body.password || 'password123',
          body.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          body.ballotBalance ?? (roleId === 1 ? 9999 : 50),
          body.membership || (roleId === 1 ? 'Executive Committee' : 'Honored Voter'),
          body.status || 'Active'
        );
        return sendJSON(res, 201, {
          success: true,
          message: 'Pengguna berhasil dibuat di tabel users',
          data: { id: newId, role_id: roleId, role: roleName, ...body }
        });
      }

      // PUT UPDATE USER
      if (userId && req.method === 'PUT') {
        const body = await getRequestBody(req);
        const roleId = (body.role === 'admin' || (body.email && body.email.endsWith('@admin.com'))) ? 1 : 2;
        const update = db.prepare(`
          UPDATE users SET
            role_id = COALESCE(?, role_id),
            name = COALESCE(?, name),
            email = COALESCE(?, email),
            password = COALESCE(?, password),
            avatar = COALESCE(?, avatar),
            ballot_balance = COALESCE(?, ballot_balance),
            membership = COALESCE(?, membership),
            status = COALESCE(?, status)
          WHERE id = ?
        `);
        update.run(
          roleId,
          body.name,
          body.email,
          body.password,
          body.avatar,
          body.ballotBalance,
          body.membership,
          body.status,
          userId
        );
        return sendJSON(res, 200, { success: true, message: 'Data pengguna berhasil diperbarui' });
      }

      // DELETE USER
      if (userId && req.method === 'DELETE') {
        db.prepare('DELETE FROM users WHERE id = ?').run(userId);
        return sendJSON(res, 200, { success: true, message: 'Pengguna berhasil dihapus' });
      }
    }

    // 5. AUTH API (LOGIN & REGISTER)
    if (pathname === '/api/auth/register' && req.method === 'POST') {
      const body = await getRequestBody(req);
      const cleanEmail = (body.email || '').trim().toLowerCase();
      const cleanName = (body.name || '').trim();
      const password = body.password || '';

      if (!cleanName || !cleanEmail || !password) {
        return sendJSON(res, 400, { success: false, error: 'Nama, Email, dan Password wajib diisi' });
      }

      let roleId = 2;
      let roleName = 'user';
      if (cleanEmail.endsWith('@admin.com')) {
        roleId = 1;
        roleName = 'admin';
      } else if (!cleanEmail.endsWith('@gmail.com')) {
        return sendJSON(res, 400, {
          success: false,
          error: 'Email harus berakhiran @gmail.com untuk Pemilih atau @admin.com untuk Admin'
        });
      }

      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
      if (existing) {
        return sendJSON(res, 409, { success: false, error: 'Email sudah terdaftar di database' });
      }

      const newId = body.id || `usr-${Date.now()}`;
      const avatar = body.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';
      const ballotBalance = roleId === 1 ? 9999 : 35;
      const membership = roleId === 1 ? 'Executive Committee' : 'Honored Voter';

      db.prepare(`
        INSERT INTO users (id, role_id, name, email, password, avatar, ballot_balance, membership, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Active')
      `).run(newId, roleId, cleanName, cleanEmail, password, avatar, ballotBalance, membership);

      return sendJSON(res, 201, {
        success: true,
        message: 'Registrasi berhasil',
        user: { id: newId, role_id: roleId, role: roleName, name: cleanName, email: cleanEmail, avatar, ballotBalance, membership }
      });
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const body = await getRequestBody(req);
      const cleanEmail = (body.email || '').trim().toLowerCase();
      const password = body.password || '';

      const query = `
        SELECT u.id, u.role_id, r.role_name as role, u.name, u.email, u.password, u.avatar, 
               u.ballot_balance as ballotBalance, u.membership, u.status
        FROM users u
        JOIN roles r ON u.role_id = r.id
        WHERE LOWER(u.email) = ?
      `;
      const user = db.prepare(query).get(cleanEmail);
      if (!user) {
        return sendJSON(res, 404, { success: false, error: 'Akun tidak ditemukan di database' });
      }
      if (user.password !== password) {
        return sendJSON(res, 401, { success: false, error: 'Kata sandi tidak sesuai' });
      }

      return sendJSON(res, 200, { success: true, message: 'Login berhasil', user });
    }

    // 6. BOOKS API (/api/books) - FULL CRUD
    if (parts[0] === 'api' && parts[1] === 'books') {
      const bookId = parts[2];

      // GET ALL BOOKS
      if (!bookId && req.method === 'GET') {
        const rows = db.prepare('SELECT * FROM books ORDER BY votes_count DESC').all();
        return sendJSON(res, 200, { success: true, data: rows.map(mapBookRow) });
      }

      // POST CREATE BOOK (Admin CRUD)
      if (!bookId && req.method === 'POST') {
        const body = await getRequestBody(req);
        const newId = body.id || `book-${Date.now()}`;
        const stmt = db.prepare(`
          INSERT INTO books (id, title, author, category, publisher, year, cover_url, description, votes_count, is_featured, is_trending, rating, isbn, pages)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        stmt.run(
          newId,
          body.title || 'Untitled Book',
          body.author || 'Unknown Author',
          body.category || 'Fiction of the Year',
          body.publisher || '',
          parseInt(body.year || 2026, 10),
          body.coverUrl || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
          body.description || '',
          parseInt(body.votesCount || 0, 10),
          body.isFeatured ? 1 : 0,
          body.isTrending ? 1 : 0,
          parseFloat(body.rating || 4.8),
          body.isbn || '',
          parseInt(body.pages || 320, 10)
        );
        const created = db.prepare('SELECT * FROM books WHERE id = ?').get(newId);
        return sendJSON(res, 201, { success: true, message: 'Buku berhasil ditambahkan ke database', data: mapBookRow(created) });
      }

      // PUT UPDATE BOOK (Admin CRUD)
      if (bookId && req.method === 'PUT') {
        const body = await getRequestBody(req);
        const stmt = db.prepare(`
          UPDATE books SET
            title = COALESCE(?, title),
            author = COALESCE(?, author),
            category = COALESCE(?, category),
            publisher = COALESCE(?, publisher),
            year = COALESCE(?, year),
            cover_url = COALESCE(?, cover_url),
            description = COALESCE(?, description),
            votes_count = COALESCE(?, votes_count),
            is_featured = COALESCE(?, is_featured),
            is_trending = COALESCE(?, is_trending),
            rating = COALESCE(?, rating),
            isbn = COALESCE(?, isbn),
            pages = COALESCE(?, pages)
          WHERE id = ?
        `);
        stmt.run(
          body.title,
          body.author,
          body.category,
          body.publisher,
          body.year !== undefined ? parseInt(body.year, 10) : null,
          body.coverUrl,
          body.description,
          body.votesCount !== undefined ? parseInt(body.votesCount, 10) : null,
          body.isFeatured !== undefined ? (body.isFeatured ? 1 : 0) : null,
          body.isTrending !== undefined ? (body.isTrending ? 1 : 0) : null,
          body.rating !== undefined ? parseFloat(body.rating) : null,
          body.isbn,
          body.pages !== undefined ? parseInt(body.pages, 10) : null,
          bookId
        );
        const updated = db.prepare('SELECT * FROM books WHERE id = ?').get(bookId);
        return sendJSON(res, 200, { success: true, message: 'Buku berhasil diperbarui', data: updated ? mapBookRow(updated) : null });
      }

      // DELETE BOOK (Admin CRUD)
      if (bookId && req.method === 'DELETE') {
        db.prepare('DELETE FROM books WHERE id = ?').run(bookId);
        return sendJSON(res, 200, { success: true, message: 'Buku berhasil dihapus dari database' });
      }
    }

    // 7. MUSIC API (/api/music) - FULL CRUD
    if (parts[0] === 'api' && parts[1] === 'music') {
      const musicId = parts[2];

      // GET ALL MUSIC
      if (!musicId && req.method === 'GET') {
        const rows = db.prepare('SELECT * FROM music ORDER BY votes_count DESC').all();
        return sendJSON(res, 200, { success: true, data: rows.map(mapMusicRow) });
      }

      // POST CREATE MUSIC (Admin CRUD)
      if (!musicId && req.method === 'POST') {
        const body = await getRequestBody(req);
        const newId = body.id || `music-${Date.now()}`;
        const stmt = db.prepare(`
          INSERT INTO music (id, title, artist, category, album, release_year, duration, cover_url, preview_audio_url, description, votes_count, is_featured, is_trending, plays_count)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        stmt.run(
          newId,
          body.title || 'Untitled Track',
          body.artist || 'Unknown Artist',
          body.category || 'Song of the Year',
          body.album || '',
          parseInt(body.releaseYear || 2026, 10),
          body.duration || '3:30',
          body.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
          body.previewAudioUrl || '',
          body.description || '',
          parseInt(body.votesCount || 0, 10),
          body.isFeatured ? 1 : 0,
          body.isTrending ? 1 : 0,
          body.playsCount || '1.0M'
        );
        const created = db.prepare('SELECT * FROM music WHERE id = ?').get(newId);
        return sendJSON(res, 201, { success: true, message: 'Musik berhasil didaftarkan ke database', data: mapMusicRow(created) });
      }

      // PUT UPDATE MUSIC (Admin CRUD)
      if (musicId && req.method === 'PUT') {
        const body = await getRequestBody(req);
        const stmt = db.prepare(`
          UPDATE music SET
            title = COALESCE(?, title),
            artist = COALESCE(?, artist),
            category = COALESCE(?, category),
            album = COALESCE(?, album),
            release_year = COALESCE(?, release_year),
            duration = COALESCE(?, duration),
            cover_url = COALESCE(?, cover_url),
            preview_audio_url = COALESCE(?, preview_audio_url),
            description = COALESCE(?, description),
            votes_count = COALESCE(?, votes_count),
            is_featured = COALESCE(?, is_featured),
            is_trending = COALESCE(?, is_trending),
            plays_count = COALESCE(?, plays_count)
          WHERE id = ?
        `);
        stmt.run(
          body.title,
          body.artist,
          body.category,
          body.album,
          body.releaseYear !== undefined ? parseInt(body.releaseYear, 10) : null,
          body.duration,
          body.coverUrl,
          body.previewAudioUrl,
          body.description,
          body.votesCount !== undefined ? parseInt(body.votesCount, 10) : null,
          body.isFeatured !== undefined ? (body.isFeatured ? 1 : 0) : null,
          body.isTrending !== undefined ? (body.isTrending ? 1 : 0) : null,
          body.playsCount,
          musicId
        );
        const updated = db.prepare('SELECT * FROM music WHERE id = ?').get(musicId);
        return sendJSON(res, 200, { success: true, message: 'Musik berhasil diperbarui', data: updated ? mapMusicRow(updated) : null });
      }

      // DELETE MUSIC (Admin CRUD)
      if (musicId && req.method === 'DELETE') {
        db.prepare('DELETE FROM music WHERE id = ?').run(musicId);
        return sendJSON(res, 200, { success: true, message: 'Musik berhasil dihapus dari database' });
      }
    }

    // 8. EVENTS API (/api/events) - FULL CRUD
    if (parts[0] === 'api' && parts[1] === 'events') {
      const eventId = parts[2];

      if (!eventId && req.method === 'GET') {
        const rows = db.prepare('SELECT * FROM events ORDER BY created_at DESC').all();
        return sendJSON(res, 200, { success: true, data: rows.map(mapEventRow) });
      }

      if (!eventId && req.method === 'POST') {
        const body = await getRequestBody(req);
        const newId = body.id || `evt-${Date.now()}`;
        db.prepare(`
          INSERT INTO events (id, title, edition, tagline, status, voting_start_date, voting_end_date, gala_date, venue, description, total_ballots_cap, banner_url)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          newId,
          body.title || 'New Gala Event',
          body.edition || '2026 Edition',
          body.tagline || '',
          body.status || 'Active',
          body.votingStartDate || '',
          body.votingEndDate || '',
          body.galaDate || '',
          body.venue || '',
          body.description || '',
          parseInt(body.totalBallotsCap || 1000000, 10),
          body.bannerUrl || ''
        );
        const created = db.prepare('SELECT * FROM events WHERE id = ?').get(newId);
        return sendJSON(res, 201, { success: true, data: mapEventRow(created) });
      }

      if (eventId && req.method === 'PUT') {
        const body = await getRequestBody(req);
        db.prepare(`
          UPDATE events SET
            title = COALESCE(?, title),
            edition = COALESCE(?, edition),
            tagline = COALESCE(?, tagline),
            status = COALESCE(?, status),
            voting_start_date = COALESCE(?, voting_start_date),
            voting_end_date = COALESCE(?, voting_end_date),
            gala_date = COALESCE(?, gala_date),
            venue = COALESCE(?, venue),
            description = COALESCE(?, description),
            total_ballots_cap = COALESCE(?, total_ballots_cap),
            banner_url = COALESCE(?, banner_url)
          WHERE id = ?
        `).run(
          body.title, body.edition, body.tagline, body.status,
          body.votingStartDate, body.votingEndDate, body.galaDate,
          body.venue, body.description, body.totalBallotsCap, body.bannerUrl, eventId
        );
        return sendJSON(res, 200, { success: true, message: 'Event diperbarui' });
      }

      if (eventId && req.method === 'DELETE') {
        db.prepare('DELETE FROM events WHERE id = ?').run(eventId);
        return sendJSON(res, 200, { success: true, message: 'Event dihapus' });
      }
    }

    // 9. PACKAGES API (/api/packages) - FULL CRUD
    if (parts[0] === 'api' && parts[1] === 'packages') {
      const pkgId = parts[2];

      if (!pkgId && req.method === 'GET') {
        const rows = db.prepare('SELECT * FROM packages ORDER BY price ASC').all();
        return sendJSON(res, 200, { success: true, data: rows.map(mapPackageRow) });
      }

      if (!pkgId && req.method === 'POST') {
        const body = await getRequestBody(req);
        const newId = body.id || `pkg-${Date.now()}`;
        db.prepare(`
          INSERT INTO packages (id, name, ballots, bonus_ballots, price, original_price, tag, is_popular, description)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          newId,
          body.name || 'Paket Ballot',
          parseInt(body.ballots || 10, 10),
          parseInt(body.bonusBallots || 0, 10),
          parseInt(body.price || 25000, 10),
          parseInt(body.originalPrice || body.price || 25000, 10),
          body.tag || '',
          body.isPopular ? 1 : 0,
          body.description || ''
        );
        const created = db.prepare('SELECT * FROM packages WHERE id = ?').get(newId);
        return sendJSON(res, 201, { success: true, data: mapPackageRow(created) });
      }

      if (pkgId && req.method === 'PUT') {
        const body = await getRequestBody(req);
        db.prepare(`
          UPDATE packages SET
            name = COALESCE(?, name),
            ballots = COALESCE(?, ballots),
            bonus_ballots = COALESCE(?, bonus_ballots),
            price = COALESCE(?, price),
            original_price = COALESCE(?, original_price),
            tag = COALESCE(?, tag),
            is_popular = COALESCE(?, is_popular),
            description = COALESCE(?, description)
          WHERE id = ?
        `).run(
          body.name,
          body.ballots !== undefined ? parseInt(body.ballots, 10) : null,
          body.bonusBallots !== undefined ? parseInt(body.bonusBallots, 10) : null,
          body.price !== undefined ? parseInt(body.price, 10) : null,
          body.originalPrice !== undefined ? parseInt(body.originalPrice, 10) : null,
          body.tag,
          body.isPopular !== undefined ? (body.isPopular ? 1 : 0) : null,
          body.description,
          pkgId
        );
        return sendJSON(res, 200, { success: true, message: 'Paket diperbarui' });
      }

      if (pkgId && req.method === 'DELETE') {
        db.prepare('DELETE FROM packages WHERE id = ?').run(pkgId);
        return sendJSON(res, 200, { success: true, message: 'Paket dihapus' });
      }
    }

    // 10. TRANSACTIONS API (/api/transactions)
    if (parts[0] === 'api' && parts[1] === 'transactions') {
      const txnId = parts[2];

      if (!txnId && req.method === 'GET') {
        const rows = db.prepare('SELECT * FROM transactions ORDER BY created_at DESC').all();
        return sendJSON(res, 200, { success: true, data: rows.map(mapTxnRow) });
      }

      if (!txnId && req.method === 'POST') {
        const body = await getRequestBody(req);
        const newId = body.id || `TXN-${Math.floor(100000 + Math.random() * 900000)}`;
        const ballots = parseInt(body.ballots || 0, 10);
        const status = body.status || 'Completed';

        db.prepare(`
          INSERT INTO transactions (id, user_id, user_name, user_email, package_id, package_name, ballots, amount, payment_method, status, failure_reason, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          newId,
          body.userId,
          body.userName,
          body.userEmail,
          body.packageId || '',
          body.packageName || '',
          ballots,
          parseInt(body.amount || 0, 10),
          body.paymentMethod || 'Manual',
          status,
          body.failureReason || null,
          body.createdAt || new Date().toISOString()
        );

        if (status === 'Completed' && ballots > 0 && body.userId) {
          db.prepare('UPDATE users SET ballot_balance = ballot_balance + ? WHERE id = ?').run(ballots, body.userId);
        }

        return sendJSON(res, 201, { success: true, data: { id: newId, ...body } });
      }

      if (txnId && req.method === 'PUT') {
        const body = await getRequestBody(req);
        if (body.status) {
          db.prepare('UPDATE transactions SET status = ? WHERE id = ?').run(body.status, txnId);
        }
        return sendJSON(res, 200, { success: true, message: 'Status transaksi diperbarui' });
      }
    }

    // 11. VOTES API (/api/votes)
    if (pathname === '/api/votes' && req.method === 'GET') {
      const rows = db.prepare('SELECT * FROM votes_log ORDER BY created_at DESC').all();
      return sendJSON(res, 200, { success: true, data: rows.map(mapVoteRow) });
    }

    if (pathname === '/api/votes' && req.method === 'POST') {
      const body = await getRequestBody(req);
      const newId = body.id || `vote-log-${Date.now()}`;
      const ballots = parseInt(body.ballots || 1, 10);

      // Simpan log vote
      db.prepare(`
        INSERT INTO votes_log (id, user_id, user_name, nominee_id, nominee_title, type, category, ballots, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        newId,
        body.userId,
        body.userName,
        body.nomineeId,
        body.nomineeTitle,
        body.type,
        body.category || '',
        ballots,
        body.timestamp || new Date().toISOString()
      );

      // Tambah suara ke nominee (buku atau musik)
      if (body.type === 'book') {
        db.prepare('UPDATE books SET votes_count = votes_count + ? WHERE id = ?').run(ballots, body.nomineeId);
      } else {
        db.prepare('UPDATE music SET votes_count = votes_count + ? WHERE id = ?').run(ballots, body.nomineeId);
      }

      // Kurangi saldo voter di database
      db.prepare('UPDATE users SET ballot_balance = MAX(0, ballot_balance - ?) WHERE id = ?').run(ballots, body.userId);

      return sendJSON(res, 201, { success: true, message: 'Suara tersimpan di database', id: newId });
    }

    // 11B. RATINGS API (/api/ratings)
    if (pathname === '/api/ratings' && req.method === 'GET') {
      const rows = db.prepare('SELECT * FROM ratings ORDER BY updated_at DESC').all();
      const mapped = rows.map(r => ({
        id: r.id,
        userId: r.user_id,
        userName: r.user_name,
        nomineeId: r.item_id,
        type: r.item_type,
        score: r.score,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));
      return sendJSON(res, 200, { success: true, data: mapped });
    }

    if (pathname === '/api/ratings' && req.method === 'POST') {
      const body = await getRequestBody(req);
      const score = Math.max(1, Math.min(5, parseInt(body.score || 5, 10)));
      const itemType = body.type === 'music' ? 'music' : 'book';
      const itemId = body.nomineeId;
      const userId = body.userId;
      const userName = body.userName || 'Voter';
      const nowIso = new Date().toISOString();

      if (!userId || !itemId) {
        return sendJSON(res, 400, { success: false, error: 'userId dan nomineeId wajib diisi' });
      }

      const existing = db.prepare(
        'SELECT id, score FROM ratings WHERE user_id = ? AND item_id = ? AND item_type = ?'
      ).get(userId, itemId, itemType);

      let ratingId;
      if (existing) {
        ratingId = existing.id;
        db.prepare(
          'UPDATE ratings SET score = ?, user_name = ?, updated_at = ? WHERE id = ?'
        ).run(score, userName, nowIso, ratingId);
      } else {
        ratingId = body.id || `rat-${Date.now()}`;
        db.prepare(
          'INSERT INTO ratings (id, user_id, user_name, item_id, item_type, score, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(ratingId, userId, userName, itemId, itemType, score, nowIso, nowIso);
      }

      // Compute updated average from ratings table (with baseline 1 initial rating if item exists)
      const tbl = itemType === 'music' ? 'music' : 'books';
      const userRatings = db.prepare(
        'SELECT score FROM ratings WHERE item_id = ? AND item_type = ?'
      ).all(itemId, itemType);

      const sumScores = userRatings.reduce((acc, r) => acc + Number(r.score || 0), 0);
      const countScores = userRatings.length;
      const newAvg = countScores > 0 ? Number((sumScores / countScores).toFixed(1)) : score;

      db.prepare(`UPDATE ${tbl} SET rating = ?, rating_count = ? WHERE id = ?`).run(
        newAvg,
        countScores,
        itemId
      );

      return sendJSON(res, 201, {
        success: true,
        message: 'Rating berhasil disimpan ke database',
        data: {
          id: ratingId,
          userId,
          userName,
          nomineeId: itemId,
          type: itemType,
          score,
          averageRating: newAvg,
          ratingCount: countScores,
          updatedAt: nowIso,
        },
      });
    }

    // 12. EXPORT DATABASE SQL
    if (pathname === '/api/export-sql' && req.method === 'GET') {
      const sqlPath = path.join(__dirname, '..', 'database.sql');
      if (fs.existsSync(sqlPath)) {
        const sqlContent = fs.readFileSync(sqlPath, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'text/plain; charset=utf-8',
          'Content-Disposition': 'attachment; filename="eloria_database.sql"',
          'Access-Control-Allow-Origin': '*'
        });
        return res.end(sqlContent);
      }
    }

    // 404
    return sendJSON(res, 404, { error: 'Route API tidak ditemukan' });
  } catch (error) {
    console.error('Server Error:', error);
    return sendJSON(res, 500, { error: 'Internal Server Error', details: error.message });
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[Server] Port ${PORT} sudah digunakan.`);
    process.exit(0);
  } else {
    console.error('Server listen error:', err);
  }
});

server.listen(PORT, () => {
  console.log(`Eloria API Server running on http://localhost:${PORT}`);
  console.log(`SQLite DB: ${DB_FILE}`);
});
