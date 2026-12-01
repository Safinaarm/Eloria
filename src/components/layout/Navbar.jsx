import React, { useState, useRef, useEffect } from 'react';
import {
  BookOpen,
  Music,
  ShoppingBag,
  Wallet,
  BarChart3,
  ChevronDown,
  Sun,
  Moon,
  LogIn,
  UserPlus,
  LogOut,
  ShieldCheck,
  User
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function Navbar({ currentView, setCurrentView }) {
  const {
    currentUser,
    isLoggedIn,
    openAuthModal,
    logoutUser,
    switchViewMode,
    theme,
    toggleTheme,
  } = useStorage();

  const [awardsDropdownOpen, setAwardsDropdownOpen] = useState(false);
  const [walletDropdownOpen, setWalletDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const awardsRef = useRef(null);
  const walletRef = useRef(null);
  const userRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (awardsRef.current && !awardsRef.current.contains(event.target)) {
        setAwardsDropdownOpen(false);
      }
      if (walletRef.current && !walletRef.current.contains(event.target)) {
        setWalletDropdownOpen(false);
      }
      if (userRef.current && !userRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (viewId) => {
    setCurrentView(viewId);
    setAwardsDropdownOpen(false);
    setWalletDropdownOpen(false);
  };

  const isAwardsActive = currentView === 'books' || currentView === 'music';
  const isWalletActive = currentView === 'shop' || currentView === 'wallet';

  const logoSrc = theme === 'dark' ? '/eloria-logo-dark.png' : '/eloria-logo.png';

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl border-b transition-colors duration-300 dark:bg-[#141E33]/95 bg-white/95 dark:border-white/15 border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo & Title with Official Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-3 group text-left focus:outline-none"
            >
              <div className="relative w-12 h-12 rounded-2xl flex items-center justify-center p-1 transition-transform duration-300 group-hover:scale-110">
                {/* Background ambient glow behind logo */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-gold-400/20 via-amber-500/20 to-yellow-500/10 blur-md opacity-75 group-hover:opacity-100 transition-opacity" />
                
                <img
                  src={logoSrc}
                  alt="Eloria Sovereign Logo"
                  className="w-full h-full object-contain relative z-10 drop-shadow-[0_2px_8px_rgba(201,169,89,0.35)]"
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif text-2xl font-black tracking-wider gold-gradient-text uppercase">
                    Eloria
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-gold-500/15 text-gold-500 dark:text-gold-400 border border-gold-500/30">
                    VOTERA
                  </span>
                </div>
                <p className="text-[11px] font-sans tracking-tight hidden sm:block dark:text-slate-400 text-slate-500">
                  Every Choice Has a Voice
                </p>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Links (Hidden on Mobile) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            
            {/* 1. Home */}
            <button
              onClick={() => handleNavClick('home')}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                currentView === 'home'
                  ? 'bg-gold-500/15 text-gold-500 dark:text-gold-300 border border-gold-500/35 shadow-sm'
                  : 'dark:text-slate-300 text-slate-700 hover:bg-gold-500/10 hover:text-gold-500 dark:hover:text-gold-300'
              }`}
            >
              Beranda
            </button>

            {/* 2. Awards (Dropdown with Book Awards & Music Awards) */}
            <div className="relative" ref={awardsRef}>
              <button
                onClick={() => setAwardsDropdownOpen(!awardsDropdownOpen)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                  isAwardsActive
                    ? 'bg-gold-500/15 text-gold-500 dark:text-gold-300 border border-gold-500/35 shadow-sm'
                    : 'dark:text-slate-300 text-slate-700 hover:bg-gold-500/10 hover:text-gold-500 dark:hover:text-gold-300'
                }`}
              >
                <span>Awards</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${awardsDropdownOpen ? 'rotate-180 text-gold-400' : ''}`} />
              </button>

              {awardsDropdownOpen && (
                <div className="absolute left-0 mt-2 w-56 rounded-2xl p-2 shadow-2xl border backdrop-blur-2xl z-50 animate-in fade-in zoom-in-95 duration-150 dark:bg-slate-900/95 bg-white/95 dark:border-white/15 border-slate-200">
                  <button
                    onClick={() => handleNavClick('books')}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all ${
                      currentView === 'books'
                        ? 'bg-gold-500/20 text-gold-400 font-bold'
                        : 'dark:hover:bg-white/5 hover:bg-slate-100 dark:text-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 dark:text-amber-400">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">Book Awards</div>
                      <div className="text-[11px] text-slate-400">Nominasi karya sastra</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleNavClick('music')}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all mt-1 ${
                      currentView === 'music'
                        ? 'bg-gold-500/20 text-gold-400 font-bold'
                        : 'dark:hover:bg-white/5 hover:bg-slate-100 dark:text-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-500 dark:text-purple-400">
                      <Music className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">Music Awards</div>
                      <div className="text-[11px] text-slate-400">Nominasi karya musik</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* 3. Hasil & Voting */}
            <button
              onClick={() => handleNavClick('leaderboard')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                currentView === 'leaderboard'
                  ? 'bg-gold-500/15 text-gold-500 dark:text-gold-300 border border-gold-500/35 shadow-sm'
                  : 'dark:text-slate-300 text-slate-700 hover:bg-gold-500/10 hover:text-gold-500 dark:hover:text-gold-300'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-gold-500 dark:text-gold-400" />
              <span>Hasil & Voting</span>
            </button>

            {/* 4. Ballot & Wallet (Combined Title) */}
            <div className="relative" ref={walletRef}>
              <button
                onClick={() => setWalletDropdownOpen(!walletDropdownOpen)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                  isWalletActive
                    ? 'bg-gold-500/15 text-gold-500 dark:text-gold-300 border border-gold-500/35 shadow-sm'
                    : 'dark:text-slate-300 text-slate-700 hover:bg-gold-500/10 hover:text-gold-500 dark:hover:text-gold-300'
                }`}
              >
                <span>Ballot & Wallet</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${walletDropdownOpen ? 'rotate-180 text-gold-400' : ''}`} />
              </button>

              {walletDropdownOpen && (
                <div className="absolute left-0 mt-2 w-56 rounded-2xl p-2 shadow-2xl border backdrop-blur-2xl z-50 animate-in fade-in zoom-in-95 duration-150 dark:bg-slate-900/95 bg-white/95 dark:border-white/15 border-slate-200">
                  <button
                    onClick={() => handleNavClick('shop')}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all ${
                      currentView === 'shop'
                        ? 'bg-gold-500/20 text-gold-400 font-bold'
                        : 'dark:hover:bg-white/5 hover:bg-slate-100 dark:text-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 dark:text-emerald-400">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">Beli Ballot</div>
                      <div className="text-[11px] text-slate-400">Isi ulang kuota vote</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleNavClick('wallet')}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all mt-1 ${
                      currentView === 'wallet'
                        ? 'bg-gold-500/20 text-gold-400 font-bold'
                        : 'dark:hover:bg-white/5 hover:bg-slate-100 dark:text-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-500 dark:text-blue-400">
                      <Wallet className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">My Wallet</div>
                      <div className="text-[11px] text-slate-400">Saldo & riwayat transaksi</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

          </nav>

          {/* Right Action Bar (Theme Switcher + Auth) */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Theme Toggle (Dark & Light) */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border transition-all duration-200 dark:bg-white/5 bg-slate-100 dark:border-white/10 border-slate-200 dark:text-gold-400 text-amber-600 hover:scale-105"
              title={theme === 'dark' ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Desktop Auth Actions */}
            {!isLoggedIn ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openAuthModal('login')}
                  className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all border dark:bg-white/5 bg-slate-100 dark:border-white/15 border-slate-300 dark:text-slate-200 text-slate-700 hover:border-gold-500 hover:text-gold-500"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Masuk</span>
                </button>

                <button
                  onClick={() => openAuthModal('register')}
                  className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 font-bold shadow-md shadow-gold-500/20 hover:scale-105"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Daftar</span>
                </button>
              </div>
            ) : (
              <div className="relative" ref={userRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2.5 p-1.5 pr-2.5 sm:pr-3 rounded-2xl border transition-all dark:bg-slate-900 bg-slate-50 dark:border-white/10 border-slate-200 hover:border-gold-500/50"
                >
                  <img
                    src={currentUser?.avatar}
                    alt={currentUser?.name}
                    className="w-8 h-8 rounded-xl object-cover border border-gold-500/50"
                  />
                  <div className="text-left hidden sm:block">
                    <div className="text-xs font-bold leading-tight dark:text-slate-100 text-slate-800">
                      {currentUser?.name?.split(' ')[0]}
                    </div>
                    <div className="text-[10px] uppercase font-semibold text-gold-500 dark:text-gold-400">
                      {currentUser?.role === 'admin' ? 'Admin' : 'Voter'}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl p-3 shadow-2xl border backdrop-blur-2xl z-50 animate-in fade-in zoom-in-95 duration-150 dark:bg-slate-900/95 bg-white/95 dark:border-white/15 border-slate-200">
                    <div className="pb-3 border-b dark:border-white/10 border-slate-200">
                      <p className="text-xs font-bold dark:text-slate-100 text-slate-900">{currentUser?.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{currentUser?.email}</p>
                      
                      {/* Saldo Ballot shown inside profile menu */}
                      <div className="mt-2.5 flex items-center justify-between p-2 rounded-xl bg-gold-500/10 border border-gold-500/20">
                        <span className="text-[11px] font-medium text-gold-600 dark:text-gold-300">Saldo Ballot:</span>
                        <span className="text-sm font-bold text-gold-500 dark:text-gold-400">{currentUser?.ballotBalance || 0} Ballots</span>
                      </div>
                    </div>

                    <div className="py-2 space-y-1">
                      {currentUser?.role === 'admin' && (
                        <button
                          onClick={() => {
                            switchViewMode('admin');
                            setUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-amber-500 dark:text-amber-400 hover:bg-amber-500/15 transition-all text-left"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>Masuk Dashboard Admin</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          handleNavClick('wallet');
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium dark:text-slate-200 text-slate-700 dark:hover:bg-white/5 hover:bg-slate-100 transition-all text-left"
                      >
                        <Wallet className="w-4 h-4 text-slate-400" />
                        <span>Dompet & Riwayat Suara</span>
                      </button>

                      <button
                        onClick={() => {
                          handleNavClick('shop');
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium dark:text-slate-200 text-slate-700 dark:hover:bg-white/5 hover:bg-slate-100 transition-all text-left"
                      >
                        <ShoppingBag className="w-4 h-4 text-slate-400" />
                        <span>Beli Kuota Ballot</span>
                      </button>
                    </div>

                    <div className="pt-2 border-t dark:border-white/10 border-slate-200">
                      <button
                        onClick={() => {
                          logoutUser();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition-all text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Keluar Akun</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>
      </div>
    </header>
  );
}
