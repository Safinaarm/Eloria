import React, { useState, useMemo } from 'react';
import {
  Receipt,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  X,
  CreditCard,
  Building2,
  QrCode,
  ShieldCheck,
  Filter
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function ManageTransactions() {
  const { transactions, updateTransactionStatus } = useStorage();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [inspectTxn, setInspectTxn] = useState(null);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchSearch =
        t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.packageName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [transactions, statusFilter, searchQuery]);

  const completedTransactions = transactions.filter(t => t.status === 'Completed');
  const totalRevenue = completedTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);
  const totalBallotsSold = completedTransactions.reduce((sum, t) => sum + (t.ballots || 0), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block mb-1">
            Audit Keuangan & Pembelian Hak Suara
          </span>
          <h1 className="font-serif text-3xl font-bold text-white">
            Manage Transactions & Verifikasi
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Pantau seluruh log transaksi dummy, verifikasi status pembayaran ballot, dan periksa detail struk pembayaran.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-slate-900 border border-white/10 text-right">
            <span className="text-[10px] text-slate-400 block uppercase">Total Omset</span>
            <span className="font-serif font-bold text-amber-400 text-sm">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-white/10 text-right">
            <span className="text-[10px] text-slate-400 block uppercase">Ballots Terjual</span>
            <span className="font-serif font-bold text-gold-400 text-sm">
              +{totalBallotsSold} votes
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari ID transaksi, nama pembeli, email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {['All', 'Completed', 'Pending', 'Failed'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                statusFilter === st
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {st === 'All' ? 'Semua Status' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-2xl border border-white/10 bg-slate-900/50 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-4">Invoice ID</th>
                <th className="p-4">Pembeli</th>
                <th className="p-4">Paket & Ballots</th>
                <th className="p-4">Nominal Tagihan</th>
                <th className="p-4">Metode Bayar</th>
                <th className="p-4">Status & Verifikasi</th>
                <th className="p-4">Waktu Transaksi</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4 font-mono font-bold text-amber-400">
                    {tx.id}
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-white">{tx.userName}</div>
                    <div className="text-[11px] text-slate-400">{tx.userEmail}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-medium text-slate-200">{tx.packageName}</div>
                    <div className="text-emerald-400 font-bold text-[11px]">+{tx.ballots} ballots</div>
                  </td>
                  <td className="p-4 font-serif font-bold text-white text-sm">
                    Rp {tx.amount.toLocaleString('id-ID')}
                  </td>
                  <td className="p-4 text-slate-300">
                    {tx.paymentMethod}
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => {
                        const nextStatus = tx.status === 'Completed' ? 'Pending' : 'Completed';
                        updateTransactionStatus(tx.id, nextStatus);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                        tx.status === 'Completed'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                          : tx.status === 'Failed'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
                      }`}
                      title="Klik untuk mengubah status verifikasi"
                    >
                      {tx.status === 'Completed' ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Terverifikasi</span>
                        </>
                      ) : tx.status === 'Failed' ? (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Gagal</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3.5 h-3.5" />
                          <span>Pending (Verifikasi?)</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="p-4 text-slate-400">
                    {new Date(tx.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setInspectTxn(tx)}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      title="Lihat Invoice Lengkap"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* INSPECT TRANSACTION MODAL */}
      {inspectTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl bg-[#0B1120] border border-amber-500/40 p-6 sm:p-8 shadow-2xl text-slate-100">
            <button
              onClick={() => setInspectTxn(null)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-1">
              <Receipt className="w-4 h-4" />
              <span>Detail Faktur Pembelian</span>
            </div>
            
            <h3 className="font-serif text-2xl font-bold text-white mb-6">
              Invoice #{inspectTxn.id}
            </h3>

            <div className="p-5 rounded-2xl bg-slate-950 border border-white/10 space-y-3 text-xs mb-6">
              <div className="flex justify-between pb-2 border-b border-white/10">
                <span className="text-slate-400">Status Pembayaran:</span>
                <span className="font-bold text-emerald-400">{inspectTxn.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Nama Pembeli:</span>
                <span className="font-medium text-white">{inspectTxn.userName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Email:</span>
                <span className="font-medium text-slate-300">{inspectTxn.userEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Paket Ballot:</span>
                <span className="font-medium text-white">{inspectTxn.packageName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Jumlah Ballot:</span>
                <span className="font-bold text-gold-400">+{inspectTxn.ballots} votes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Metode Bayar:</span>
                <span className="font-medium text-slate-300">{inspectTxn.paymentMethod}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10 font-serif text-base">
                <span className="text-slate-200">Total Nominal:</span>
                <span className="font-bold text-gold-400">
                  Rp {inspectTxn.amount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  const nextStatus = inspectTxn.status === 'Completed' ? 'Pending' : 'Completed';
                  updateTransactionStatus(inspectTxn.id, nextStatus);
                  setInspectTxn({ ...inspectTxn, status: nextStatus });
                }}
                className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase"
              >
                Ganti Status ({inspectTxn.status === 'Completed' ? 'Pending' : 'Completed'})
              </button>
              <button
                onClick={() => setInspectTxn(null)}
                className="px-4 py-3 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs"
              >
                Tutup
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
