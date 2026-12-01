import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Music,
  Search,
  SlidersHorizontal,
  Vote,
  Info,
  Play,
  Pause,
  Disc3,
  X,
  Clock,
  Flame,
  Star
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';
import { MUSIC_CATEGORIES } from '../../data/initialData';
import StarRatingWidget from '../../components/common/StarRatingWidget';

export default function MusicVotingView({ onVoteSelect }) {
  const { music } = useStorage();
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('votes-desc');
  const [filterType, setFilterType] = useState('all'); // 'all' | 'trending' | 'featured'
  const [playingTrackId, setPlayingTrackId] = useState(null);
  const [detailModalTrackId, setDetailModalTrackId] = useState(null);
  const audioRef = useRef(null);
  const detailModalTrack = useMemo(
    () => music.find((m) => m.id === detailModalTrackId) || null,
    [music, detailModalTrackId]
  );

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Filter & sort logic
  const filteredMusic = useMemo(() => {
    return music
      .filter((track) => {
        const matchesCat =
          selectedCategory === 'All Categories' || track.category === selectedCategory;
        const matchesQuery =
          track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          track.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (track.album || '').toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType =
          filterType === 'all'
            ? true
            : filterType === 'trending'
            ? track.isTrending
            : filterType === 'featured'
            ? track.isFeatured
            : true;
        return matchesCat && matchesQuery && matchesType;
      })
      .sort((a, b) => {
        if (sortBy === 'votes-desc') return b.votesCount - a.votesCount;
        if (sortBy === 'votes-asc') return a.votesCount - b.votesCount;
        if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
        if (sortBy === 'year-desc') return (b.releaseYear || 2026) - (a.releaseYear || 2026);
        return 0;
      });
  }, [music, selectedCategory, searchQuery, sortBy, filterType]);

  const togglePlayTrack = (track) => {
    const trackId = typeof track === 'string' ? track : track.id;
    const audioUrl = typeof track === 'object' ? track.previewAudioUrl : '';

    if (playingTrackId === trackId) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setPlayingTrackId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    setPlayingTrackId(trackId);
    if (audioUrl) {
      try {
        const audio = new Audio(audioUrl);
        audio.onended = () => setPlayingTrackId(null);
        audio.onerror = () => setPlayingTrackId(null);
        audioRef.current = audio;
        audio.play().catch(() => setPlayingTrackId(null));
      } catch {
        setPlayingTrackId(null);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* 1. Header Banner Kompak & Elegan */}
      <div className="relative rounded-3xl overflow-hidden p-6 sm:p-8 border transition-all duration-300 dark:bg-gradient-to-r dark:from-[#1B2845] dark:via-[#26254A] dark:to-[#17223B] bg-gradient-to-r from-purple-50/80 via-white to-purple-50/30 dark:border-white/15 border-slate-200/80 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/25 text-purple-600 dark:text-purple-300 text-xs font-bold uppercase tracking-wider">
              <Music className="w-3.5 h-3.5 text-purple-500" />
              <span>Galeri Masteri Audio &amp; Musik Global 2026</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold dark:text-white text-slate-900 leading-tight">
              Galeri Nominasi Musik
            </h1>
            <p className="text-xs sm:text-sm dark:text-slate-300 text-slate-600 leading-relaxed">
              Dengarkan preview audio dan dukung musisi favorit Anda dalam tampilan galeri grid yang ringkas dan nyaman.
            </p>
          </div>

          <div className="px-4 py-3 rounded-2xl border dark:bg-[#131D35] bg-white dark:border-purple-400/25 border-purple-200 text-left md:text-right flex-shrink-0 self-start md:self-center">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              Total Nominasi Musik
            </span>
            <span className="font-serif text-2xl font-black text-purple-500 dark:text-purple-300">
              {filteredMusic.length} Karya
            </span>
          </div>
        </div>
      </div>

      {/* 2. Search & Interactive Filter Bar (Mobile & Desktop Friendly) */}
      <div className="p-3.5 sm:p-4 rounded-2xl dark:bg-[#1B2845]/85 bg-white border dark:border-white/15 border-slate-200 shadow-sm space-y-3">
        {/* Top Controls: Search + Quick Filter + Sort */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3">
          {/* Input Pencarian */}
          <div className="relative w-full lg:flex-1 lg:max-w-md">
            <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari lagu, nama musisi, atau album..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-purple-500 transition-colors dark:bg-[#131D35] dark:border-white/15 dark:text-white bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                aria-label="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Chips & Sort Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 lg:gap-3">
            {/* Quick Filter Chips */}
            <div className="grid grid-cols-3 sm:flex items-center gap-1.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setFilterType('all')}
                className={`px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold border transition-all text-center whitespace-nowrap ${
                  filterType === 'all'
                    ? 'bg-purple-500/20 dark:text-purple-200 text-purple-700 border-purple-500/50'
                    : 'dark:bg-[#131D35] bg-slate-50 dark:text-slate-300 text-slate-600 dark:border-white/10 border-slate-200 hover:border-purple-500/30'
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setFilterType('trending')}
                className={`px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-1 transition-all whitespace-nowrap ${
                  filterType === 'trending'
                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-sm'
                    : 'dark:bg-[#131D35] bg-slate-50 dark:text-slate-300 text-slate-600 dark:border-white/10 border-slate-200 hover:border-amber-500/30'
                }`}
              >
                <Flame className="w-3 h-3 text-amber-400 flex-shrink-0" />
                <span>Trending</span>
              </button>
              <button
                type="button"
                onClick={() => setFilterType('featured')}
                className={`px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-1 transition-all whitespace-nowrap ${
                  filterType === 'featured'
                    ? 'bg-purple-500/20 text-purple-300 border-purple-500/50 shadow-sm'
                    : 'dark:bg-[#131D35] bg-slate-50 dark:text-slate-300 text-slate-600 dark:border-white/10 border-slate-200 hover:border-purple-500/30'
                }`}
              >
                <Star className="w-3 h-3 text-purple-400 fill-purple-400 flex-shrink-0" />
                <span>Unggulan</span>
              </button>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 w-full sm:w-auto px-3 py-2 sm:py-1.5 rounded-xl border dark:bg-[#131D35] bg-slate-50 dark:border-white/15 border-slate-200">
              <SlidersHorizontal className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full sm:w-auto bg-transparent text-xs font-semibold focus:outline-none dark:text-slate-200 text-slate-800 cursor-pointer"
                aria-label="Urutkan nominasi musik"
              >
                <option value="votes-desc" className="dark:bg-[#131D35] bg-white">Suara Terbanyak</option>
                <option value="votes-asc" className="dark:bg-[#131D35] bg-white">Suara Paling Sedikit</option>
                <option value="title-asc" className="dark:bg-[#131D35] bg-white">Judul (A - Z)</option>
                <option value="year-desc" className="dark:bg-[#131D35] bg-white">Tahun Rilis Terbaru</option>
              </select>
            </div>
          </div>
        </div>

        {/* Baris Kategori Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 pb-0.5 hide-scrollbar border-t dark:border-white/10 border-slate-100">
          {MUSIC_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count =
              cat === 'All Categories'
                ? music.length
                : music.filter((m) => m.category === cat).length;

            return (
              <button
                type="button"
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                  isSelected
                    ? 'bg-gradient-to-r from-purple-600 to-amber-500 text-white border-purple-400 shadow-sm'
                    : 'dark:bg-[#131D35] bg-slate-50 text-slate-500 dark:text-slate-300 dark:border-white/10 border-slate-200 hover:border-purple-500/40 dark:hover:text-white'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                    isSelected ? 'bg-black/25 text-white font-extrabold' : 'dark:bg-white/10 bg-slate-200/80 text-slate-500 dark:text-slate-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid Galeri Musik */}
      {filteredMusic.length === 0 ? (
        <div className="p-12 rounded-3xl border text-center space-y-3 dark:bg-[#1B2845]/60 bg-white dark:border-white/10 border-slate-200">
          <Disc3 className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold dark:text-slate-200 text-slate-800">
            Tidak ada karya musik yang cocok
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Coba sesuaikan kata kunci pencarian atau pilih kategori nominasi lain.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All Categories');
              setFilterType('all');
            }}
            className="text-xs text-purple-400 hover:underline pt-1 inline-block font-bold"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {filteredMusic.map((track) => {
            const isPlaying = playingTrackId === track.id;
            return (
              <div
                key={track.id}
                className="group flex flex-col justify-between rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-purple-500/50 overflow-hidden p-2.5 sm:p-3 dark:bg-[#1B2845]/90 bg-white dark:border-white/15 border-slate-200"
              >
                <div>
                  {/* Album Art Container Kompak */}
                  <div className="relative aspect-square w-full rounded-xl overflow-hidden mb-2.5 bg-slate-900 border dark:border-white/10 border-slate-100 shadow-sm">
                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                    {/* Rating Tag */}
                    {track.rating && (
                      <div className="absolute top-2 right-2 flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-black/75 backdrop-blur-md px-1.5 py-0.5 rounded-md border border-white/10">
                        <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                        <span>{track.rating}</span>
                      </div>
                    )}

                    {/* Play/Pause Button on Hover */}
                    <button
                      type="button"
                      onClick={() => togglePlayTrack(track)}
                      className={`absolute inset-0 m-auto w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        isPlaying
                          ? 'bg-purple-600 text-white scale-100 shadow-lg shadow-purple-600/50'
                          : 'bg-black/60 hover:bg-purple-600 text-white opacity-80 group-hover:opacity-100 group-hover:scale-105'
                      }`}
                      title={isPlaying ? 'Jeda Audio' : 'Putar Audio'}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5 fill-current" />
                      )}
                    </button>

                    {/* Durasi */}
                    <div className="absolute bottom-2 right-2 text-[10px] text-slate-200 bg-black/75 px-1.5 py-0.5 rounded backdrop-blur-sm border border-white/10 flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5 text-purple-400" />
                      <span>{track.duration}</span>
                    </div>

                    {/* Suara Masuk Badge */}
                    <div className="absolute bottom-2 left-2 text-[10px]">
                      <span className="font-bold text-amber-300 font-serif bg-black/75 px-1.5 py-0.5 rounded backdrop-blur-sm border border-white/10">
                        {track.votesCount.toLocaleString('id-ID')} votes
                      </span>
                    </div>
                  </div>

                  {/* Info Lagu */}
                  <div className="space-y-0.5 mb-2">
                    <span className="text-[10px] font-semibold text-purple-400 block truncate">
                      {track.category}
                    </span>
                    <h3
                      className="font-serif text-xs sm:text-sm font-bold dark:text-white text-slate-900 group-hover:text-purple-400 transition-colors truncate"
                      title={track.title}
                    >
                      {track.title}
                    </h3>
                    <p className="text-[11px] text-slate-400 truncate">{track.artist}</p>
                  </div>
                </div>

                {/* Tombol Aksi Kompak */}
                <div className="flex items-center gap-1.5 pt-2 border-t dark:border-white/10 border-slate-100">
                  <button
                    type="button"
                    onClick={() => onVoteSelect(track, 'music')}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-gradient-to-r from-purple-600 to-amber-500 hover:from-purple-500 hover:to-amber-400 text-white font-bold text-[11px] uppercase tracking-wider transition-all flex items-center justify-center gap-1 shadow-sm active:scale-95"
                  >
                    <Vote className="w-3 h-3" />
                    <span>Vote</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailModalTrackId(track.id)}
                    className="p-1.5 rounded-lg border dark:bg-[#131D35] bg-slate-100 hover:border-purple-500 text-slate-400 hover:text-purple-400 transition-colors dark:border-white/10 border-slate-200"
                    title="Detail Lagu & Rating"
                  >
                    <Info className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Detail Musik & Penilaian Modal */}
      {detailModalTrack && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setDetailModalTrackId(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-3xl border p-6 shadow-2xl dark:bg-[#17223B] bg-white dark:border-white/15 border-slate-200 dark:text-slate-100 text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setDetailModalTrackId(null)}
              className="absolute top-4 right-4 p-2 rounded-xl dark:text-slate-400 text-slate-500 hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex gap-4 mb-4">
              <img
                src={detailModalTrack.coverUrl}
                alt={detailModalTrack.title}
                className="w-28 h-28 object-cover rounded-xl shadow border dark:border-white/10 border-slate-200 flex-shrink-0"
              />
              <div className="space-y-1.5 flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/30">
                  {detailModalTrack.category}
                </span>
                <h3 className="font-serif text-lg font-bold dark:text-white text-slate-900 truncate">
                  {detailModalTrack.title}
                </h3>
                <p className="text-xs text-slate-400">
                  Artis: <strong className="dark:text-slate-200 text-slate-800">{detailModalTrack.artist}</strong>
                </p>
                <p className="text-[11px] text-slate-400">
                  Album: {detailModalTrack.album} • Rilis: {detailModalTrack.releaseYear || 2026} • Durasi: {detailModalTrack.duration}
                </p>
              </div>
            </div>

            <div className="space-y-3 border-t dark:border-white/10 border-slate-100 pt-3">
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-400 mb-1">Deskripsi Aransemen &amp; Karya:</h4>
                <p className="text-xs dark:text-slate-300 text-slate-600 leading-relaxed max-h-32 overflow-y-auto">
                  {detailModalTrack.description}
                </p>
              </div>

              <StarRatingWidget
                nomineeId={detailModalTrack.id}
                type="music"
                title={detailModalTrack.title}
                currentRating={detailModalTrack.rating}
                ratingCount={detailModalTrack.ratingCount}
              />
            </div>

            <div className="mt-5 pt-3 border-t dark:border-white/10 border-slate-100 flex items-center justify-between">
              <span className="text-xs font-serif font-bold text-amber-400">
                {detailModalTrack.votesCount.toLocaleString('id-ID')} Suara Masuk
              </span>
              <button
                type="button"
                onClick={() => {
                  const t = detailModalTrack;
                  setDetailModalTrackId(null);
                  onVoteSelect(t, 'music');
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-amber-500 text-white font-bold text-xs uppercase shadow flex items-center gap-1.5"
              >
                <Vote className="w-3.5 h-3.5" />
                <span>Vote Sekarang</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
