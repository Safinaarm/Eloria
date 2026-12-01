/**
 * Eloria Relational Database & Cloud Sync Service
 * Menghubungkan Frontend ke Database Relasional (eloria.db via Node API)
 * atau berjalan otomatis dalam mode LocalStorage yang aman saat di-hosting di Netlify.
 */

const STORAGE_KEYS = {
  USERS: 'eloria_users_v2',
  BOOKS: 'eloria_books_v2',
  MUSIC: 'eloria_music_v2',
  EVENTS: 'eloria_events_v2',
  PACKAGES: 'eloria_packages_v2',
  TRANSACTIONS: 'eloria_transactions_v2',
  VOTES_LOG: 'eloria_votes_log_v2',
  RATINGS: 'eloria_ratings_v2',
  ENDPOINT: 'eloria_cloud_endpoint',
  DEFAULT_ENDPOINT: 'http://localhost:5000/api',
};

export const ROLE_IDS = {
  ADMIN: 1, // 'admin' di tabel roles
  USER: 2,  // 'user' di tabel roles
};

function isLocalEnvironment() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '';
}

function normalizeApiUrl(rawUrl) {
  if (!rawUrl) return '';
  let cleanUrl = String(rawUrl).trim().replace(/\/+$/, '');
  if (!cleanUrl) return '';
  if (!cleanUrl.endsWith('/api') && !cleanUrl.includes('/api/')) {
    cleanUrl = `${cleanUrl}/api`;
  }
  return cleanUrl;
}

function isLocalUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(url || '');
}

