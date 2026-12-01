import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Plus,
  Edit,
  Trash2,
  Search,
  X,
  Star,
  Check,
  AlertCircle,
  Vote,
  Sparkles
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';
import { BOOK_CATEGORIES } from '../../data/initialData';

export default function ManageBooks() {
  const { books, addBook, updateBook, deleteBook } = useStorage();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | null
  const [editingBook, setEditingBook] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const initialForm = {
    title: '',
    author: '',
    category: 'Fiction of the Year',
    publisher: '',
    year: 2026,
    pages: 320,
    coverUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
    description: '',
    votesCount: 0,
    rating: 4.8,
    isFeatured: false,
    isTrending: false,
  };

  const [form, setForm] = useState(initialForm);

  const filteredBooks = useMemo(() => {
    return books.filter((b) => {
      const matchCat = selectedCategory === 'All Categories' || b.category === selectedCategory;
      const matchSearch =
        b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [books, selectedCategory, searchQuery]);

  const openCreateModal = () => {
    setForm(initialForm);
    setEditingBook(null);
    setModalMode('create');
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    setForm({
      title: book.title,
      author: book.author,
      category: book.category,
      publisher: book.publisher || '',
      year: book.year || 2026,
      pages: book.pages || 320,
      coverUrl: book.coverUrl,
      description: book.description,
      votesCount: book.votesCount || 0,
      rating: book.rating || 4.8,
      isFeatured: !!book.isFeatured,
      isTrending: !!book.isTrending,
    });
    setModalMode('edit');
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (modalMode === 'create') {
      addBook(form);
    } else if (modalMode === 'edit' && editingBook) {
      updateBook(editingBook.id, form);
    }
    setModalMode(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block mb-1">
            Kurasi & Nominasi Sastra
          </span>
          <h1 className="font-serif text-3xl font-bold text-white">
            Manage Books (CRUD Nominasi Buku)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Tambahkan karya buku baru, perbarui data pengarang & suara, atau hapus nominasi dari sistem VOTERA.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Nominasi Buku</span>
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
            placeholder="Cari nominasi buku atau penulis..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1">
          {BOOK_CATEGORIES.map((cat) => (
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

      {/* Books Table */}
      <div className="rounded-2xl border border-white/10 bg-slate-900/50 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-4">Cover</th>
                <th className="p-4">Judul & Penulis</th>
                <th className="p-4">Kategori</th>
                <th className="p-4">Tahun / Penerbit</th>
                <th className="p-4">Total Suara</th>
                <th className="p-4">Rating</th>
                <th className="p-4 text-right">Aksi Manajemen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredBooks.map((b) => (
                <tr key={b.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4">
                    <img
                      src={b.coverUrl}
                      alt={b.title}
                      className="w-10 h-14 object-cover rounded shadow-md border border-white/10"
                    />
                  </td>
                  <td className="p-4">
                    <div className="font-serif font-bold text-white text-sm">
                      {b.title}
                    </div>
                    <div className="text-slate-400 text-xs">
                      Oleh: {b.author}
                    </div>
                    {b.isFeatured && (
                      <span className="inline-block mt-1 text-[10px] bg-gold-500/15 text-gold-400 px-1.5 py-0.5 rounded border border-gold-500/30">
                        Featured
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-slate-300">
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px]">
                      {b.category}
                    </span>
                  </td>
                  <td className="p-4 text-slate-400">
                    <div>{b.year}</div>
                    <div className="text-[11px] text-slate-500">{b.publisher}</div>
                  </td>
                  <td className="p-4 font-serif font-bold text-gold-400 text-sm">
                    {b.votesCount.toLocaleString()} votes
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1 text-amber-400 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{b.rating}</span>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => openEditModal(b)}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 transition-colors"
                        title="Edit Buku"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(b.id)}
                        className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                        title="Hapus Buku"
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
              <h4 className="font-serif text-lg font-bold">Hapus Nominasi Buku?</h4>
            </div>
            <p className="text-xs text-slate-300">
              Karya ini akan dihapus permanen dari daftar nominasi dan leaderboard. Lanjutkan?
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
                  deleteBook(deleteConfirmId);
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
              {modalMode === 'create' ? 'Tambah Nominasi Buku Baru' : 'Edit Nominasi Buku'}
            </h2>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Judul Buku *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Nama Penulis *</label>
                  <input
                    type="text"
                    required
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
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
                    {BOOK_CATEGORIES.filter(c => c !== 'All Categories').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Penerbit</label>
                  <input
                    type="text"
                    value={form.publisher}
                    onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tahun Terbit</label>
                  <input
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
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
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Rating Kurator</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">URL Cover Buku (Unsplash / Web)</label>
                <input
                  type="text"
                  value={form.coverUrl}
                  onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Sinopsis & Deskripsi</label>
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
                  {modalMode === 'create' ? 'Simpan Buku Baru' : 'Perbarui Data Buku'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
