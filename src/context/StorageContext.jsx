import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_EVENTS,
  INITIAL_BOOKS,
  INITIAL_MUSIC,
  INITIAL_PACKAGES,
  INITIAL_USERS,
  INITIAL_TRANSACTIONS,
  INITIAL_VOTES_LOG,
  INITIAL_RATINGS,
} from '../data/initialData';
import { cloudDatabase } from '../utils/cloudDatabase';

const StorageContext = createContext();

const STORAGE_KEYS = {
  EVENTS: 'eloria_events_v2',
  BOOKS: 'eloria_books_v2',
  MUSIC: 'eloria_music_v2',
  PACKAGES: 'eloria_packages_v2',
  USERS: 'eloria_users_v2',
  CURRENT_USER_ID: 'eloria_current_user_id_v2',
  TRANSACTIONS: 'eloria_transactions_v2',
  VOTES_LOG: 'eloria_votes_log_v2',
  RATINGS: 'eloria_ratings_v2',
  VIEW_MODE: 'eloria_view_mode_v2', // 'user' or 'admin'
  THEME: 'eloria_theme_v2', // 'dark' or 'light'
};

function getStored(key, fallback) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.error('Storage reading error', e);
    return fallback;
  }
}

function setStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage saving error', e);
  }
}

export function StorageProvider({ children }) {
  // Theme state: 'dark' (default) or 'light'
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
      return savedTheme === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  // Apply theme to html root
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Main data states
  const [events, setEvents] = useState(() => getStored(STORAGE_KEYS.EVENTS, INITIAL_EVENTS));
  const [books, setBooks] = useState(() => getStored(STORAGE_KEYS.BOOKS, INITIAL_BOOKS));
  const [music, setMusic] = useState(() => getStored(STORAGE_KEYS.MUSIC, INITIAL_MUSIC));
  const [packages, setPackages] = useState(() => getStored(STORAGE_KEYS.PACKAGES, INITIAL_PACKAGES));
  const [users, setUsers] = useState(() => cloudDatabase.loadUsers(INITIAL_USERS));
  
  // Current user state (can be null if visitor / not logged in)
  const [currentUserId, setCurrentUserId] = useState(() => getStored(STORAGE_KEYS.CURRENT_USER_ID, null));
  const [transactions, setTransactions] = useState(() => getStored(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS));
  const [votesLog, setVotesLog] = useState(() => getStored(STORAGE_KEYS.VOTES_LOG, INITIAL_VOTES_LOG));
  const [ratings, setRatings] = useState(() => getStored(STORAGE_KEYS.RATINGS, INITIAL_RATINGS));
  const [viewMode, setViewMode] = useState(() => getStored(STORAGE_KEYS.VIEW_MODE, 'user')); // 'user' or 'admin'
  const [notification, setNotification] = useState(null);

  // Global Auth Modal State
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login'); // 'login' or 'register'
  const [authRedirectAction, setAuthRedirectAction] = useState(null);

  // Sync state to LocalStorage & Cloud DB
  useEffect(() => setStored(STORAGE_KEYS.EVENTS, events), [events]);
  useEffect(() => setStored(STORAGE_KEYS.BOOKS, books), [books]);
  useEffect(() => setStored(STORAGE_KEYS.MUSIC, music), [music]);
  useEffect(() => setStored(STORAGE_KEYS.PACKAGES, packages), [packages]);
  useEffect(() => {
    cloudDatabase.saveUsers(users);
  }, [users]);
  useEffect(() => setStored(STORAGE_KEYS.CURRENT_USER_ID, currentUserId), [currentUserId]);
  useEffect(() => setStored(STORAGE_KEYS.TRANSACTIONS, transactions), [transactions]);
  useEffect(() => setStored(STORAGE_KEYS.VOTES_LOG, votesLog), [votesLog]);
  useEffect(() => setStored(STORAGE_KEYS.RATINGS, ratings), [ratings]);
  useEffect(() => setStored(STORAGE_KEYS.VIEW_MODE, viewMode), [viewMode]);

  // Coba sinkronisasi otomatis dari server database saat aplikasi dimuat
  useEffect(() => {
    // 1. Sync Users
    cloudDatabase.fetchUsersFromDB(INITIAL_USERS).then(dbUsers => {
      if (Array.isArray(dbUsers) && dbUsers.length > 0) {
        setUsers(dbUsers);
      }
    }).catch(() => {});

    // 2. Sync Books
    cloudDatabase.fetchBooks(INITIAL_BOOKS).then(dbBooks => {
      if (Array.isArray(dbBooks) && dbBooks.length > 0) {
        setBooks(dbBooks);
      }
    }).catch(() => {});

    // 3. Sync Music
    cloudDatabase.fetchMusic(INITIAL_MUSIC).then(dbMusic => {
      if (Array.isArray(dbMusic) && dbMusic.length > 0) {
        setMusic(dbMusic);
      }
    }).catch(() => {});

    // 4. Sync Events
    cloudDatabase.fetchEvents(INITIAL_EVENTS).then(dbEvents => {
      if (Array.isArray(dbEvents) && dbEvents.length > 0) {
        setEvents(dbEvents);
      }
    }).catch(() => {});

    // 5. Sync Packages
    cloudDatabase.fetchPackages(INITIAL_PACKAGES).then(dbPkgs => {
      if (Array.isArray(dbPkgs) && dbPkgs.length > 0) {
        setPackages(dbPkgs);
      }
    }).catch(() => {});

    // 6. Sync Ratings
    cloudDatabase.fetchRatings(INITIAL_RATINGS).then(dbRatings => {
      if (Array.isArray(dbRatings) && dbRatings.length > 0) {
        setRatings(dbRatings);
      }
    }).catch(() => {});

    // 7. Sync Transactions
    cloudDatabase.fetchTransactions(INITIAL_TRANSACTIONS).then(dbTxns => {
      if (Array.isArray(dbTxns) && dbTxns.length > 0) {
        setTransactions(dbTxns);
      }
    }).catch(() => {});

    // 8. Sync Votes Log
    cloudDatabase.fetchVotes(INITIAL_VOTES_LOG).then(dbVotes => {
      if (Array.isArray(dbVotes) && dbVotes.length > 0) {
        setVotesLog(dbVotes);
      }
    }).catch(() => {});
  }, []);

  // Current User Object
  const currentUser = users.find(u => u.id === currentUserId) || null;
  const isLoggedIn = !!currentUser;

  const notify = (title, message, type = 'success') => {
    setNotification({ id: Date.now(), title, message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  const openAuthModal = (mode = 'login', redirectAction = null) => {
    setAuthModalMode(mode);
    setAuthRedirectAction(() => redirectAction);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setAuthRedirectAction(null);
  };

  // Register user
  const registerUser = ({ name, email, password }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim();

    if (!cleanName) {
      notify('Nama Diperlukan', 'Silakan masukkan nama lengkap Anda.', 'error');
      return { success: false, error: 'Nama diperlukan' };
    }

    if (!cleanEmail) {
      notify('Email Diperlukan', 'Silakan masukkan alamat email.', 'error');
      return { success: false, error: 'Email diperlukan' };
    }

    // Role Rule Check:
    // user email must end with @gmail.com
    // admin email must end with @admin.com
    const isAdmin = cleanEmail.endsWith('@admin.com');
    const isUser = cleanEmail.endsWith('@gmail.com');

    if (!isAdmin && !isUser) {
      notify(
        'Format Email Tidak Sesuai',
        'Akun Voter wajib berakhiran @gmail.com, atau @admin.com untuk Administrator Resmi.',
        'error'
      );
      return {
        success: false,
        error: 'Email harus diakhiri dengan @gmail.com (User) atau @admin.com (Admin)'
      };
    }

    if (!password || password.length < 4) {
      notify('Password Terlalu Pendek', 'Password minimal 4 karakter.', 'error');
      return { success: false, error: 'Password minimal 4 karakter' };
    }

    // Check duplicate email
    const exists = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      notify('Email Sudah Digunakan', 'Email ini telah terdaftar. Silakan langsung masuk (Login).', 'error');
      return { success: false, error: 'Email sudah terdaftar' };
    }

    const roleId = isAdmin ? 1 : 2;
    const roleName = isAdmin ? 'admin' : 'user';

    const newUser = {
      id: `usr-${Date.now()}`,
      role_id: roleId,
      role: roleName,
      name: cleanName,
      email: cleanEmail,
      password: password,
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80`,
      ballotBalance: isAdmin ? 9999 : 35, // Free 35 ballots welcome bonus
      membership: isAdmin ? 'Executive Committee' : 'Honored Voter',
      joinedDate: new Date().toISOString().split('T')[0],
      status: 'Active',
    };

    const updatedUsers = [newUser, ...users];
    setUsers(updatedUsers);
    cloudDatabase.saveUsers(updatedUsers);
    cloudDatabase.apiRegisterUser({
      id: newUser.id,
      name: cleanName,
      email: cleanEmail,
      password,
      avatar: newUser.avatar,
    });
    setCurrentUserId(newUser.id);

    if (isAdmin) {
      setViewMode('admin');
      notify('Selamat Datang, Admin!', `Akun ${cleanName} terdaftar sebagai Administrator Resmi.`, 'success');
    } else {
      setViewMode('user');
      notify('Pendaftaran Berhasil!', `Selamat datang ${cleanName}! Anda mendapatkan 35 Ballot gratis.`, 'success');
    }

    closeAuthModal();

    if (authRedirectAction && typeof authRedirectAction === 'function') {
      authRedirectAction(newUser);
    }

    return { success: true, user: newUser };
  };

  // Login user
  const loginUser = ({ email, password }) => {
    const cleanEmail = (email || '').trim().toLowerCase();

    if (!cleanEmail) {
      notify('Email Diperlukan', 'Silakan masukkan email Anda.', 'error');
      return { success: false, error: 'Email diperlukan' };
    }

    const isAdminEmail = cleanEmail.endsWith('@admin.com');
    const isUserEmail = cleanEmail.endsWith('@gmail.com');

    if (!isAdminEmail && !isUserEmail) {
      notify(
        'Format Email Salah',
        'Email akun pemilih harus @gmail.com dan email admin harus @admin.com',
        'error'
      );
      return { success: false, error: 'Email harus berakhiran @gmail.com atau @admin.com' };
    }

    const found = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (!found) {
      notify('Akun Tidak Ditemukan', 'Email belum terdaftar. Silakan pilih menu Daftar Akun.', 'error');
      return { success: false, error: 'Akun tidak ditemukan' };
    }

    if (found.password && found.password !== password) {
      notify('Password Salah', 'Kata sandi yang Anda masukkan tidak sesuai.', 'error');
      return { success: false, error: 'Password salah' };
    }

    setCurrentUserId(found.id);

    if (found.role === 'admin' || isAdminEmail) {
      setViewMode('admin');
      notify('Akses Admin Diberikan', `Selamat datang kembali, ${found.name}.`, 'success');
    } else {
      setViewMode('user');
      notify('Berhasil Masuk', `Selamat datang kembali, ${found.name}.`, 'success');
    }

    closeAuthModal();

    if (authRedirectAction && typeof authRedirectAction === 'function') {
      authRedirectAction(found);
    }

    return { success: true, user: found };
  };

  // Logout
  const logoutUser = () => {
    setCurrentUserId(null);
    setViewMode('user');
    notify('Berhasil Keluar', 'Anda telah keluar dari sesi akun.', 'info');
  };

  // Switch between Portal User and Admin
  const switchViewMode = (mode) => {
    if (mode === 'admin') {
      if (!currentUser || currentUser.role !== 'admin') {
        notify('Akses Dibatasi', 'Hanya akun administrator (@admin.com) yang dapat mengakses portal admin.', 'error');
        openAuthModal('login');
        return;
      }
    }
    setViewMode(mode);
  };

  // Switch Active User (for admin/testing)
  const switchUser = (userId) => {
    setCurrentUserId(userId);
    const target = users.find(u => u.id === userId);
    if (target) {
      if (target.role === 'admin') {
        setViewMode('admin');
      }
      notify('Profil Pengguna Dialihkan', `Aktif sebagai ${target.name}`, 'info');
    }
  };

  // User actions

  // Purchase Ballot Pack
  const purchaseBallot = ({ packageId, paymentMethod }) => {
    if (!currentUser) {
      openAuthModal('login');
      return { success: false, error: 'Harap masuk terlebih dahulu' };
    }

    const pkg = packages.find(p => p.id === packageId);
    if (!pkg) return { success: false, error: 'Paket tidak ditemukan' };

    const totalBallots = pkg.ballots + (pkg.bonusBallots || 0);
    const newTxnId = `TXN-${Math.floor(100000 + Math.random() * 900000)}`;

    const newTxn = {
      id: newTxnId,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      packageId: pkg.id,
      packageName: pkg.name,
      ballots: totalBallots,
      amount: pkg.price,
      paymentMethod,
      status: 'Completed',
      createdAt: new Date().toISOString(),
    };

    // Update transactions
    setTransactions(prev => [newTxn, ...prev]);
    cloudDatabase.recordTransaction(newTxn);

    // Update user ballot balance
    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        return { ...u, ballotBalance: (u.ballotBalance || 0) + totalBallots };
      }
      return u;
    });
    setUsers(updatedUsers);
    cloudDatabase.saveUsers(updatedUsers);

    notify('Pembelian Berhasil!', `+${totalBallots} ballot ditambahkan ke saldo ${currentUser.name}.`, 'success');
    return { success: true, transaction: newTxn };
  };

  // Record Failed Transaction (when payment is cancelled, timed out, or unconfirmed)
  const recordFailedTransaction = ({ packageId, paymentMethod, reason }) => {
    if (!currentUser) {
      notify('Transaksi Gagal', reason || 'Pembayaran tidak dapat diproses.', 'error');
      return { success: false, error: reason || 'Tidak terautentikasi' };
    }

    const pkg = packages.find(p => p.id === packageId);
    if (!pkg) {
      notify('Transaksi Gagal', 'Paket tidak ditemukan.', 'error');
      return { success: false, error: 'Paket tidak ditemukan' };
    }

    const newTxnId = `TXN-${Math.floor(100000 + Math.random() * 900000)}`;
    const failedTxn = {
      id: newTxnId,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      packageId: pkg.id,
      packageName: pkg.name,
      ballots: 0,
      amount: pkg.price,
      paymentMethod: paymentMethod || 'Belum Dipilih',
      status: 'Failed',
      failureReason: reason || 'Konfirmasi Sudah Dibayar belum dilakukan.',
      createdAt: new Date().toISOString(),
    };

    setTransactions(prev => [failedTxn, ...prev]);
    cloudDatabase.recordTransaction(failedTxn);

    notify(
      'Transaksi Gagal',
      reason || 'Pembayaran gagal karena konfirmasi Sudah Dibayar tidak ditekan.',
      'error'
    );
    return { success: false, transaction: failedTxn };
  };

  // Cast Vote
  const castVote = ({ nomineeId, type, ballotCount, category, title }) => {
    if (!currentUser) {
      openAuthModal('login');
      return { success: false, error: 'Harap masuk terlebih dahulu untuk memberikan suara' };
    }

    const count = parseInt(ballotCount, 10);
    if (isNaN(count) || count <= 0) {
      notify('Gagal Memberikan Suara', 'Jumlah ballot tidak valid.', 'error');
      return { success: false, error: 'Jumlah ballot tidak valid' };
    }

    if ((currentUser.ballotBalance || 0) < count) {
      notify('Saldo Ballot Tidak Cukup', `Anda memerlukan ${count} ballot, saldo saat ini: ${currentUser.ballotBalance || 0}. Silakan beli ballot.`, 'error');
      return { success: false, error: 'Saldo ballot tidak mencukupi' };
    }

    // Deduct user ballot
    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        return { ...u, ballotBalance: Math.max(0, (u.ballotBalance || 0) - count) };
      }
      return u;
    });
    setUsers(updatedUsers);
    cloudDatabase.saveUsers(updatedUsers);

    // Update nominee vote count
    if (type === 'book') {
      setBooks(prev => prev.map(b => {
        if (b.id === nomineeId) {
          return { ...b, votesCount: (b.votesCount || 0) + count };
        }
        return b;
      }));
    } else {
      setMusic(prev => prev.map(m => {
        if (m.id === nomineeId) {
          return { ...m, votesCount: (m.votesCount || 0) + count };
        }
        return m;
      }));
    }

    // Add to votes log
    const newVoteEntry = {
      id: `vote-log-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      nomineeId,
      nomineeTitle: title,
      type,
      category,
      ballots: count,
      timestamp: new Date().toISOString(),
    };
    setVotesLog(prev => [newVoteEntry, ...prev]);
    cloudDatabase.recordVote(newVoteEntry);

    notify('Suara Berhasil Dicatat', `${count} ballot resmi dialokasikan untuk "${title}".`, 'success');
    return { success: true, entry: newVoteEntry };
  };

  // Submit / Update Star Rating (1-5) into Database
  const submitRating = ({ nomineeId, type, score, title }) => {
    if (!currentUser) {
      openAuthModal('login');
      return { success: false, error: 'Harap masuk terlebih dahulu untuk memberi penilaian' };
    }

    const cleanScore = Math.max(1, Math.min(5, parseInt(score, 10) || 5));
    const itemType = type === 'music' ? 'music' : 'book';
    const nowIso = new Date().toISOString();

    const existingIdx = ratings.findIndex(
      (r) => r.userId === currentUser.id && r.nomineeId === nomineeId && r.type === itemType
    );

    let updatedRatings;
    let savedEntry;
    if (existingIdx >= 0) {
      savedEntry = {
        ...ratings[existingIdx],
        score: cleanScore,
        userName: currentUser.name,
        updatedAt: nowIso,
      };
      updatedRatings = ratings.map((r, i) => (i === existingIdx ? savedEntry : r));
    } else {
      savedEntry = {
        id: `rat-${Date.now()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        nomineeId,
        type: itemType,
        score: cleanScore,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      updatedRatings = [savedEntry, ...ratings];
    }

    setRatings(updatedRatings);

    // Compute exact average rating from ratings table entries for this item
    const itemRatings = updatedRatings.filter(
      (r) => r.nomineeId === nomineeId && r.type === itemType
    );
    const totalScore = itemRatings.reduce((sum, r) => sum + Number(r.score || 0), 0);
    const newCount = itemRatings.length;
    const newAverage = newCount > 0 ? Number((totalScore / newCount).toFixed(1)) : cleanScore;

    if (itemType === 'book') {
      setBooks((prev) =>
        prev.map((b) => (b.id === nomineeId ? { ...b, rating: newAverage, ratingCount: newCount } : b))
      );
    } else {
      setMusic((prev) =>
        prev.map((m) => (m.id === nomineeId ? { ...m, rating: newAverage, ratingCount: newCount } : m))
      );
    }

    cloudDatabase.submitRating(savedEntry);

    notify(
      'Penilaian Tersimpan',
      `Rating ${cleanScore}/5 untuk "${title || 'karya terpilih'}" telah disimpan ke database.`,
      'success'
    );
    return { success: true, entry: savedEntry, averageRating: newAverage, ratingCount: newCount };
  };

  // Admin CRUD: Books
  const addBook = (newBook) => {
    const bookWithId = {
      ...newBook,
      id: `book-${Date.now()}`,
      votesCount: parseInt(newBook.votesCount || 0, 10),
      rating: parseFloat(newBook.rating || 4.8),
      year: parseInt(newBook.year || 2026, 10),
    };
    setBooks(prev => [bookWithId, ...prev]);
    cloudDatabase.apiAddBook(bookWithId);
    notify('Buku Ditambahkan', `Nominasi "${bookWithId.title}" berhasil didaftarkan ke Database.`, 'success');
    return bookWithId;
  };

  const updateBook = (id, updatedFields) => {
    setBooks(prev => prev.map(b => {
      if (b.id === id) {
        return {
          ...b,
          ...updatedFields,
          votesCount: parseInt(updatedFields.votesCount ?? b.votesCount, 10),
          year: parseInt(updatedFields.year ?? b.year, 10),
        };
      }
      return b;
    }));
    cloudDatabase.apiUpdateBook(id, updatedFields);
    notify('Buku Diperbarui', `Perubahan nominasi berhasil disimpan ke Database.`, 'success');
  };

  const deleteBook = (id) => {
    const target = books.find(b => b.id === id);
    setBooks(prev => prev.filter(b => b.id !== id));
    cloudDatabase.apiDeleteBook(id);
    notify('Buku Dihapus', `Nominasi "${target?.title || id}" telah dihapus dari Database.`, 'info');
  };

  // Admin CRUD: Music
  const addMusic = (newMusic) => {
    const musicWithId = {
      ...newMusic,
      id: `music-${Date.now()}`,
      votesCount: parseInt(newMusic.votesCount || 0, 10),
      releaseYear: parseInt(newMusic.releaseYear || 2026, 10),
    };
    setMusic(prev => [musicWithId, ...prev]);
    cloudDatabase.apiAddMusic(musicWithId);
    notify('Musik Ditambahkan', `Lagu/album "${musicWithId.title}" berhasil didaftarkan ke Database.`, 'success');
    return musicWithId;
  };

  const updateMusic = (id, updatedFields) => {
    setMusic(prev => prev.map(m => {
      if (m.id === id) {
        return {
          ...m,
          ...updatedFields,
          votesCount: parseInt(updatedFields.votesCount ?? m.votesCount, 10),
          releaseYear: parseInt(updatedFields.releaseYear ?? m.releaseYear, 10),
        };
      }
      return m;
    }));
    cloudDatabase.apiUpdateMusic(id, updatedFields);
    notify('Musik Diperbarui', `Perubahan nominasi musik berhasil disimpan ke Database.`, 'success');
  };

  const deleteMusic = (id) => {
    const target = music.find(m => m.id === id);
    setMusic(prev => prev.filter(m => m.id !== id));
    cloudDatabase.apiDeleteMusic(id);
    notify('Musik Dihapus', `Nominasi "${target?.title || id}" telah dihapus dari Database.`, 'info');
  };

  // Admin CRUD: Events
  const addEvent = (newEvent) => {
    const eventWithId = {
      ...newEvent,
      id: `evt-${Date.now()}`,
    };
    setEvents(prev => [eventWithId, ...prev]);
    cloudDatabase.apiAddEvent(eventWithId);
    notify('Event Dibuat', `Event "${eventWithId.title}" berhasil diterbitkan ke Database.`, 'success');
    return eventWithId;
  };

  const updateEvent = (id, updatedFields) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updatedFields } : e));
    cloudDatabase.apiUpdateEvent(id, updatedFields);
    notify('Event Diperbarui', 'Data event berhasil diperbarui di Database.', 'success');
  };

  const deleteEvent = (id) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    cloudDatabase.apiDeleteEvent(id);
    notify('Event Dihapus', 'Event telah dihapus dari Database.', 'info');
  };

  // Admin CRUD: Packages
  const addPackage = (newPkg) => {
    const pkgWithId = {
      ...newPkg,
      id: `pkg-${Date.now()}`,
      ballots: parseInt(newPkg.ballots || 0, 10),
      bonusBallots: parseInt(newPkg.bonusBallots || 0, 10),
      price: parseInt(newPkg.price || 0, 10),
    };
    setPackages(prev => [...prev, pkgWithId]);
    cloudDatabase.apiAddPackage(pkgWithId);
    notify('Paket Dibuat', `Paket "${pkgWithId.name}" berhasil ditambahkan ke Database.`, 'success');
    return pkgWithId;
  };

  const updatePackage = (id, updatedFields) => {
    setPackages(prev => prev.map(p => {
      if (p.id === id) {
        return {
          ...p,
          ...updatedFields,
          ballots: parseInt(updatedFields.ballots ?? p.ballots, 10),
          bonusBallots: parseInt(updatedFields.bonusBallots ?? p.bonusBallots, 10),
          price: parseInt(updatedFields.price ?? p.price, 10),
        };
      }
      return p;
    }));
    cloudDatabase.apiUpdatePackage(id, updatedFields);
    notify('Paket Diperbarui', 'Pengaturan paket ballot diperbarui di Database.', 'success');
  };

  const deletePackage = (id) => {
    setPackages(prev => prev.filter(p => p.id !== id));
    cloudDatabase.apiDeletePackage(id);
    notify('Paket Dihapus', 'Paket ballot telah dihapus dari Database.', 'info');
  };

  // Admin CRUD: Users
  const adminAddUser = (userData) => {
    const isAdmin = (userData.role === 'admin') || (userData.email && userData.email.endsWith('@admin.com'));
    const roleId = isAdmin ? 1 : 2;
    const roleName = isAdmin ? 'admin' : 'user';

    const newUser = {
      id: `usr-${Date.now()}`,
      role_id: roleId,
      role: roleName,
      name: userData.name,
      email: userData.email,
      password: userData.password || 'password123',
      avatar: userData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      ballotBalance: parseInt(userData.ballotBalance || 50, 10),
      membership: userData.membership || (isAdmin ? 'Executive Committee' : 'Honored Voter'),
      joinedDate: new Date().toISOString().split('T')[0],
      status: userData.status || 'Active',
    };
    const updated = [newUser, ...users];
    setUsers(updated);
    cloudDatabase.saveUsers(updated);
    cloudDatabase.adminCreateUser(newUser);
    notify('Pengguna Ditambahkan', `Akun ${newUser.name} telah disimpan ke database (Tabel Users & Roles).`, 'success');
    return newUser;
  };

  const adminUpdateUser = (id, updatedFields) => {
    const updated = users.map(u => {
      if (u.id === id) {
        const email = updatedFields.email || u.email;
        const role = updatedFields.role || (email.endsWith('@admin.com') ? 'admin' : 'user');
        const role_id = role === 'admin' ? 1 : 2;
        return {
          ...u,
          ...updatedFields,
          role,
          role_id,
          ballotBalance: parseInt(updatedFields.ballotBalance ?? u.ballotBalance, 10),
        };
      }
      return u;
    });
    setUsers(updated);
    cloudDatabase.saveUsers(updated);
    cloudDatabase.adminUpdateUser(id, updatedFields);
    notify('Pengguna Diperbarui', 'Data pengguna telah diperbarui di database.', 'success');
  };

  const adminDeleteUser = (id) => {
    const target = users.find(u => u.id === id);
    const updated = users.filter(u => u.id !== id);
    setUsers(updated);
    cloudDatabase.saveUsers(updated);
    cloudDatabase.adminDeleteUser(id);
    notify('Pengguna Dihapus', `Akun ${target?.name || id} telah dihapus dari database.`, 'info');
  };

  // Admin actions: Transactions
  const updateTransactionStatus = (id, newStatus) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
    cloudDatabase.apiUpdateTransactionStatus(id, newStatus);
    notify('Status Transaksi Diperbarui', `Transaksi ${id} kini: ${newStatus}`, 'info');
  };

  // Reset system to defaults
  const resetToDefaults = () => {
    setEvents(INITIAL_EVENTS);
    setBooks(INITIAL_BOOKS);
    setMusic(INITIAL_MUSIC);
    setPackages(INITIAL_PACKAGES);
    setUsers(INITIAL_USERS);
    cloudDatabase.saveUsers(INITIAL_USERS);
    setCurrentUserId('usr-admin');
    setTransactions(INITIAL_TRANSACTIONS);
    setVotesLog(INITIAL_VOTES_LOG);
    setRatings(INITIAL_RATINGS);
    notify('Data Direset', 'Semua data telah dikembalikan ke dataset awal Eloria.', 'info');
  };

  return (
    <StorageContext.Provider
      value={{
        // Theme
        theme,
        toggleTheme,
        // Auth
        isLoggedIn,
        currentUser,
        currentUserId,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        registerUser,
        loginUser,
        logoutUser,
        // Core Data
        events,
        books,
        music,
        packages,
        users,
        transactions,
        votesLog,
        ratings,
        viewMode,
        notification,
        notify,
        switchUser,
        switchViewMode,
        purchaseBallot,
        recordFailedTransaction,
        castVote,
        submitRating,
        // Admin CRUD
        addBook,
        updateBook,
        deleteBook,
        addMusic,
        updateMusic,
        deleteMusic,
        addEvent,
        updateEvent,
        deleteEvent,
        addPackage,
        updatePackage,
        deletePackage,
        updateTransactionStatus,
        adminAddUser,
        adminUpdateUser,
        adminDeleteUser,
        resetToDefaults,
      }}
    >
      {children}
    </StorageContext.Provider>
  );
}

export function useStorage() {
  const context = useContext(StorageContext);
  if (!context) {
    throw new Error('useStorage must be used within a StorageProvider');
  }
  return context;
}
