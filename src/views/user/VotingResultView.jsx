import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  BarChart3,
  Trophy,
  BookOpen,
  Music,
  Crown,
  TrendingUp,
  Vote,
  Search,
  ChevronLeft,
  ChevronRight,
  Layers,
  Eye,
  ArrowLeftRight
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';
import { BOOK_CATEGORIES, MUSIC_CATEGORIES } from '../../data/initialData';
import StarRatingWidget from '../../components/common/StarRatingWidget';

export default function VotingResultView({ onVoteSelect }) {
  const { books, music } = useStorage();
  const [activeType, setActiveType] = useState('all'); // 'all' | 'book' | 'music'
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNomineeId, setSelectedNomineeId] = useState(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Drag-to-scroll state for horizontal interactive slider
  const sliderRef = useRef(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const hasMovedRef = useRef(false);
  const [isGrabbing, setIsGrabbing] = useState(false);

  // Category options based on active type
  const availableCategories = useMemo(() => {
    if (activeType === 'book') return BOOK_CATEGORIES;
    if (activeType === 'music') return MUSIC_CATEGORIES;
    const merged = new Set([...BOOK_CATEGORIES, ...MUSIC_CATEGORIES]);
    return Array.from(merged);
  }, [activeType]);

  // Combined dataset with explicit item type
  const items = useMemo(() => {
    const taggedBooks = books.map((b) => ({ ...b, itemType: 'book' }));
    const taggedMusic = music.map((m) => ({ ...m, itemType: 'music' }));
    if (activeType === 'book') return taggedBooks;
    if (activeType === 'music') return taggedMusic;
    return [...taggedBooks, ...taggedMusic];
  }, [books, music, activeType]);

  // Filtered & sorted items
  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        const matchesCat =
          selectedCategory === 'All Categories' || item.category === selectedCategory;
        const creator = (item.author || item.artist || '').toLowerCase();
        const matchesQuery =
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          creator.includes(searchQuery.toLowerCase()) ||
          (item.category || '').toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCat && matchesQuery;
      })
      .sort((a, b) => (b.votesCount || 0) - (a.votesCount || 0));
  }, [items, selectedCategory, searchQuery]);

  // Total votes in current filtered set
  const totalCategoryVotes =
    filteredItems.reduce((sum, item) => sum + (item.votesCount || 0), 0) || 1;
  const leaderVotes = filteredItems[0]?.votesCount || 0;

  // Keep selected nominee synchronized when filter changes
  useEffect(() => {
    if (filteredItems.length === 0) {
      setSelectedNomineeId(null);
      setActiveSlideIndex(0);
      return;
    }
    const stillExists = filteredItems.some((item) => item.id === selectedNomineeId);
    if (!stillExists) {
      setSelectedNomineeId(filteredItems[0].id);
      setActiveSlideIndex(0);
      if (sliderRef.current) {
        sliderRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      }
    }
  }, [filteredItems, selectedNomineeId]);

  const selectedIndex = useMemo(() => {
    const idx = filteredItems.findIndex((i) => i.id === selectedNomineeId);
    return idx >= 0 ? idx : 0;
  }, [filteredItems, selectedNomineeId]);

  const selectedNominee = filteredItems[selectedIndex] || null;

  // Slider navigation helpers
  const scrollSliderByCard = (direction) => {
    const container = sliderRef.current;
    if (!container) return;
    const cardWidth = container.firstElementChild?.getBoundingClientRect().width || 300;
    const step = cardWidth + 20;
    container.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const scrollToSlide = (index) => {
    const container = sliderRef.current;
    if (!container) return;
    const targetCard = container.children[index];
    if (targetCard) {
      container.scrollTo({
        left: targetCard.offsetLeft - 8,
        behavior: 'smooth',
      });
    }
    setActiveSlideIndex(index);
    if (filteredItems[index]) {
      setSelectedNomineeId(filteredItems[index].id);
    }
  };

  const handleSliderScroll = () => {
    const container = sliderRef.current;
    if (!container || !container.firstElementChild) return;
    const cardWidth = container.firstElementChild.getBoundingClientRect().width + 20;
    const approxIndex = Math.round(container.scrollLeft / cardWidth);
    const bounded = Math.max(0, Math.min(filteredItems.length - 1, approxIndex));
    setActiveSlideIndex(bounded);
  };

  // Mouse drag handlers for desktop swipe
  const handleMouseDown = (e) => {
    const container = sliderRef.current;
    if (!container) return;
    isDraggingRef.current = true;
    hasMovedRef.current = false;
    setIsGrabbing(true);
    startXRef.current = e.pageX - container.offsetLeft;
    scrollLeftRef.current = container.scrollLeft;
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current || !sliderRef.current) return;
    e.preventDefault();
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.4;
    if (Math.abs(walk) > 6) {
      hasMovedRef.current = true;
    }
    sliderRef.current.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
    setIsGrabbing(false);
  };

  const handleSelectCard = (item, idx) => {
    if (hasMovedRef.current) return;
    setSelectedNomineeId(item.id);
    setActiveSlideIndex(idx);
  };

  const handleStepInspector = (direction) => {
    if (filteredItems.length === 0) return;
    const nextIdx =
      direction === 'next'
        ? (selectedIndex + 1) % filteredItems.length
        : (selectedIndex - 1 + filteredItems.length) % filteredItems.length;
    scrollToSlide(nextIdx);
  };

  const top1 = filteredItems[0];
  const top2 = filteredItems[1];
  const top3 = filteredItems[2];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header Banner */}
      <div className="relative rounded-3xl overflow-hidden p-6 sm:p-10 border transition-all duration-300 dark:bg-gradient-to-r dark:from-[#1B2845] dark:via-[#203054] dark:to-[#17223B] bg-gradient-to-r from-amber-50 via-white to-amber-50/50 dark:border-white/15 border-slate-200 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-600 dark:text-gold-300 text-xs font-bold uppercase tracking-wider">
              <Trophy className="w-3.5 h-3.5 text-gold-500" />
              <span>VOTERA Real-Time Audit Standings</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold dark:text-white text-slate-900 leading-tight">
              Hasil Voting & Peringkat
            </h1>
            <p className="text-sm dark:text-slate-300 text-slate-600 leading-relaxed">
              Geser kartu nominasi untuk melihat rincian perolehan suara secara interaktif. Semua angka diperbarui langsung setiap kali suara masuk.
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl border text-right flex-shrink-0 dark:bg-[#131D35] bg-white dark:border-gold-500/25 border-amber-200 shadow-md">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold">
              Total Suara Tampil
            </span>
            <span className="font-serif text-3xl font-black text-gold-500">
              {totalCategoryVotes.toLocaleString('id-ID')}
            </span>
            <span className="text-xs text-slate-400 block mt-0.5">
              {filteredItems.length} Nominasi Aktif
            </span>
          </div>
        </div>
      </div>

      {/* Type Switcher, Search & Category Pills */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Segmented Switcher */}
          <div className="inline-flex flex-wrap p-1.5 rounded-2xl border self-start dark:bg-[#1A2642] bg-slate-100 dark:border-white/15 border-slate-200 gap-1">
            <button
              type="button"
              onClick={() => {
                setActiveType('all');
                setSelectedCategory('All Categories');
              }}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeType === 'all'
                  ? 'bg-gradient-to-r from-gold-500 to-amber-600 text-slate-950 shadow-md shadow-gold-500/20'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Semua Karya</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveType('book');
                setSelectedCategory('All Categories');
              }}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeType === 'book'
                  ? 'bg-gradient-to-r from-gold-500 to-amber-600 text-slate-950 shadow-md shadow-gold-500/20'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Buku</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveType('music');
                setSelectedCategory('All Categories');
              }}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeType === 'music'
                  ? 'bg-gradient-to-r from-gold-500 to-amber-600 text-slate-950 shadow-md shadow-gold-500/20'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Music className="w-4 h-4" />
              <span>Musik</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="relative md:max-w-xs w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, penulis, artis..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border focus:outline-none focus:border-gold-500 dark:bg-[#1A2642] bg-white dark:border-white/15 border-slate-300 dark:text-white text-slate-900 placeholder-slate-400"
            />
          </div>
        </div>

        {/* Category Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
          {availableCategories.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                selectedCategory === cat
                  ? 'bg-gold-500/20 text-gold-600 dark:text-gold-300 border-gold-500/60 shadow-sm'
                  : 'dark:bg-[#1A2642]/70 bg-white text-slate-600 dark:text-slate-300 dark:border-white/10 border-slate-200 hover:border-gold-500/40 hover:text-gold-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* INTERACTIVE SWIPEABLE RESULT CAROUSEL */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl p-12 text-center border dark:bg-[#1A2642]/70 bg-white dark:border-white/10 border-slate-200 space-y-2">
          <BarChart3 className="w-10 h-10 mx-auto text-slate-400" />
          <h3 className="font-serif text-lg font-bold dark:text-white text-slate-900">
            Nominasi Tidak Ditemukan
          </h3>
          <p className="text-xs text-slate-400">
            Coba ubah kata kunci pencarian atau pilih kategori lainnya.
          </p>
        </div>
      ) : (
        <section className="space-y-5">
          {/* Carousel Header & Arrow Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-500 mb-1">
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Kartu Interaktif — Geser Kiri / Kanan</span>
              </div>
              <h2 className="font-serif text-2xl font-bold dark:text-white text-slate-900">
                Jelajahi Perolehan Suara
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 mr-2 hidden sm:inline">
                Klik kartu untuk melihat detail lengkap
              </span>
              <button
                type="button"
                onClick={() => scrollSliderByCard('prev')}
                className="p-2.5 rounded-xl border dark:bg-[#1A2642] bg-white dark:border-white/15 border-slate-200 dark:text-slate-200 text-slate-700 hover:border-gold-500 hover:text-gold-500 transition-all shadow-sm"
                aria-label="Geser ke kiri"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollSliderByCard('next')}
                className="p-2.5 rounded-xl border dark:bg-[#1A2642] bg-white dark:border-white/15 border-slate-200 dark:text-slate-200 text-slate-700 hover:border-gold-500 hover:text-gold-500 transition-all shadow-sm"
                aria-label="Geser ke kanan"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Swipe / Drag Track */}
          <div
            ref={sliderRef}
            onScroll={handleSliderScroll}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            className={`swipe-track hide-scrollbar flex gap-5 overflow-x-auto pb-3 px-1 select-none ${
              isGrabbing ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {filteredItems.map((item, idx) => {
              const votes = item.votesCount || 0;
              const pct = ((votes / totalCategoryVotes) * 100).toFixed(1);
              const relativeWidth = leaderVotes > 0 ? Math.max(6, (votes / leaderVotes) * 100) : 6;
              const gapFromFirst = leaderVotes - votes;
              const isSelected = selectedNominee?.id === item.id;

              return (
                <article
                  key={`${item.itemType}-${item.id}`}
                  onClick={() => handleSelectCard(item, idx)}
                  className={`swipe-slide eloria-shimmer-card flex-shrink-0 w-[275px] sm:w-[300px] rounded-3xl p-5 border transition-all duration-300 flex flex-col justify-between ${
                    isSelected
                      ? 'border-2 border-gold-500 dark:bg-[#223257] bg-amber-50/70 shadow-2xl shadow-gold-500/15 -translate-y-1'
                      : 'dark:bg-[#1B2845]/90 bg-white dark:border-white/15 border-slate-200 hover:border-gold-500/50 hover:-translate-y-1 shadow-lg'
                  }`}
                >
                  <div>
                    {/* Top Row: Rank & Type */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl font-serif font-bold text-xs ${
                          idx === 0
                            ? 'bg-gold-500 text-slate-950 shadow-md'
                            : idx === 1
                            ? 'bg-slate-300 text-slate-950'
                            : idx === 2
                            ? 'bg-amber-700 text-white'
                            : 'dark:bg-white/10 bg-slate-100 dark:text-slate-200 text-slate-700'
                        }`}
                      >
                        {idx === 0 && <Crown className="w-3.5 h-3.5" />}
                        <span>Peringkat #{idx + 1}</span>
                      </span>

                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider dark:bg-[#131D35] bg-slate-100 dark:text-slate-300 text-slate-600 border dark:border-white/10 border-slate-200">
                        {item.itemType === 'book' ? 'Buku' : 'Musik'}
                      </span>
                    </div>

                    {/* Cover + Title */}
                    <div className="flex gap-3.5 items-center mb-4">
                      <img
                        src={item.coverUrl}
                        alt={item.title}
                        draggable={false}
                        className="w-20 h-24 object-cover rounded-2xl border dark:border-white/15 border-slate-200 shadow-md flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gold-500 block truncate mb-0.5">
                          {item.category}
                        </span>
                        <h3 className="font-serif font-bold dark:text-white text-slate-900 text-sm line-clamp-2 leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                          {item.itemType === 'book' ? item.author : item.artist}
                        </p>
                      </div>
                    </div>

                    {/* Progress & Stats */}
                    <div className="p-3.5 rounded-2xl border dark:bg-[#131D35] bg-slate-50 dark:border-white/10 border-slate-200 space-y-2">
                      <div className="flex items-baseline justify-between">
                        <span className="font-serif text-xl font-black text-gold-500">
                          {votes.toLocaleString('id-ID')}
                        </span>
                        <span className="text-xs font-bold dark:text-slate-200 text-slate-700">
                          {pct}% suara
                        </span>
                      </div>

                      <div className="w-full h-2.5 rounded-full dark:bg-slate-800 bg-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-gold-500 via-amber-400 to-gold-500 animate-bar-gradient transition-all duration-700"
                          style={{ width: `${relativeWidth}%` }}
                        />
                      </div>

                      <div className="text-[11px] text-slate-400 flex items-center justify-between">
                        <span>{idx === 0 ? 'Memimpin klasemen' : `Selisih -${gapFromFirst.toLocaleString('id-ID')}`}</span>
                        <span className="text-gold-500 font-semibold">
                          {isSelected ? 'Sedang Dilihat' : 'Klik Detail'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Card Actions */}
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectCard(item, idx);
                      }}
                      className="flex-1 py-2 rounded-xl text-xs font-semibold border dark:border-white/15 border-slate-300 dark:text-slate-200 text-slate-700 dark:hover:bg-white/5 hover:bg-slate-100 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Lihat Info</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onVoteSelect(item, item.itemType);
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 shadow-md shadow-gold-500/20 transition-transform hover:scale-105"
                    >
                      Vote
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Slide Dots Indicator */}
          {filteredItems.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 flex-wrap pt-1">
              {filteredItems.map((item, idx) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => scrollToSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    activeSlideIndex === idx
                      ? 'w-7 bg-gold-500'
                      : 'w-2 dark:bg-slate-600 bg-slate-300 hover:bg-gold-400'
                  }`}
                  aria-label={`Lihat nominasi ke-${idx + 1}`}
                />
              ))}
            </div>
          )}

          {/* INTERACTIVE NOMINEE DETAIL INSPECTOR PANEL */}
          {selectedNominee && (
            <div className="rounded-3xl p-5 sm:p-7 border transition-all duration-300 dark:bg-gradient-to-br dark:from-[#1D2B4C] dark:to-[#15203A] bg-white dark:border-gold-500/35 border-slate-200 shadow-xl">
              <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center">
                <img
                  src={selectedNominee.coverUrl}
                  alt={selectedNominee.title}
                  className="w-28 h-36 sm:w-32 sm:h-44 object-cover rounded-2xl border-2 border-gold-500/60 shadow-xl flex-shrink-0"
                />

                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-gold-500 text-slate-950">
                        Peringkat #{selectedIndex + 1} dari {filteredItems.length}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold dark:bg-white/10 bg-slate-100 dark:text-slate-200 text-slate-700 border dark:border-white/10 border-slate-200">
                        {selectedNominee.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStepInspector('prev')}
                        className="px-2.5 py-1.5 rounded-lg border dark:border-white/15 border-slate-300 text-xs font-semibold dark:text-slate-200 text-slate-700 hover:border-gold-500 transition-colors flex items-center gap-1"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Sebelumnya</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepInspector('next')}
                        className="px-2.5 py-1.5 rounded-lg border dark:border-white/15 border-slate-300 text-xs font-semibold dark:text-slate-200 text-slate-700 hover:border-gold-500 transition-colors flex items-center gap-1"
                      >
                        <span>Berikutnya</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold dark:text-white text-slate-900">
                      {selectedNominee.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-gold-600 dark:text-gold-300 font-semibold mt-0.5">
                      {selectedNominee.itemType === 'book'
                        ? `Penulis: ${selectedNominee.author}`
                        : `Artis: ${selectedNominee.artist}`}
                      {selectedNominee.year ? ` • ${selectedNominee.year}` : ''}
                      {selectedNominee.releaseYear ? ` • ${selectedNominee.releaseYear}` : ''}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm dark:text-slate-300 text-slate-600 leading-relaxed max-w-3xl">
                    {selectedNominee.description || 'Karya nominasi resmi Eloria Grand Annual Awards.'}
                  </p>

                  {/* Interactive User Star Rating */}
                  <StarRatingWidget
                    nomineeId={selectedNominee.id}
                    type={selectedNominee.itemType}
                    title={selectedNominee.title}
                    currentRating={selectedNominee.rating}
                    ratingCount={selectedNominee.ratingCount}
                  />

                  {/* Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                    <div className="p-3 rounded-2xl dark:bg-[#131D35] bg-slate-50 border dark:border-white/10 border-slate-200">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Total Suara
                      </span>
                      <span className="font-serif text-lg sm:text-xl font-black text-gold-500">
                        {(selectedNominee.votesCount || 0).toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl dark:bg-[#131D35] bg-slate-50 border dark:border-white/10 border-slate-200">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Dominasi Suara
                      </span>
                      <span className="font-serif text-lg sm:text-xl font-black dark:text-white text-slate-900">
                        {(((selectedNominee.votesCount || 0) / totalCategoryVotes) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="col-span-2 sm:col-span-1 flex items-center">
                      <button
                        type="button"
                        onClick={() => onVoteSelect(selectedNominee, selectedNominee.itemType)}
                        className="w-full h-full min-h-[48px] px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-gold-500/25 transition-transform hover:scale-[1.02] flex items-center justify-center gap-2"
                      >
                        <Vote className="w-4 h-4" />
                        <span>Beri Suara Karya Ini</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TOP 3 TERATAS (COMPACT & FLEKSIBEL) */}
      {filteredItems.length >= 3 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-gold-500 block">
                Podium Kehormatan Sementara
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold dark:text-white text-slate-900">
                Top 3 Teratas — {selectedCategory}
              </h3>
            </div>
            <span className="text-xs text-slate-400">
              Klik kartu untuk melihat detail nominasi
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
            {[
              { item: top1, rank: 1, slideIdx: 0 },
              { item: top2, rank: 2, slideIdx: 1 },
              { item: top3, rank: 3, slideIdx: 2 },
            ].map(({ item, rank, slideIdx }) => {
              if (!item) return null;
              const votes = item.votesCount || 0;
              const pct = ((votes / totalCategoryVotes) * 100).toFixed(1);
              const isFirst = rank === 1;
              const isSecond = rank === 2;

              return (
                <div
                  key={`${item.itemType}-${item.id}`}
                  onClick={() => scrollToSlide(slideIdx)}
                  className={`eloria-shimmer-card cursor-pointer rounded-2xl p-3.5 sm:p-4 border transition-all duration-300 hover:-translate-y-1 flex items-center gap-3.5 ${
                    isFirst
                      ? 'border-gold-500/80 dark:bg-gradient-to-br dark:from-[#233358] dark:to-[#182442] bg-gradient-to-br from-amber-50/70 to-white shadow-lg shadow-gold-500/10'
                      : isSecond
                      ? 'dark:border-slate-500/40 border-slate-200 dark:bg-[#1B2845]/90 bg-white shadow-md'
                      : 'dark:border-amber-700/40 border-slate-200 dark:bg-[#1B2845]/90 bg-white shadow-md'
                  }`}
                >
                  {/* Thumbnail + Rank Badge */}
                  <div className="relative flex-shrink-0">
                    <img
                      src={item.coverUrl}
                      alt={item.title}
                      className={`w-16 h-20 object-cover rounded-xl shadow border ${
                        isFirst ? 'border-gold-500' : 'dark:border-white/15 border-slate-200'
                      }`}
                    />
                    <span
                      className={`absolute -top-2 -left-2 w-6 h-6 rounded-lg flex items-center justify-center font-serif font-bold text-[11px] shadow ${
                        isFirst
                          ? 'bg-gold-500 text-slate-950'
                          : isSecond
                          ? 'bg-slate-300 text-slate-950'
                          : 'bg-amber-700 text-white'
                      }`}
                    >
                      {isFirst ? <Crown className="w-3.5 h-3.5" /> : `#${rank}`}
                    </span>
                  </div>

                  {/* Compact Info */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gold-500 truncate">
                        {item.category}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-[#131D35] bg-slate-100 dark:text-slate-200 text-slate-700 flex-shrink-0">
                        {pct}%
                      </span>
                    </div>

                    <h4 className="font-serif font-bold dark:text-white text-slate-900 text-sm truncate">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-400 truncate">
                      {item.author || item.artist}
                    </p>

                    <div className="pt-1 flex items-center justify-between text-xs">
                      <span className={`font-serif font-black ${isFirst ? 'text-gold-500' : 'dark:text-slate-100 text-slate-800'}`}>
                        {votes.toLocaleString('id-ID')} suara
                      </span>
                      <span className="text-[10px] font-semibold text-gold-500">
                        Peringkat #{rank}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* FULL RANKINGS LEADERBOARD TABLE */}
      {filteredItems.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold dark:text-white text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-gold-500" />
              <span>Papan Klasemen Lengkap</span>
            </h3>
            <span className="text-xs text-slate-400">
              Menampilkan {filteredItems.length} nominasi
            </span>
          </div>

          <div className="rounded-2xl border dark:bg-[#1B2845]/80 bg-white dark:border-white/15 border-slate-200 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b dark:border-white/10 border-slate-200 dark:bg-[#131D35] bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4 text-center w-16">Rank</th>
                    <th className="p-4">Karya Nominasi</th>
                    <th className="p-4">Kategori</th>
                    <th className="p-4">Total Suara</th>
                    <th className="p-4 w-56">Persentase Suara</th>
                    <th className="p-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-white/5 divide-slate-100 dark:text-slate-200 text-slate-700">
                  {filteredItems.map((item, index) => {
                    const votes = item.votesCount || 0;
                    const percentage = ((votes / totalCategoryVotes) * 100).toFixed(1);
                    const isTopRank = index === 0;
                    const isSelected = selectedNominee?.id === item.id;

                    return (
                      <tr
                        key={`${item.itemType}-${item.id}`}
                        onClick={() => scrollToSlide(index)}
                        className={`cursor-pointer dark:hover:bg-white/[0.04] hover:bg-slate-50 transition-colors ${
                          isSelected
                            ? 'bg-gold-500/[0.09]'
                            : isTopRank
                            ? 'bg-gold-500/[0.04]'
                            : ''
                        }`}
                      >
                        <td className="p-4 text-center">
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-lg font-serif font-bold text-xs ${
                              index === 0
                                ? 'bg-gold-500 text-slate-950 shadow-md'
                                : index === 1
                                ? 'bg-slate-300 text-slate-950'
                                : index === 2
                                ? 'bg-amber-700 text-white'
                                : 'dark:bg-white/10 bg-slate-100 dark:text-slate-300 text-slate-600'
                            }`}
                          >
                            {index + 1}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.coverUrl}
                              alt={item.title}
                              className="w-10 h-12 object-cover rounded-md border dark:border-white/10 border-slate-200 shadow-sm flex-shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="font-serif font-bold dark:text-white text-slate-900 text-sm block truncate">
                                {item.title}
                              </span>
                              <span className="text-slate-400 text-xs truncate block">
                                {item.author || item.artist}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="p-4 text-slate-400">
                          <span className="px-2 py-0.5 rounded dark:bg-white/5 bg-slate-100 border dark:border-white/10 border-slate-200 text-[11px]">
                            {item.category}
                          </span>
                        </td>

                        <td className="p-4 font-serif font-bold text-sm text-gold-500">
                          {votes.toLocaleString('id-ID')}
                        </td>

                        <td className="p-4">
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[11px] font-semibold">
                              <span className="text-gold-500">{percentage}%</span>
                              <span className="text-slate-400">
                                {votes.toLocaleString('id-ID')} / {totalCategoryVotes.toLocaleString('id-ID')}
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full dark:bg-slate-800 bg-slate-200 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-gold-500 to-amber-500 animate-bar-gradient transition-all duration-500"
                                style={{ width: `${Math.max(2, Number(percentage))}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="p-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onVoteSelect(item, item.itemType);
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-gold-500/15 hover:bg-gold-500 text-gold-500 hover:text-slate-950 font-bold text-xs uppercase tracking-wider border border-gold-500/30 transition-all inline-flex items-center gap-1.5 shadow-sm"
                          >
                            <Vote className="w-3.5 h-3.5" />
                            <span>Vote</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
