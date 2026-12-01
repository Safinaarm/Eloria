import React from 'react';
import {
  Users,
  Vote,
  Receipt,
  DollarSign,
  TrendingUp,
  BookOpen,
  Music,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function AdminDashboard({ onNavigateTab }) {
  const { users, books, music, transactions, votesLog } = useStorage();

  // Metrics
  const totalUsers = users.length;
  const totalVotes = [...books, ...music].reduce((sum, item) => sum + (item.votesCount || 0), 0);
  const completedTransactions = transactions.filter(t => t.status === 'Completed');
  const totalTxnCount = transactions.length;
  const totalRevenue = completedTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);

  // Top performers
  const topBook = [...books].sort((a, b) => b.votesCount - a.votesCount)[0];
  const topMusic = [...music].sort((a, b) => b.votesCount - a.votesCount)[0];

  // Recent 4 transactions
  const recentTransactions = transactions.slice(0, 4);

  // Recent 4 votes
  const recentVotes = votesLog.slice(0, 4);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block mb-1">
            Executive Control Center
          </span>
          <h1 className="font-serif text-3xl font-bold text-white">
            Admin Dashboard & Statistik
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Ringkasan data voting waktu nyata, aktivitas keuangan dummy, dan integritas partisipasi pemilih.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab('tables')}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold shadow-md shadow-amber-500/20 transition-all"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Lihat Tabel Database</span>
          </button>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            VOTERA Engine: Active
          </span>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Users */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Pengguna</span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-3xl font-bold text-white">
            {totalUsers}
          </div>
          <p className="text-[11px] text-slate-400">
            {users.filter(u => u.role === 'user').length} akun pemilih terdaftar aktif
          </p>
        </div>

        {/* Card 2: Total Votes */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Suara Masuk</span>
            <div className="p-2 rounded-lg bg-gold-500/10 text-gold-400">
              <Vote className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-3xl font-bold text-gold-400">
            {totalVotes.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400">
            Akumulasi ballot buku & musik
          </p>
        </div>

        {/* Card 3: Total Transactions */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Transaksi</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-3xl font-bold text-white">
            {totalTxnCount}
          </div>
          <p className="text-[11px] text-emerald-400 font-semibold">
            {completedTransactions.length} transaksi terverifikasi berhasil
          </p>
        </div>

        {/* Card 4: Total Revenue Dummy */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Pendapatan Dummy</span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-2xl font-bold text-amber-400">
            Rp {totalRevenue.toLocaleString('id-ID')}
          </div>
          <p className="text-[11px] text-slate-400">
            Simulasi omset penjualan paket ballot
          </p>
        </div>

      </div>

      {/* Top Performers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Top Book */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-gold-400 uppercase tracking-wider">
              <BookOpen className="w-4 h-4" />
              <span>Kandidat Buku Teratas</span>
            </div>
            <button
              onClick={() => onNavigateTab('books')}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
            >
              <span>Kelola Buku</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {topBook && (
            <div className="flex gap-4 p-3 rounded-xl bg-slate-950/80 border border-white/5 items-center">
              <img
                src={topBook.coverUrl}
                alt={topBook.title}
                className="w-14 h-20 object-cover rounded-md border border-white/10"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[10px] text-gold-400 font-bold uppercase">{topBook.category}</span>
                <h4 className="font-serif font-bold text-white text-sm truncate">{topBook.title}</h4>
                <p className="text-xs text-slate-400 truncate">Penulis: {topBook.author}</p>
                <div className="text-xs text-gold-400 font-bold mt-1">
                  {topBook.votesCount.toLocaleString()} votes
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Top Music */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-400 uppercase tracking-wider">
              <Music className="w-4 h-4" />
              <span>Kandidat Musik Teratas</span>
            </div>
            <button
              onClick={() => onNavigateTab('music')}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
            >
              <span>Kelola Musik</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {topMusic && (
            <div className="flex gap-4 p-3 rounded-xl bg-slate-950/80 border border-white/5 items-center">
              <img
                src={topMusic.coverUrl}
                alt={topMusic.title}
                className="w-14 h-14 object-cover rounded-md border border-white/10"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[10px] text-blue-400 font-bold uppercase">{topMusic.category}</span>
                <h4 className="font-serif font-bold text-white text-sm truncate">{topMusic.title}</h4>
                <p className="text-xs text-slate-400 truncate">Artis: {topMusic.artist}</p>
                <div className="text-xs text-gold-400 font-bold mt-1">
                  {topMusic.votesCount.toLocaleString()} votes
                </div>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Recent Activity Sections (Transactions & Votes Audit) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Transactions Table */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-white">
              Transaksi Terkini
            </h3>
            <button
              onClick={() => onNavigateTab('transactions')}
              className="text-xs text-amber-400 hover:underline font-semibold"
            >
              Lihat Semua Transaksi &rarr;
            </button>
          </div>

          <div className="divide-y divide-white/5">
            {recentTransactions.map((tx) => (
              <div key={tx.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-medium text-white flex items-center gap-1.5">
                    <span>{tx.userName}</span>
                    <span className="text-[10px] text-slate-500 font-mono">({tx.id})</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {tx.packageName} • {tx.paymentMethod}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gold-400">
                    Rp {tx.amount.toLocaleString('id-ID')}
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold">
                    +{tx.ballots} ballots
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Votes Log */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-white">
              Aktivitas Voting Terakhir
            </h3>
            <button
              onClick={() => onNavigateTab('votes')}
              className="text-xs text-amber-400 hover:underline font-semibold"
            >
              Lihat Semua Log Suara &rarr;
            </button>
          </div>

          <div className="divide-y divide-white/5">
            {recentVotes.map((v) => (
              <div key={v.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-medium text-white">
                    {v.userName}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Untuk: <span className="text-gold-300 font-serif">{v.nomineeTitle}</span> ({v.category})
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 rounded-full bg-gold-500/10 text-gold-400 border border-gold-500/20 text-[11px] font-bold">
                    {v.ballots} votes
                  </span>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {new Date(v.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