function safeGetCached(key, fallback) {
  try {
    const cached = localStorage.getItem(key);
    if (!cached) return fallback;
    const parsed = JSON.parse(cached);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export const cloudDatabase = {
  // Ambil endpoint database yang aktif (null jika di-hosting statis tanpa backend API)
  getEndpoint() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ENDPOINT);
      if (saved) {
        const normalizedSaved = normalizeApiUrl(saved);
        if (normalizedSaved && (isLocalEnvironment() || !isLocalUrl(normalizedSaved))) {
          return normalizedSaved;
        }
      }
    } catch {}

    const envUrl = normalizeApiUrl(import.meta.env?.VITE_API_URL);
    if (envUrl) return envUrl;

    if (isLocalEnvironment()) {
      return STORAGE_KEYS.DEFAULT_ENDPOINT;
    }

    return null;
  },

  // Cek apakah mode static hosting (tanpa server eksternal)
  isStaticMode() {
    return !this.getEndpoint();
  },

  // Simpan custom hosting endpoint
  setEndpoint(url) {
    if (!url || !url.trim()) {
      localStorage.removeItem(STORAGE_KEYS.ENDPOINT);
    } else {
      const cleanUrl = normalizeApiUrl(url);
      if (cleanUrl) {
        localStorage.setItem(STORAGE_KEYS.ENDPOINT, cleanUrl);
      }
    }
  },

  // Tes koneksi ke database backend
  async checkConnection(customUrl = null) {
    const endpoint = customUrl ? normalizeApiUrl(customUrl) : this.getEndpoint();
    if (!endpoint) {
      return {
        connected: false,
        staticMode: true,
        endpoint: '',
        message: 'Berjalan dalam mode LocalStorage (Netlify Static Hosting).',
      };
    }

    const healthUrl = `${endpoint}/health`;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const res = await fetch(healthUrl, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        return {
          connected: true,
          staticMode: false,
          endpoint,
          server: data.server || 'Eloria DB Server',
          database: data.database || 'SQLite (eloria.db)',
          dbPath: data.dbPath || 'server/eloria.db',
          tables: data.tables || {},
        };
      }
    } catch {
      // Offline / backend not running
    }

    return {
      connected: false,
      staticMode: !isLocalEnvironment(),
      endpoint,
      message: isLocalEnvironment()
        ? 'Server database lokal (server/server.js) belum aktif di port 5000.'
        : 'Server API eksternal tidak dapat dijangkau. Data tetap aman di penyimpanan browser.',
    };
  },

  // Database Explorer
  async fetchDatabaseTables() {
    const endpoint = this.getEndpoint();
    if (!endpoint) return null;
    try {
      const res = await fetch(`${endpoint}/db/tables`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Gagal mengambil daftar tabel dari DB API:', e);
    }
    return null;
  },

  async fetchTableRows(tableName) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return null;
    try {
      const res = await fetch(`${endpoint}/db/table/${tableName}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn(`Gagal mengambil isi tabel ${tableName}:`, e);
    }
    return null;
  },

  // Users CRUD
  async fetchUsersFromDB(fallbackUsers) {
    const endpoint = this.getEndpoint();
    if (endpoint) {
      try {
        const res = await fetch(`${endpoint}/users`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' },
        });
        if (res.ok) {
          const result = await res.json();
          if (result.success && Array.isArray(result.data) && result.data.length > 0) {
            const normalized = result.data.map(u => ({
              ...u,
              role_id: u.role_id || (u.role === 'admin' ? ROLE_IDS.ADMIN : ROLE_IDS.USER),
              role: u.role || (u.role_id === 1 ? 'admin' : 'user'),
            }));
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(normalized));
            return normalized;
          }
        }
      } catch {}
    }
    return this.loadUsers(fallbackUsers);
  },

  async saveUsers(users) {
    try {
      const normalizedUsers = users.map(u => ({
        ...u,
        role_id: u.role_id || (u.role === 'admin' ? ROLE_IDS.ADMIN : ROLE_IDS.USER),
        role: u.role || (u.role_id === 1 ? 'admin' : 'user'),
      }));
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(normalizedUsers));
    } catch {}
  },

  loadUsers(fallbackUsers) {
    const parsed = safeGetCached(STORAGE_KEYS.USERS, null);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map(u => ({
        ...u,
        role_id: u.role_id || (u.role === 'admin' ? ROLE_IDS.ADMIN : ROLE_IDS.USER),
        role: u.role || (u.role_id === 1 ? 'admin' : 'user'),
      }));
    }
    return fallbackUsers;
  },

  async apiRegisterUser(user) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true, user };
    try {
      const res = await fetch(`${endpoint}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async adminCreateUser(user) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true, data: user };
    try {
      const res = await fetch(`${endpoint}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async adminUpdateUser(id, user) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async adminDeleteUser(id) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/users/${id}`, {
        method: 'DELETE',
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  // Books CRUD
  async fetchBooks(fallbackBooks) {
    const endpoint = this.getEndpoint();
    if (endpoint) {
      try {
        const res = await fetch(`${endpoint}/books`);
        if (res.ok) {
          const result = await res.json();
          if (result.success && Array.isArray(result.data) && result.data.length > 0) {
            localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(result.data));
            return result.data;
          }
        }
      } catch {}
    }
    return safeGetCached(STORAGE_KEYS.BOOKS, fallbackBooks);
  },

  async apiAddBook(book) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true, data: book };
    try {
      const res = await fetch(`${endpoint}/books`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async apiUpdateBook(id, book) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/books/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async apiDeleteBook(id) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/books/${id}`, {
        method: 'DELETE',
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  // Music CRUD
  async fetchMusic(fallbackMusic) {
    const endpoint = this.getEndpoint();
    if (endpoint) {
      try {
        const res = await fetch(`${endpoint}/music`);
        if (res.ok) {
          const result = await res.json();
          if (result.success && Array.isArray(result.data) && result.data.length > 0) {
            localStorage.setItem(STORAGE_KEYS.MUSIC, JSON.stringify(result.data));
            return result.data;
          }
        }
      } catch {}
    }
    return safeGetCached(STORAGE_KEYS.MUSIC, fallbackMusic);
  },

  async apiAddMusic(track) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true, data: track };
    try {
      const res = await fetch(`${endpoint}/music`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(track),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async apiUpdateMusic(id, track) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/music/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(track),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async apiDeleteMusic(id) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/music/${id}`, {
        method: 'DELETE',
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  // Events CRUD
  async fetchEvents(fallbackEvents) {
    const endpoint = this.getEndpoint();
    if (endpoint) {
      try {
        const res = await fetch(`${endpoint}/events`);
        if (res.ok) {
          const result = await res.json();
          if (result.success && Array.isArray(result.data) && result.data.length > 0) {
            localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(result.data));
            return result.data;
          }
        }
      } catch {}
    }
    return safeGetCached(STORAGE_KEYS.EVENTS, fallbackEvents);
  },

  async apiAddEvent(event) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true, data: event };
    try {
      const res = await fetch(`${endpoint}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async apiUpdateEvent(id, event) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/events/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async apiDeleteEvent(id) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/events/${id}`, {
        method: 'DELETE',
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  // Packages CRUD
  async fetchPackages(fallbackPackages) {
    const endpoint = this.getEndpoint();
    if (endpoint) {
      try {
        const res = await fetch(`${endpoint}/packages`);
        if (res.ok) {
          const result = await res.json();
          if (result.success && Array.isArray(result.data) && result.data.length > 0) {
            localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(result.data));
            return result.data;
          }
        }
      } catch {}
    }
    return safeGetCached(STORAGE_KEYS.PACKAGES, fallbackPackages);
  },

  async apiAddPackage(pkg) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true, data: pkg };
    try {
      const res = await fetch(`${endpoint}/packages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pkg),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async apiUpdatePackage(id, pkg) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/packages/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pkg),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async apiDeletePackage(id) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/packages/${id}`, {
        method: 'DELETE',
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  // Transactions, Votes & Ratings
  async fetchTransactions(fallbackTransactions = []) {
    const endpoint = this.getEndpoint();
    if (endpoint) {
      try {
        const res = await fetch(`${endpoint}/transactions`);
        if (res.ok) {
          const result = await res.json();
          if (result.success && Array.isArray(result.data)) {
            localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(result.data));
            return result.data;
          }
        }
      } catch {}
    }
    return safeGetCached(STORAGE_KEYS.TRANSACTIONS, fallbackTransactions);
  },

  async recordTransaction(txn) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(txn),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async apiUpdateTransactionStatus(id, status) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/transactions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async fetchVotes(fallbackVotes = []) {
    const endpoint = this.getEndpoint();
    if (endpoint) {
      try {
        const res = await fetch(`${endpoint}/votes`);
        if (res.ok) {
          const result = await res.json();
          if (result.success && Array.isArray(result.data)) {
            localStorage.setItem(STORAGE_KEYS.VOTES_LOG, JSON.stringify(result.data));
            return result.data;
          }
        }
      } catch {}
    }
    return safeGetCached(STORAGE_KEYS.VOTES_LOG, fallbackVotes);
  },

  async recordVote(vote) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true };
    try {
      const res = await fetch(`${endpoint}/votes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vote),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async fetchRatings(fallbackRatings = []) {
    const endpoint = this.getEndpoint();
    if (endpoint) {
      try {
        const res = await fetch(`${endpoint}/ratings`);
        if (res.ok) {
          const result = await res.json();
          if (result.success && Array.isArray(result.data)) {
            localStorage.setItem(STORAGE_KEYS.RATINGS, JSON.stringify(result.data));
            return result.data;
          }
        }
      } catch {}
    }
    return safeGetCached(STORAGE_KEYS.RATINGS, fallbackRatings);
  },

  async submitRating(ratingPayload) {
    const endpoint = this.getEndpoint();
    if (!endpoint) return { success: true, localOnly: true, data: ratingPayload };
    try {
      const res = await fetch(`${endpoint}/ratings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ratingPayload),
      });
      return await res.json();
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  // Export File Database SQL (API atau fallback file statis /database.sql)
  exportDatabaseSQL() {
    const endpoint = this.getEndpoint();
    if (endpoint) {
      window.open(`${endpoint}/export-sql`, '_blank');
      return;
    }
    const link = document.createElement('a');
    link.href = '/database.sql';
    link.download = 'eloria_database.sql';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  // Export File Backup JSON
  exportDatabaseJSON(payload, filename = 'eloria_database_backup.json') {
    const jsonString = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },
};
