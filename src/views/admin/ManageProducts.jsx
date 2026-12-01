import React, { useState } from 'react';
import {
  ShoppingBag,
  Coins,
  Plus,
  Edit,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function ManageProducts() {
  const { packages, addPackage, updatePackage, deletePackage } = useStorage();
  
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | null
  const [editingPkg, setEditingPkg] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const initialForm = {
    name: '',
    ballots: 50,
    bonusBallots: 5,
    price: 100000,
    originalPrice: 125000,
    tag: 'Standard',
    isPopular: false,
    description: 'Paket ballot resmi untuk mendukung karya pilihan.',
    perksString: 'Official VOTERA Ballots, Live Verification, Supporter Ribbon',
  };

  const [form, setForm] = useState(initialForm);

  const openCreateModal = () => {
    setForm(initialForm);
    setEditingPkg(null);
    setModalMode('create');
  };

  const openEditModal = (pkg) => {
    setEditingPkg(pkg);
    setForm({
      name: pkg.name,
      ballots: pkg.ballots,
      bonusBallots: pkg.bonusBallots || 0,
      price: pkg.price,
      originalPrice: pkg.originalPrice || pkg.price,
      tag: pkg.tag || '',
      isPopular: !!pkg.isPopular,
      description: pkg.description || '',
      perksString: (pkg.perks || []).join(', '),
    });
    setModalMode('edit');
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const pkgPayload = {
      ...form,
      perks: form.perksString.split(',').map(s => s.trim()).filter(Boolean),
    };
    delete pkgPayload.perksString;

    if (modalMode === 'create') {
      addPackage(pkgPayload);
    } else if (modalMode === 'edit' && editingPkg) {
      updatePackage(editingPkg.id, pkgPayload);
    }
    setModalMode(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block mb-1">
            Monetisasi & Hak Suara Pemilih
          </span>
          <h1 className="font-serif text-3xl font-bold text-white">
            Manage Products & Paket Ballot
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Atur konfigurasi kuota hak suara (ballot), harga rupiah, bonus ballot, dan paket promosi toko.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Paket Baru</span>
        </button>
      </div>

      {/* Packages Table */}
      <div className="rounded-2xl border border-white/10 bg-slate-900/50 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-4">Nama Paket</th>
                <th className="p-4">Hak Suara Utama</th>
                <th className="p-4">Bonus Ballot</th>
                <th className="p-4">Total Suara</th>
                <th className="p-4">Harga (IDR)</th>
                <th className="p-4">Tag Promo</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {packages.map((pkg) => {
                const total = pkg.ballots + (pkg.bonusBallots || 0);
                return (
                  <tr key={pkg.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4">
                      <div className="font-serif font-bold text-white text-sm">
                        {pkg.name}
                      </div>
                      <div className="text-slate-400 text-[11px] line-clamp-1 max-w-xs">
                        {pkg.description}
                      </div>
                    </td>
                    <td className="p-4 text-slate-300 font-medium">
                      {pkg.ballots} ballots
                    </td>
                    <td className="p-4">
                      {pkg.bonusBallots > 0 ? (
                        <span className="text-emerald-400 font-bold">
                          +{pkg.bonusBallots} bonus
                        </span>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>
                    <td className="p-4 font-serif font-bold text-gold-400 text-sm">
                      {total} Ballots
                    </td>
                    <td className="p-4 font-serif font-bold text-white">
                      Rp {pkg.price.toLocaleString('id-ID')}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        pkg.isPopular
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-white/5 text-slate-400'
                      }`}>
                        {pkg.tag}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEditModal(pkg)}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 transition-colors"
                          title="Edit Paket"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {packages.length > 1 && (
                          <button
                            onClick={() => setDeleteConfirmId(pkg.id)}
                            className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                            title="Hapus Paket"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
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
              <h4 className="font-serif text-lg font-bold">Hapus Paket Ini?</h4>
            </div>
            <p className="text-xs text-slate-300">
              Paket ini tidak akan muncul lagi di toko pembelian ballot.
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
                  deletePackage(deleteConfirmId);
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
          <div className="relative w-full max-w-lg rounded-3xl bg-[#0B1120] border border-amber-500/40 p-6 sm:p-8 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
            
            <button
              onClick={() => setModalMode(null)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-serif text-2xl font-bold text-white mb-6">
              {modalMode === 'create' ? 'Tambah Paket Ballot Baru' : 'Edit Paket Ballot'}
            </h2>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nama Paket *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Jumlah Ballot Utama *</label>
                  <input
                    type="number"
                    required
                    value={form.ballots}
                    onChange={(e) => setForm({ ...form, ballots: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Bonus Ballot</label>
                  <input
                    type="number"
                    value={form.bonusBallots}
                    onChange={(e) => setForm({ ...form, bonusBallots: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Harga (Rupiah) *</label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tag Promosi</label>
                  <input
                    type="text"
                    value={form.tag}
                    onChange={(e) => setForm({ ...form, tag: e.target.value })}
                    placeholder="Contoh: Most Popular"
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Deskripsi Singkat</label>
                <textarea
                  rows="2"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Fasilitas / Perks (Pisahkan dengan koma)</label>
                <input
                  type="text"
                  value={form.perksString}
                  onChange={(e) => setForm({ ...form, perksString: e.target.value })}
                  placeholder="Official VOTERA Ballots, Live Verification, Badge"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPopular}
                    onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <span>Tandai sebagai Paket Unggulan (Paling Banyak Dipilih)</span>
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
                  Simpan Paket
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
