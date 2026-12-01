import React, { useState, useMemo } from 'react';
import {
  Clock,
  Sparkles,
  Trophy,
  ArrowRight,
  BookOpen,
  Music,
  ShoppingBag,
  Flame,
  TrendingUp,
  ChevronRight,
  Coins
} from 'lucide-react';
import PopOutCard from '../common/PopOutCard';
import { useStorage } from '../../context/StorageContext';

const pad = (n) => String(n).padStart(2, '0');

export default function EloriaHeader({
  currentEvent,
  timeLeft,
  votingClosed,
  onNavigate,
  onStartVoting,
  onVoteItem,
}) {
  const { isLoggedIn, openAuthModal, books = [], music = [], packages = [] } = useStorage();
  const [newsFilter, setNewsFilter] = useState('all'); // 'all' | 'awards' | 'info'

  const topBook = useMemo(
    () => [...books].sort((a, b) => (b.votesCount || 0) - (a.votesCount || 0))[0],
    [books]
  );
  const topMusic = useMemo(
    () => [...music].sort((a, b) => (b.votesCount || 0) - (a.votesCount || 0))[0],
    [music]
  );
  const popularPackage = useMemo(
    () => packages.find((p) => p.isPopular) || packages[0],
    [packages]
  );

  const totalVotes = useMemo(
    () => [...books, ...music].reduce((sum, i) => sum + (i.votesCount || 0), 0),
    [books, music]
  );
  const totalCategories = useMemo(
    () => new Set([...books, ...music].map((i) => i.category).filter(Boolean)).size,
    [books, music]
  );

  const handleVoteClick = () => {
    if (!isLoggedIn) {
      openAuthModal('login');
    } else {
      onStartVoting?.();
    }
  };

  // Flexible Hot News items list
  const hotNewsItems = useMemo(() => {
    const list = [];

    if (topBook) {
      list.push({
        id: 'news-book',
        group: 'awards',
        tag: 'Hot Buku',
        tagClass: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
        title: `${topBook.title} Memimpin Klasemen Buku`,
        subtitle: `${topBook.author} • ${(topBook.votesCount || 0).toLocaleString('id-ID')} suara`,
        thumb: topBook.coverUrl,
        icon: BookOpen,
        actionLabel: 'Vote',
        onClick: () => onVoteItem?.(topBook, 'book'),
      });
    }

    if (topMusic) {
      list.push({
        id: 'news-music',
        group: 'awards',
        tag: 'Hot Musik',
        tagClass: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
        title: `${topMusic.title} Unggul di Tangga Musik`,
        subtitle: `${topMusic.artist} • ${(topMusic.votesCount || 0).toLocaleString('id-ID')} suara`,
        thumb: topMusic.coverUrl,
        icon: Music,
        actionLabel: 'Vote',
        onClick: () => onVoteItem?.(topMusic, 'music'),
      });
    }

    list.push({
      id: 'news-audit',
      group: 'info',
      tag: 'Update Voting',
      tagClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      title: `${totalVotes.toLocaleString('id-ID')} Suara Masuk Terverifikasi`,
      subtitle: `${books.length + music.length} nominasi aktif di ${totalCategories} kategori`,
      icon: TrendingUp,
      actionLabel: 'Hasil',
      onClick: () => onNavigate('leaderboard'),
    });

    if (popularPackage) {
      const totalBallots = popularPackage.ballots + (popularPackage.bonusBallots || 0);
      list.push({
        id: 'news-ballot',
        group: 'info',
        tag: 'Info Ballot',
        tagClass: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
        title: `${popularPackage.name} (+${popularPackage.bonusBallots || 0} Bonus)`,
        subtitle: `${totalBallots} Ballots • Rp ${popularPackage.price.toLocaleString('id-ID')}`,
        icon: Coins,
        actionLabel: 'Beli',
        onClick: () => onNavigate('shop'),
      });
    }

    if (newsFilter === 'all') return list;
    return list.filter((item) => item.group === newsFilter);
  }, [topBook, topMusic, popularPackage, totalVotes, totalCategories, books.length, music.length, newsFilter, onNavigate, onVoteItem]);

  return (
    <section className="relative overflow-hidden transition-colors duration-300 eloria-hero-surface border-b dark:border-white/15 border-slate-200">
      {/* Subtle architectural grid overlay */}
      <div className="absolute inset-0 eloria-grid-overlay opacity-0 dark:opacity-70 pointer-events-none" />

      {/* Luminous Ambient Orbs (Clear, non-black depth) */}
      <div className="absolute -top-28 left-1/4 w-[420px] h-[280px] rounded-full bg-sky-400/10 dark:bg-sky-400/15 blur-[110px] pointer-events-none" />
      <div className="absolute -bottom-24 right-1/4 w-[460px] h-[280px] rounded-full bg-gold-500/15 dark:bg-gold-500/20 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 relative z-10">
        {/* 3-Column Balanced Hero Around Eloria Logo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* LEFT SIDE OF LOGO: Editorial Headline, Countdown & CTAs */}
          <div className="lg:col-span-4 space-y-5 text-center lg:text-left order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-gold-500/15 border border-gold-500/35 text-gold-700 dark:text-gold-300">
              <Sparkles className="w-3.5 h-3.5 text-gold-500" />
              <span>The Sovereign Laureate</span>
            </div>

            <h1 className="text-3xl sm:text-4xl xl:text-[42px] font-serif font-black tracking-tight leading-[1.12]">
              <span className="gold-gradient-text block uppercase">
                {currentEvent?.title || 'Eloria Grand Annual Awards 2026'}
              </span>
            </h1>

            <p className="text-sm dark:text-slate-200 text-slate-600 leading-relaxed max-w-lg mx-auto lg:mx-0">
              Platform e-voting penghargaan independen untuk karya sastra dan musik dunia. Setiap suara menentukan pemenang resmi.
            </p>

            {/* Compact Live Countdown */}
            {timeLeft && !votingClosed && (
              <div className="p-3.5 rounded-2xl border dark:bg-[#1E2C4D]/85 bg-white/90 dark:border-gold-400/25 border-slate-200 shadow-lg backdrop-blur-md">
                <div className="flex items-center justify-between text-[11px] font-bold mb-2 text-gold-600 dark:text-gold-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>WAKTU TERSISA</span>
                  </span>
                  <span className="text-emerald-500 font-semibold">Live Audit</span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {[
                    ['Hari', timeLeft.days],
                    ['Jam', timeLeft.hours],
                    ['Menit', timeLeft.minutes],
                    ['Detik', timeLeft.seconds],
                  ].map(([label, val]) => (
                    <div
                      key={label}
                      className="py-2 px-1 rounded-xl dark:bg-[#141E33] bg-amber-50/70 border dark:border-white/10 border-amber-200/50"
                    >
                      <div className="font-mono text-lg sm:text-xl font-black text-gold-500 dark:text-gold-300">
                        {pad(val || 0)}
                      </div>
                      <div className="text-[9px] uppercase font-bold text-slate-400">
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleVoteClick}
                className="px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 shadow-xl shadow-gold-500/25 transition-all hover:scale-105 flex items-center gap-2 group"
              >
                <span>Beri Suara</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="px-4 py-3 rounded-2xl font-bold text-xs sm:text-sm border dark:border-white/20 border-slate-300 dark:bg-[#1E2C4D]/90 bg-white dark:text-slate-100 text-slate-800 hover:border-gold-500 hover:text-gold-500 shadow-md transition-all hover:scale-105 flex items-center gap-1.5"
              >
                <ShoppingBag className="w-4 h-4 text-gold-500" />
                <span>Beli Ballot</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('leaderboard')}
                className="px-4 py-3 rounded-2xl font-bold text-xs sm:text-sm border dark:border-white/15 border-slate-200 dark:bg-white/10 bg-slate-100 dark:text-slate-100 text-slate-700 hover:bg-gold-500/15 hover:text-gold-400 transition-all flex items-center gap-1.5"
              >
                <Trophy className="w-4 h-4 text-gold-500" />
                <span>Hasil</span>
              </button>
            </div>
          </div>

          {/* CENTER: ELORIA LOGO POP-OUT CARD WITH CSS ANIMATIONS */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center order-1 lg:order-2">
            <PopOutCard onCardClick={() => onNavigate('leaderboard')} />
          </div>

          {/* RIGHT SIDE OF LOGO: FLEXIBLE HOT NEWS PANEL */}
          <div className="lg:col-span-4 order-3">
            <div className="rounded-3xl p-4 sm:p-5 border backdrop-blur-2xl shadow-2xl dark:bg-[#1E2C4D]/90 bg-white/95 dark:border-gold-400/25 border-slate-200 space-y-3.5">
              {/* Hot News Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
                    <Flame className="w-4 h-4 animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-serif text-base font-bold dark:text-white text-slate-900">
                        Hot News
                      </h2>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-rose-500/15 text-rose-400 border border-rose-500/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                        Live
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">Kabar &amp; tren voting terkini</p>
                  </div>
                </div>

                {/* Compact Filter Pills */}
                <div className="flex items-center gap-1 p-0.5 rounded-xl dark:bg-[#141E33] bg-slate-100 border dark:border-white/10 border-slate-200 text-[10px] font-bold">
                  {[
                    { id: 'all', label: 'Semua' },
                    { id: 'awards', label: 'Tren' },
                    { id: 'info', label: 'Info' },
                  ].map((tab) => (
                    <button
                      type="button"
                      key={tab.id}
                      onClick={() => setNewsFilter(tab.id)}
                      className={`px-2.5 py-1 rounded-lg transition-all ${
                        newsFilter === tab.id
                          ? 'bg-gold-500 text-slate-950 shadow-sm'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Flexible News Feed List */}
              <div className="space-y-2">
                {hotNewsItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      onClick={item.onClick}
                      className="eloria-shimmer-card group cursor-pointer p-2.5 rounded-2xl border dark:bg-[#141E33]/90 bg-slate-50 dark:border-white/10 border-slate-200 hover:border-gold-500/50 transition-all duration-300 hover:translate-x-0.5 flex items-center gap-3"
                    >
                      {item.thumb ? (
                        <img
                          src={item.thumb}
                          alt={item.title}
                          className="w-11 h-12 rounded-xl object-cover border dark:border-white/15 border-slate-200 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-12 rounded-xl dark:bg-[#1E2C4D] bg-white border dark:border-white/10 border-slate-200 flex items-center justify-center text-gold-500 flex-shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border mb-1 ${item.tagClass}`}
                        >
                          {item.tag}
                        </span>
                        <h3 className="text-xs font-bold dark:text-white text-slate-900 truncate group-hover:text-gold-400 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-[11px] text-slate-400 truncate">
                          {item.subtitle}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[10px] font-bold bg-gold-500/15 text-gold-500 dark:text-gold-300 border border-gold-500/30 group-hover:bg-gold-500 group-hover:text-slate-950 transition-colors flex-shrink-0">
                        <span>{item.actionLabel}</span>
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
