import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Music,
  Clock,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  Vote,
  Wallet,
  CheckCircle2,
  BarChart3,
  Layers,
  Sparkles,
  Award,
  Flame,
  Star
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';
import EloriaHeader from '../../components/layout/EloriaHeader';

export default function HomeView({ onNavigate, onVoteSelect }) {
  const { events = [], books = [], music = [], isLoggedIn, openAuthModal } = useStorage();
  const currentEvent = events[0] || {};

  // Countdown timer
  const targetTime = useMemo(() => {
    if (!currentEvent.votingEndDate) return null;
    const t = new Date(currentEvent.votingEndDate).getTime();
    return Number.isNaN(t) ? null : t;
  }, [currentEvent.votingEndDate]);

  const [timeLeft, setTimeLeft] = useState(() => (targetTime ? getTimeLeft(targetTime) : null));

  function getTimeLeft(target) {
    const distance = target - Date.now();
    if (distance <= 0) return null;
    return {
      days: Math.floor(distance / 86400000),
      hours: Math.floor((distance % 86400000) / 3600000),
      minutes: Math.floor((distance % 3600000) / 60000),
      seconds: Math.floor((distance % 60000) / 1000)
    };
  }

  useEffect(() => {
    if (!targetTime) {
      setTimeLeft(null);
      return;
    }
    setTimeLeft(getTimeLeft(targetTime));
    const interval = setInterval(() => {
      const left = getTimeLeft(targetTime);
      setTimeLeft(left);
      if (!left) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [targetTime]);

  // Scroll-reveal IntersectionObserver: Menampilkan konten satu per satu saat di-scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    const elements = document.querySelectorAll('.scroll-reveal');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [books, music, events]);

  const featuredBooks = books.filter((b) => b.isFeatured).slice(0, 5);
  const featuredMusic = music.filter((m) => m.isFeatured).slice(0, 5);

  const combinedNominees = useMemo(
    () =>
      [
        ...books.map((b) => ({ ...b, type: 'book' })),
        ...music.map((m) => ({ ...m, type: 'music' }))
      ]
        .sort((a, b) => (b.votesCount || 0) - (a.votesCount || 0))
        .slice(0, 4),
    [books, music]
  );

  const totalVotesCast = [...books, ...music].reduce((sum, i) => sum + (i.votesCount || 0), 0);
  const totalNominees = books.length + music.length;
  const totalCategories = new Set(
    [...books, ...music].map((i) => i.category).filter(Boolean)
  ).size;

  const votingClosed = targetTime && !timeLeft;

  // Handle protected vote action
  const handleVote = (item, type) => {
    if (!isLoggedIn) {
      openAuthModal('login', () => onVoteSelect(item, type));
    } else {
      onVoteSelect(item, type);
    }
  };

  return (
    <div className="min-h-full transition-colors duration-300 dark:bg-[#141E33] bg-slate-50 dark:text-slate-100 text-slate-800">
      
      {/* 1. HERO SECTION WITH POP-OUT CARD & WEB TITLE */}
      <div className="scroll-reveal is-revealed">
        <EloriaHeader
          currentEvent={currentEvent}
          timeLeft={timeLeft}
          votingClosed={votingClosed}
          onNavigate={onNavigate}
          onStartVoting={() => {
            const first = combinedNominees[0];
            if (first) handleVote(first, first.type);
          }}
          onVoteItem={handleVote}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        
        {/* 2. STATS BANNER (MUNCUL SATU PER SATU DENGAN STAGGER) */}
        <section className="scroll-reveal">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Suara Masuk', val: totalVotesCast.toLocaleString('id-ID'), icon: Vote, color: 'text-amber-500' },
              { label: 'Nominasi Resmi', val: totalNominees, icon: Layers, color: 'text-gold-500' },
              { label: 'Kategori Kehormatan', val: totalCategories, icon: Award, color: 'text-purple-500' },
              { label: 'Sistem Voting', val: 'Terverifikasi', icon: CheckCircle2, color: 'text-emerald-500' },
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div
                  key={i}
                  className={`scroll-reveal stagger-${i + 1} p-4 sm:p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.02] dark:bg-[#1B2845]/90 bg-white dark:border-white/15 border-slate-200/80 shadow-md backdrop-blur-sm`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className={`w-4 h-4 ${stat.color}`} />
                    <span className="text-xs font-semibold text-slate-400">{stat.label}</span>
                  </div>
                  <div className="text-xl sm:text-2xl font-black font-serif text-slate-900 dark:text-white">
                    {stat.val}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. TRENDING NOMINEES (MUNCUL DENGAN SCROLL REVEAL SATU PER SATU) */}
        {combinedNominees.length > 0 && (
          <section className="scroll-reveal space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-500 mb-1">
                  <Flame className="w-4 h-4 text-amber-500 animate-pulse" />
                  <span>Peringkat Teratas Sementara</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold font-serif dark:text-white text-slate-900">
                  Nominasi Favorit Publik
                </h2>
              </div>
              <button
                onClick={() => onNavigate('leaderboard')}
                className="text-xs sm:text-sm font-bold text-gold-600 dark:text-gold-400 hover:underline flex items-center gap-1"
              >
                <span>Lihat Semua</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {combinedNominees.map((item, idx) => (
                <article
                  key={`${item.type}-${item.id}`}
                  className={`scroll-reveal stagger-${idx + 1} eloria-shimmer-card group rounded-3xl overflow-hidden border transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl dark:hover:shadow-gold-500/15 hover:shadow-amber-900/10 dark:bg-[#1B2845]/95 bg-white dark:border-white/15 border-slate-200 flex flex-col backdrop-blur-sm`}
                >
                  {/* Image container with CSS zoom & shine */}
                  <div className="aspect-[4/3] bg-slate-950 overflow-hidden relative">
                    <img
                      src={item.coverUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                    
                    {/* Rank Badge */}
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-slate-950/80 backdrop-blur-md border border-gold-500/40 text-xs font-black text-gold-400 shadow-md">
                      #{idx + 1}
                    </div>

                    {/* Category Chip */}
                    <div className="absolute top-3 right-3 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/20 text-[10px] font-bold uppercase tracking-wider text-slate-200">
                      {item.type === 'book' ? 'Buku' : 'Musik'}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex flex-col flex-1">
                    <div className="text-[11px] font-semibold text-gold-600 dark:text-gold-400 mb-1 truncate">
                      {item.category}
                    </div>
                    <h3 className="font-bold dark:text-white text-slate-900 truncate text-base mb-0.5">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mb-4">
                      {item.type === 'book' ? item.author : item.artist}
                    </p>

                    <div className="mt-auto pt-3 border-t dark:border-white/10 border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Suara</div>
                        <div className="text-sm font-black font-serif text-slate-900 dark:text-white">
                          {(item.votesCount || 0).toLocaleString('id-ID')}
                        </div>
                      </div>

                      <button
                        onClick={() => handleVote(item, item.type)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 shadow-md shadow-gold-500/20 transition-all hover:scale-105 active:scale-95"
                      >
                        Vote
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 4. AWARDS CATEGORY SHORTCUT CARDS (COMPACT BOOK & MUSIC) */}
        <section className="scroll-reveal grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Book Awards Compact Card */}
          <div
            onClick={() => onNavigate('books')}
            className="scroll-reveal stagger-1 eloria-shimmer-card group cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-gradient-to-br dark:from-[#1E2D4D] dark:to-[#16213B] bg-gradient-to-br from-amber-50/60 to-white dark:border-amber-400/25 border-amber-300/40 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-500 flex-shrink-0 group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-serif text-lg font-bold dark:text-white text-slate-900 truncate">
                  Book Awards
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Novel, fiksi, puisi &amp; literatur independen
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-500 flex-shrink-0 group-hover:translate-x-1 transition-transform">
              <span className="hidden sm:inline">Jelajahi</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Music Awards Compact Card */}
          <div
            onClick={() => onNavigate('music')}
            className="scroll-reveal stagger-2 eloria-shimmer-card group cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-gradient-to-br dark:from-[#1E2D4D] dark:to-[#16213B] bg-gradient-to-br from-purple-50/60 to-white dark:border-purple-400/25 border-purple-300/40 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-500 flex-shrink-0 group-hover:scale-105 transition-transform">
                <Music className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-serif text-lg font-bold dark:text-white text-slate-900 truncate">
                  Music Awards
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Komposisi lagu, album &amp; musisi global
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-purple-500 flex-shrink-0 group-hover:translate-x-1 transition-transform">
              <span className="hidden sm:inline">Jelajahi</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </section>

        {/* 5. FEATURED BOOKS SHOWCASE (SAMA DENGAN UKURAN GALERI AWARDS) */}
        {featuredBooks.length > 0 && (
          <section className="scroll-reveal space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-amber-500 mb-1 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  <span>Karya Sastra Terpilih</span>
                </div>
                <h2 className="text-2xl font-bold font-serif dark:text-white text-slate-900">
                  Nominasi Buku Unggulan
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('books')}
                className="text-xs sm:text-sm font-bold text-gold-600 dark:text-gold-400 hover:underline flex items-center gap-1"
              >
                <span>Lihat Koleksi Buku</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {featuredBooks.map((book, idx) => (
                <article
                  key={book.id}
                  className={`scroll-reveal stagger-${(idx % 5) + 1} eloria-shimmer-card group flex flex-col justify-between rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-gold-500/50 overflow-hidden p-2.5 sm:p-3 dark:bg-[#1B2845]/90 bg-white dark:border-white/15 border-slate-200`}
                >
                  <div>
                    <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden mb-2.5 bg-slate-900 border dark:border-white/10 border-slate-100 shadow-sm">
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                      {book.rating && (
                        <div className="absolute top-2 right-2 flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-black/75 backdrop-blur-md px-1.5 py-0.5 rounded-md border border-white/10">
                          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                          <span>{book.rating}</span>
                        </div>
                      )}

                      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px]">
                        <span className="font-bold text-gold-300 font-serif bg-black/75 px-1.5 py-0.5 rounded backdrop-blur-sm border border-white/10">
                          {(book.votesCount || 0).toLocaleString('id-ID')} votes
                        </span>
                      </div>
                    </div>

                    <div className="space-y-0.5 mb-2">
                      <span className="text-[10px] font-semibold text-gold-500 block truncate">
                        {book.category}
                      </span>
                      <h3 className="font-serif text-xs sm:text-sm font-bold dark:text-white text-slate-900 group-hover:text-gold-400 transition-colors line-clamp-1" title={book.title}>
                        {book.title}
                      </h3>
                      <p className="text-[11px] text-slate-400 truncate">{book.author}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pt-2 border-t dark:border-white/10 border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleVote(book, 'book')}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 font-bold text-[11px] uppercase tracking-wider transition-all flex items-center justify-center gap-1 shadow-sm active:scale-95"
                    >
                      <Vote className="w-3 h-3" />
                      <span>Vote</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('books')}
                      className="px-2.5 py-1.5 rounded-lg border dark:bg-[#131D35] bg-slate-100 hover:border-gold-500 text-[11px] font-semibold text-slate-500 dark:text-slate-300 hover:text-gold-500 transition-colors dark:border-white/10 border-slate-200"
                    >
                      Detail
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 6. FEATURED MUSIC SHOWCASE (SAMA DENGAN UKURAN GALERI AWARDS) */}
        {featuredMusic.length > 0 && (
          <section className="scroll-reveal space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-purple-500 mb-1 flex items-center gap-1.5">
                  <Music className="w-4 h-4" />
                  <span>Karya Audio &amp; Sonic</span>
                </div>
                <h2 className="text-2xl font-bold font-serif dark:text-white text-slate-900">
                  Nominasi Musik Terpilih
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('music')}
                className="text-xs sm:text-sm font-bold text-gold-600 dark:text-gold-400 hover:underline flex items-center gap-1"
              >
                <span>Lihat Koleksi Musik</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {featuredMusic.map((track, idx) => (
                <article
                  key={track.id}
                  className={`scroll-reveal stagger-${(idx % 5) + 1} eloria-shimmer-card group flex flex-col justify-between rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-purple-500/50 overflow-hidden p-2.5 sm:p-3 dark:bg-[#1B2845]/90 bg-white dark:border-white/15 border-slate-200`}
                >
                  <div>
                    <div className="relative aspect-square w-full rounded-xl overflow-hidden mb-2.5 bg-slate-900 border dark:border-white/10 border-slate-100 shadow-sm">
                      <img
                        src={track.coverUrl}
                        alt={track.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                      <div className="absolute bottom-2 left-2 text-[10px]">
                        <span className="font-bold text-amber-300 font-serif bg-black/75 px-1.5 py-0.5 rounded backdrop-blur-sm border border-white/10">
                          {(track.votesCount || 0).toLocaleString('id-ID')} votes
                        </span>
                      </div>
                    </div>

                    <div className="space-y-0.5 mb-2">
                      <span className="text-[10px] font-semibold text-purple-400 block truncate">
                        {track.category}
                      </span>
                      <h3 className="font-serif text-xs sm:text-sm font-bold dark:text-white text-slate-900 group-hover:text-purple-400 transition-colors truncate" title={track.title}>
                        {track.title}
                      </h3>
                      <p className="text-[11px] text-slate-400 truncate">{track.artist}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pt-2 border-t dark:border-white/10 border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleVote(track, 'music')}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-gradient-to-r from-purple-600 to-amber-500 hover:from-purple-500 hover:to-amber-400 text-white font-bold text-[11px] uppercase tracking-wider transition-all flex items-center justify-center gap-1 shadow-sm active:scale-95"
                    >
                      <Vote className="w-3 h-3" />
                      <span>Vote</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('music')}
                      className="px-2.5 py-1.5 rounded-lg border dark:bg-[#131D35] bg-slate-100 hover:border-purple-500 text-[11px] font-semibold text-slate-500 dark:text-slate-300 hover:text-purple-400 transition-colors dark:border-white/10 border-slate-200"
                    >
                      Detail
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
