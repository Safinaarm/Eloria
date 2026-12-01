import React, { useState, useRef, useEffect } from 'react';
import {
  Home,
  Trophy,
  BarChart3,
  Wallet,
  User,
  BookOpen,
  Music,
  ShoppingBag,
  LogIn,
  X,
  ChevronUp,
  Sparkles,
  ShieldCheck,
  Coins
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function BottomNav({ currentView, setCurrentView }) {
  const {
    currentUser,
    isLoggedIn,
    openAuthModal,
    switchViewMode,
    theme
  } = useStorage();

  const [activeSheet, setActiveSheet] = useState(null); // 'awards' | 'ballot' | 'profile' | null
  const sheetRef = useRef(null);

  // Close sheet when tapping outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (sheetRef.current && !sheetRef.current.contains(event.target)) {
        setActiveSheet(null);
      }
    }
    if (activeSheet) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [activeSheet]);

  const handleNav = (viewId) => {
    setCurrentView(viewId);
    setActiveSheet(null);
  };

  const isAwardsActive = currentView === 'books' || currentView === 'music';
  const isBallotActive = currentView === 'shop' || currentView === 'wallet';

  return (
    <>
      {/* OVERLAY SHEET FOR POPUP MENUS (AWARDS, BALLOT, PROFILE) */}
      {activeSheet && (
        <div
          ref={sheetRef}
          className="lg:hidden fixed bottom-20 inset-x-3 z-50 rounded-3xl p-4 shadow-2xl border backdrop-blur-2xl animate-in slide-in-from-bottom-5 duration-200 dark:bg-slate-900/95 bg-white/95 dark:border-white/15 border-slate-200"
        >
          {/* AWARDS SHEET */}
          {activeSheet === 'awards' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-2 mb-2 border-b dark:border-white/10 border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-gold-500">
                  Pilih Kategori Penghargaan
                </span>
                <button
                  onClick={() => setActiveSheet(null)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => handleNav('books')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    currentView === 'books'
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-500 dark:text-amber-300 font-bold'
                      : 'dark:bg-slate-800/80 bg-slate-50 dark:border-white/5 border-slate-200 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-500 mb-2">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold leading-tight">Book Awards</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Karya Sastra</div>
                </button>

                <button
                  onClick={() => handleNav('music')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    currentView === 'music'
                      ? 'bg-purple-500/20 border-purple-500/50 text-purple-500 dark:text-purple-300 font-bold'
                      : 'dark:bg-slate-800/80 bg-slate-50 dark:border-white/5 border-slate-200 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-500 mb-2">
                    <Music className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold leading-tight">Music Awards</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Karya Musik</div>
                </button>
              </div>
            </div>
          )}

          {/* BALLOT & WALLET SHEET */}
          {activeSheet === 'ballot' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-2 mb-2 border-b dark:border-white/10 border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-gold-500">
                  Ballot & Digital Wallet
                </span>
                <button
                  onClick={() => setActiveSheet(null)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => handleNav('shop')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    currentView === 'shop'
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-500 dark:text-emerald-300 font-bold'
                      : 'dark:bg-slate-800/80 bg-slate-50 dark:border-white/5 border-slate-200 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-500 mb-2">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold leading-tight">Beli Ballot</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Isi Hak Suara</div>
                </button>

                <button
                  onClick={() => handleNav('wallet')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    currentView === 'wallet'
                      ? 'bg-blue-500/20 border-blue-500/50 text-blue-500 dark:text-blue-300 font-bold'
                      : 'dark:bg-slate-800/80 bg-slate-50 dark:border-white/5 border-slate-200 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-500 mb-2">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold leading-tight">My Wallet</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Saldo & Riwayat</div>
                </button>
              </div>
            </div>
          )}

          {/* PROFILE / AUTH SHEET */}
          {activeSheet === 'profile' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b dark:border-white/10 border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-gold-500">
                  {isLoggedIn ? 'Akun Pemilih' : 'Akses Akun'}
                </span>
                <button
                  onClick={() => setActiveSheet(null)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isLoggedIn ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-2xl dark:bg-slate-800/80 bg-slate-50 border dark:border-white/5 border-slate-200">
                    <img
                      src={currentUser?.avatar}
                      alt={currentUser?.name}
                      className="w-12 h-12 rounded-xl object-cover border border-gold-500"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate dark:text-white text-slate-900">{currentUser?.name}</p>
                      <p className="text-xs text-slate-400 truncate">{currentUser?.email}</p>
                      <span className="inline-block text-[10px] font-bold text-gold-500 uppercase mt-0.5">
                        {currentUser?.role === 'admin' ? 'Administrator Resmi' : currentUser?.membership}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-gold-500/10 border border-gold-500/20 text-xs">
                    <span className="text-slate-400 font-medium">Saldo Ballot Anda:</span>
                    <span className="font-bold text-gold-500 font-serif text-sm">{currentUser?.ballotBalance || 0} Ballots</span>
                  </div>

                  {currentUser?.role === 'admin' && (
                    <button
                      onClick={() => {
                        switchViewMode('admin');
                        setActiveSheet(null);
                      }}
                      className="w-full py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-500 font-bold text-xs flex items-center justify-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Masuk Portal Admin</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3 py-2 text-center">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Masuk atau buat akun baru untuk mengakses voting dan mengklaim 35 ballot gratis.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        setActiveSheet(null);
                        openAuthModal('login');
                      }}
                      className="py-2.5 rounded-xl border text-xs font-bold dark:border-white/10 border-slate-300 dark:text-slate-200 text-slate-700"
                    >
                      Masuk
                    </button>
                    <button
                      onClick={() => {
                        setActiveSheet(null);
                        openAuthModal('register');
                      }}
                      className="py-2.5 rounded-xl bg-gradient-to-r from-gold-500 to-amber-600 text-slate-950 font-bold text-xs shadow-md"
                    >
                      Daftar Akun
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* FIXED BOTTOM APP DOCK BAR */}
      <nav
        aria-label="Mobile Navigation Dock"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 backdrop-blur-2xl border-t transition-colors duration-300 dark:bg-slate-950/95 bg-white/95 dark:border-white/10 border-slate-200 shadow-2xl safe-area-pb"
      >
        <div className="max-w-md mx-auto px-2 py-1.5 flex items-center justify-around">
          
          {/* 1. Beranda */}
          <button
            onClick={() => handleNav('home')}
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-200 relative ${
              currentView === 'home'
                ? 'text-gold-500 scale-105'
                : 'text-slate-400 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <Home className={`w-5 h-5 ${currentView === 'home' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              {currentView === 'home' && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-gold-500 shadow-sm shadow-gold-500" />
              )}
            </div>
            <span className="text-[10px] font-bold tracking-tight mt-1">Beranda</span>
          </button>

          {/* 2. Awards (Book / Music Sheet) */}
          <button
            onClick={() => setActiveSheet(activeSheet === 'awards' ? null : 'awards')}
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-200 relative ${
              isAwardsActive
                ? 'text-gold-500 scale-105'
                : 'text-slate-400 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <Trophy className={`w-5 h-5 ${isAwardsActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              {isAwardsActive && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-gold-500 shadow-sm shadow-gold-500" />
              )}
            </div>
            <span className="text-[10px] font-bold tracking-tight mt-1 flex items-center gap-0.5">
              <span>Awards</span>
              <ChevronUp className={`w-2.5 h-2.5 transition-transform ${activeSheet === 'awards' ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {/* 3. Hasil & Leaderboard (Center Elevated Button) */}
          <button
            onClick={() => handleNav('leaderboard')}
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-200 relative ${
              currentView === 'leaderboard'
                ? 'text-gold-500 scale-105'
                : 'text-slate-400 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <BarChart3 className={`w-5 h-5 ${currentView === 'leaderboard' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              {currentView === 'leaderboard' && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-gold-500 shadow-sm shadow-gold-500" />
              )}
            </div>
            <span className="text-[10px] font-bold tracking-tight mt-1">Hasil</span>
          </button>

          {/* 4. Ballot & Wallet Sheet */}
          <button
            onClick={() => setActiveSheet(activeSheet === 'ballot' ? null : 'ballot')}
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-200 relative ${
              isBallotActive
                ? 'text-gold-500 scale-105'
                : 'text-slate-400 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <Coins className={`w-5 h-5 ${isBallotActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              {isBallotActive && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-gold-500 shadow-sm shadow-gold-500" />
              )}
            </div>
            <span className="text-[10px] font-bold tracking-tight mt-1 flex items-center gap-0.5">
              <span>Ballot</span>
              <ChevronUp className={`w-2.5 h-2.5 transition-transform ${activeSheet === 'ballot' ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {/* 5. Akun / Profile */}
          <button
            onClick={() => {
              if (isLoggedIn) {
                setActiveSheet(activeSheet === 'profile' ? null : 'profile');
              } else {
                openAuthModal('login');
              }
            }}
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-200 relative ${
              activeSheet === 'profile'
                ? 'text-gold-500 scale-105'
                : 'text-slate-400 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {isLoggedIn && currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-5 h-5 rounded-full object-cover border border-gold-500"
              />
            ) : (
              <User className="w-5 h-5 stroke-[1.8]" />
            )}
            <span className="text-[10px] font-bold tracking-tight mt-1">
              {isLoggedIn ? 'Profil' : 'Masuk'}
            </span>
          </button>

        </div>
      </nav>
    </>
  );
}
