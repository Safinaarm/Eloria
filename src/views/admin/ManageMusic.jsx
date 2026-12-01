import React, { useState, useMemo } from 'react';
import {
  Music,
  Plus,
  Edit,
  Trash2,
  Search,
  X,
  Play,
  Volume2,
  Check,
  AlertCircle
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';
import { MUSIC_CATEGORIES } from '../../data/initialData';

export default function ManageMusic() {
  const { music, addMusic, updateMusic, deleteMusic } = useStorage();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | null
  const [editingMusic, setEditingMusic] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const initialForm = {
    title: '',
    artist: '',
    category: 'Song of the Year',
    album: '',
    releaseYear: 2026,
    duration: '3:45',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    previewAudioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    description: '',
    votesCount: 0,
    playsCount: '500K',
    isFeatured: false,
    isTrending: false,
  };

  const [form, setForm] = useState(initialForm);

  const filteredMusic = useMemo(() => {
    return music.filter((m) => {
      const matchCat = selectedCategory === 'All Categories' || m.category === selectedCategory;
      const matchSearch =
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [music, selectedCategory, searchQuery]);

  const openCreateModal = () => {
    setForm(initialForm);
    setEditingMusic(null);
    setModalMode('create');
  };

  const openEditModal = (track) => {
    setEditingMusic(track);
    setForm({
      title: track.title,
      artist: track.artist,
      category: track.category,
      album: track.album || '',
      releaseYear: track.releaseYear || 2026,
      duration: track.duration || '3:45',
      coverUrl: track.coverUrl,
      previewAudioUrl: track.previewAudioUrl || '',
      description: track.description,
      votesCount: track.votesCount || 0,
      playsCount: track.playsCount || '500K',
      isFeatured: !!track.isFeatured,
      isTrending: !!track.isTrending,
    });
    setModalMode('edit');
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (modalMode === 'create') {
      addMusic(form);
    } else if (modalMode === 'edit' && editingMusic) {
      updateMusic(editingMusic.id, form);
    }
    setModalMode(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block mb-1">
            Kurasi & Nominasi Musik
          </span>
          <h1 className="font-serif text-3xl font-bold text-white">
            Manage Music (CRUD Nominasi Musik)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Tambahkan trek lagu atau album nominasi, kelola tautan audio preview, dan pantau perolehan suara secara real-time.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Nominasi Musik</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari lagu, nama artis, atau album..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1">
          {MUSIC_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                selectedCategory === cat
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Music Table */}
      <div className="rounded-2xl border border-white/10 bg-slate-900/50 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-4">Cover</th>
                <th className="p-4">Judul Lagu & Artis</th>
                <th className="p-4">Kategori</th>
                <th className="p-4">Album / Tahun</th>
                <th className="p-4">Durasi</th>
                <th className="p-4">Total Suara</th>
                <th className="p-4 text-right">Aksi Manajemen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredMusic.map((m) => (
                <tr key={m.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4">
                    <img
                      src={m.coverUrl}
                      alt={m.title}
                      className="w-12 h-12 object-cover rounded-lg shadow-md border border-white/10"
                    />
                  </td>
                  <td className="p-4">
                    <div className="font-serif font-bold text-white text-sm">
                      {m.title}
                    </div>
                    <div className="text-slate-400 text-xs">
                      Artis: {m.artist}
                    </div>
                    {m.isFeatured && (
                      <span className="inline-block mt-1 text-[10px] bg-blue-500/15 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/30">
                        Featured
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-slate-300">
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px]">
                      {m.category}
                    </span>
                  </td>
                  <td className="p-4 text-slate-400">
                    <div>{m.album}</div>
                    <div className="text-[11px] text-slate-500">{m.releaseYear}</div>
                  </td>
                  <td className="p-4 text-slate-300">
                    {m.duration}
                  </td>
                  <td className="p-4 font-serif font-bold text-gold-400 text-sm">
                    {m.votesCount.toLocaleString()} votes
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => openEditModal(m)}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 transition-colors"
                        title="Edit Musik"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(m.id)}
                        className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                        title="Hapus Musik"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-rose-500/40 p-6 text-slate-100 space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertCircle className="w-6 h-6" />
              <h4 className="font-serif text-lg font-bold">Hapus Nominasi Musik?</h4>
            </div>
            <p className="text-xs text-slate-300">
              Karya musik ini akan dihapus permanen dari sistem penghargaan VOTERA. Lanjutkan?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  deleteMusic(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                Hapus Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-xl rounded-3xl bg-[#0B1120] border border-amber-500/40 p-6 sm:p-8 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
            
            <button
              onClick={() => setModalMode(null)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-serif text-2xl font-bold text-white mb-6">
              {modalMode === 'create' ? 'Tambah Nominasi Musik Baru' : 'Edit Nominasi Musik'}
            </h2>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Judul Lagu / Karya *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Nama Artis / Musisi *</label>
                  <input
                    type="text"
                    required
                    value={form.artist}
                    onChange={(e) => setForm({ ...form, artist: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Kategori Penghargaan</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  >
                    {MUSIC_CATEGORIES.filter(c => c !== 'All Categories').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Nama Album</label>
                  <input
                    type="text"
                    value={form.album}
                    onChange={(e) => setForm({ ...form, album: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tahun Rilis</label>
                  <input
                    type="number"
                    value={form.releaseYear}
                    onChange={(e) => setForm({ ...form, releaseYear: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Durasi (m:ss)</label>
                  <input
                    type="text"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Jumlah Suara</label>
                  <input
                    type="number"
                    value={form.votesCount}
                    onChange={(e) => setForm({ ...form, votesCount: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">URL Cover Album</label>
                <input
                  type="text"
                  value={form.coverUrl}
                  onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">URL Audio Preview</label>
                <input
                  type="text"
                  value={form.previewAudioUrl}
                  onChange={(e) => setForm({ ...form, previewAudioUrl: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Deskripsi & Catatan Kurasi</label>
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <span>Tampilkan di Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isTrending}
                    onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <span>Tandai Sebagai Trending</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold uppercase tracking-wider"
                >
                  {modalMode === 'create' ? 'Simpan Musik Baru' : 'Perbarui Data Musik'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
