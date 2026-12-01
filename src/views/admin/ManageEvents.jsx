import React, { useState } from 'react';
import {
  Calendar,
  Plus,
  Edit,
  Trash2,
  X,
  CheckCircle2,
  Clock,
  Sparkles,
  MapPin,
  AlertCircle
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function ManageEvents() {
  const { events, addEvent, updateEvent, deleteEvent } = useStorage();
  
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | null
  const [editingEvent, setEditingEvent] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const initialForm = {
    title: '',
    edition: '2026 Edition',
    tagline: 'Honoring Creative Mastery',
    status: 'Active',
    votingStartDate: '2026-10-01T00:00:00Z',
    votingEndDate: '2026-12-31T23:59:59Z',
    galaDate: '2027-01-15T19:00:00Z',
    venue: 'Royal Symphony Hall & Digital Broadcast',
    description: '',
    bannerUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80',
  };

  const [form, setForm] = useState(initialForm);

  const openCreateModal = () => {
    setForm(initialForm);
    setEditingEvent(null);
    setModalMode('create');
  };

  const openEditModal = (evt) => {
    setEditingEvent(evt);
    setForm({
      title: evt.title,
      edition: evt.edition,
      tagline: evt.tagline,
      status: evt.status,
      votingStartDate: evt.votingStartDate,
      votingEndDate: evt.votingEndDate,
      galaDate: evt.galaDate,
      venue: evt.venue,
      description: evt.description,
      bannerUrl: evt.bannerUrl,
    });
    setModalMode('edit');
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (modalMode === 'create') {
      addEvent(form);
    } else if (modalMode === 'edit' && editingEvent) {
      updateEvent(editingEvent.id, form);
    }
    setModalMode(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block mb-1">
            Program & Musim Penghargaan
          </span>
          <h1 className="font-serif text-3xl font-bold text-white">
            Manage Events & Musim Voting
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Atur kalender voting, jadwal malam penganugerahan gala, dan status aktivasi musim penghargaan.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Event Baru</span>
        </button>
      </div>

      {/* Events Table / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((evt) => (
          <div
            key={evt.id}
            className="rounded-2xl bg-slate-900/60 border border-white/10 overflow-hidden flex flex-col justify-between shadow-xl"
          >
            <div>
              {/* Event Banner */}
              <div className="relative h-44 w-full bg-slate-950">
                <img
                  src={evt.bannerUrl}
                  alt={evt.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                <div className="absolute top-3 right-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border backdrop-blur-md ${
                      evt.status === 'Active'
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : evt.status === 'Upcoming'
                        ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                        : 'bg-slate-700/50 text-slate-400 border-white/10'
                    }`}
                  >
                    {evt.status}
                  </span>
                </div>
                <div className="absolute bottom-3 left-4 right-4">
                  <span className="text-[11px] font-semibold text-gold-400 uppercase tracking-widest block">
                    {evt.edition}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-white leading-tight">
                    {evt.title}
                  </h3>
                </div>
              </div>

              {/* Event Body Info */}
              <div className="p-5 space-y-3 text-xs">
                <p className="text-slate-300 italic">
                  "{evt.tagline}"
                </p>
                <p className="text-slate-400 leading-relaxed line-clamp-2">
                  {evt.description}
                </p>

                <div className="pt-2 border-t border-white/10 space-y-1.5 text-slate-400">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <span>
                      Voting Ditutup: <strong className="text-slate-200">{new Date(evt.votingEndDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <span>Venue: {evt.venue}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="p-4 bg-slate-950/60 border-t border-white/10 flex items-center justify-end gap-2">
              <button
                onClick={() => openEditModal(evt)}
                className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Edit className="w-3.5 h-3.5 text-amber-400" />
                <span>Edit Event</span>
              </button>
              {events.length > 1 && (
                <button
                  onClick={() => setDeleteConfirmId(evt.id)}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              )}
            </div>

          </div>
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-rose-500/40 p-6 text-slate-100 space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertCircle className="w-6 h-6" />
              <h4 className="font-serif text-lg font-bold">Hapus Event Ini?</h4>
            </div>
            <p className="text-xs text-slate-300">
              Apakah Anda yakin ingin menghapus event ini? Tindakan ini tidak dapat dibatalkan.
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
                  deleteEvent(deleteConfirmId);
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

      {/* CREATE / EDIT MODAL */}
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
              {modalMode === 'create' ? 'Tambah Event Penghargaan Baru' : 'Edit Data Event'}
            </h2>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Judul Event *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Contoh: Eloria Grand Annual Awards 2026"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Edisi / Subtitle</label>
                  <input
                    type="text"
                    value={form.edition}
                    onChange={(e) => setForm({ ...form, edition: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Status Event</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Active">Active (Voting Dibuka)</option>
                    <option value="Upcoming">Upcoming (Akan Datang)</option>
                    <option value="Closed">Closed (Ditutup)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Tagline Event</label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Batas Akhir Voting (ISO/Date)</label>
                  <input
                    type="text"
                    value={form.votingEndDate}
                    onChange={(e) => setForm({ ...form, votingEndDate: e.target.value })}
                    placeholder="2026-12-31T23:59:59Z"
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Venue / Lokasi</label>
                  <input
                    type="text"
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">URL Gambar Banner</label>
                <input
                  type="text"
                  value={form.bannerUrl}
                  onChange={(e) => setForm({ ...form, bannerUrl: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Deskripsi Lengkap</label>
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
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
                  {modalMode === 'create' ? 'Simpan Event Baru' : 'Perbarui Event'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
