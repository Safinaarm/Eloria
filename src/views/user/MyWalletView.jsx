import React, { useState } from 'react';
import {
  Wallet,
  History,
  Vote,
  ShoppingBag,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  LogIn
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function MyWalletView({ onNavigate }) {
  const { currentUser, transactions, votesLog, isLoggedIn, openAuthModal } = useStorage();
  const [activeTab, setActiveTab] = useState('transactions'); // 'transactions' or 'votes'

  // If user is guest
  if (!isLoggedIn || !currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center mx-auto text-gold-500 shadow-lg">
          <Wallet className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold dark:text-white text-slate-900">
          My Wallet &amp; Hak Suara
        </h2>
        <p className="text-xs sm:text-sm dark:text-slate-400 text-slate-600 max-w-md mx-auto">
          Silakan masuk atau buat akun pemilih untuk melihat saldo ballot, histori pembelian, dan jejak suara yang telah Anda berikan.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-gold-500 to-amber-600 text-slate-950 shadow-lg shadow-gold-500/20 hover:scale-105 transition-all inline-flex items-center gap-2"
        >
          <LogIn className="w-4 h-4" />
          <span>Masuk ke Akun Anda</span>
        </button>
      </div>
    );
  }

  // Filter current user transactions & votes
  const userTransactions = transactions.filter((t) => t.userId === currentUser.id);
  const userVotesLog = votesLog.filter((v) => v.userId === currentUser.id);

  // Stats calculation (only Completed transactions count toward purchased ballots)
  const completedTransactions = userTransactions.filter((t) => t.status === 'Completed');
  const totalBallotsPurchased = completedTransactions.reduce((sum, t) => sum + (t.ballots || 0), 0);
  const totalBallotsSpent = userVotesLog.reduce((sum, v) => sum + (v.ballots || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
      {/* Compact Header Bar */}
      <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden p-4 sm:p-7 border transition-all duration-300 dark:bg-gradient-to-r dark:from-[#1B2845] dark:via-[#203054] dark:to-[#17223B] bg-gradient-to-r from-amber-50 via-white to-amber-50/50 dark:border-white/15 border-slate-200 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gold-500/15 border border-gold-500/25 text-gold-600 dark:text-gold-300 text-[10px] font-bold uppercase tracking-wider">
              <Wallet className="w-3 h-3 text-gold-500" />
              <span>VOTERA Digital Passport</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold dark:text-white text-slate-900 leading-tight">
              My Wallet &amp; Hak Suara
            </h1>
            <p className="text-xs sm:text-sm dark:text-slate-300 text-slate-600 max-w-xl">
              Pantau saldo hak suara, riwayat pembelian paket, dan jejak alokasi voting Anda.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="px-4 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md active:scale-95"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Beli Ballot</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('books')}
              className="px-4 py-2.5 sm:py-3 rounded-xl border dark:bg-[#131D35] bg-white dark:border-white/15 border-slate-300 dark:text-slate-200 text-slate-700 text-xs font-semibold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 hover:border-gold-500"
            >
              <Vote className="w-3.5 h-3.5 text-gold-500" />
              <span>Vote Karya</span>
            </button>
          </div>
        </div>
      </div>

      {/* Compact Main Wallet Balance & Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Compact Main Balance Card */}
        <div className="lg:col-span-5 relative rounded-2xl p-4 sm:p-6 border border-gold-500/70 shadow-xl gold-glow overflow-hidden flex flex-col justify-between dark:bg-gradient-to-br dark:from-[#223257] dark:via-[#1B2845] dark:to-[#141E33] bg-gradient-to-br from-white via-amber-50/50 to-white">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-10 h-10 rounded-xl object-cover border border-gold-500 flex-shrink-0"
              />
              <div className="min-w-0">
                <h2 className="font-serif font-bold dark:text-white text-slate-900 text-sm truncate">
                  {currentUser.name}
                </h2>
                <span className="text-[11px] text-gold-500 font-semibold block truncate">
                  {currentUser.membership}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded dark:bg-[#131D35] bg-slate-100 border dark:border-white/10 border-slate-200 dark:text-slate-300 text-slate-600 flex-shrink-0">
              {currentUser.id}
            </span>
          </div>

          <div className="flex items-end justify-between gap-3 py-2 border-y dark:border-white/10 border-slate-200/80">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-semibold">
                Saldo Hak Suara Aktif
              </span>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="font-serif text-3xl sm:text-4xl font-black text-gold-500">
                  {(currentUser.ballotBalance || 0).toLocaleString('id-ID')}
                </span>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Ballots
                </span>
              </div>
            </div>

            <span className="font-bold text-emerald-500 text-[11px] inline-flex items-center gap-1 pb-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Terverifikasi</span>
            </span>
          </div>
        </div>

        {/* Right Side: Compact 2-Col Metrics + Quick Banner */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-3 sm:gap-4">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="p-3.5 sm:p-5 rounded-2xl border dark:bg-[#1B2845]/90 bg-white dark:border-white/15 border-slate-200 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Ballot Dibeli
                </span>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 flex-shrink-0">
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                </div>
              </div>
              <div>
                <div className="font-serif text-xl sm:text-2xl font-bold dark:text-white text-slate-900">
                  {totalBallotsPurchased.toLocaleString('id-ID')}
                </div>
                <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
                  {completedTransactions.length} transaksi sukses
                </p>
              </div>
            </div>

            <div className="p-3.5 sm:p-5 rounded-2xl border dark:bg-[#1B2845]/90 bg-white dark:border-white/15 border-slate-200 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Suara Terpakai
                </span>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gold-500/15 border border-gold-500/30 flex items-center justify-center text-gold-500 flex-shrink-0">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </div>
              <div>
                <div className="font-serif text-xl sm:text-2xl font-bold dark:text-white text-slate-900">
                  {totalBallotsSpent.toLocaleString('id-ID')}
                </div>
                <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
                  {userVotesLog.length} alokasi voting
                </p>
              </div>
            </div>
          </div>

          {/* Compact Audit Info Bar */}
          <div className="p-3.5 sm:p-4 rounded-2xl border dark:bg-[#16213B] bg-amber-50/50 dark:border-white/10 border-amber-200 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <Clock className="w-4 h-4 text-gold-500 flex-shrink-0" />
              <span className="text-slate-500 dark:text-slate-300 truncate">
                Semua transaksi &amp; alokasi suara tercatat real-time.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('leaderboard')}
              className="text-gold-500 hover:underline font-bold flex-shrink-0 whitespace-nowrap"
            >
              Lihat Hasil &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Tabs: Riwayat Transaksi vs Jejak Voting */}
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:inline-flex items-center gap-2 border-b dark:border-white/10 border-slate-200 pb-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('transactions')}
            className={`flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'transactions'
                ? 'bg-gold-500/20 text-gold-500 dark:text-gold-300 border border-gold-500/40 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">Pembelian ({userTransactions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('votes')}
            className={`flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'votes'
                ? 'bg-gold-500/20 text-gold-500 dark:text-gold-300 border border-gold-500/40 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            <Vote className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">Jejak Voting ({userVotesLog.length})</span>
          </button>
        </div>

        {/* Tab 1: Transactions */}
        {activeTab === 'transactions' && (
          <div className="rounded-2xl border dark:bg-[#1B2845]/80 bg-white dark:border-white/15 border-slate-200 overflow-hidden shadow-md">
            {userTransactions.length === 0 ? (
              <div className="p-8 sm:p-10 text-center text-slate-400 space-y-2">
                <History className="w-7 h-7 mx-auto text-slate-500" />
                <p className="text-sm font-semibold">Belum Ada Transaksi Pembelian</p>
                <p className="text-xs text-slate-500">Anda belum pernah melakukan top up paket ballot.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="mt-2 px-4 py-2 rounded-xl bg-gold-500 text-slate-950 font-bold text-xs"
                >
                  Beli Ballot Sekarang
                </button>
              </div>
            ) : (
              <>
                {/* Mobile Card List (< sm) */}
                <div className="sm:hidden divide-y dark:divide-white/10 divide-slate-100">
                  {userTransactions.map((txn) => (
                    <div key={txn.id} className="p-3.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-gold-500">{txn.id}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            txn.status === 'Completed'
                              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                              : txn.status === 'Failed'
                              ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                              : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                          }`}
                        >
                          {txn.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold dark:text-white text-slate-900 truncate">
                          {txn.packageName}
                        </span>
                        <span className="font-serif font-bold dark:text-white text-slate-900 flex-shrink-0">
                          Rp {txn.amount.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>{txn.paymentMethod}</span>
                        <span className="text-emerald-500 font-bold">
                          {txn.ballots > 0 ? `+${txn.ballots} Ballots` : '0 Ballots'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table (>= sm) */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="dark:bg-[#131D35] bg-slate-50 text-slate-400 uppercase text-[10px] tracking-wider border-b dark:border-white/10 border-slate-200">
                      <tr>
                        <th className="p-3.5">ID Transaksi</th>
                        <th className="p-3.5">Paket Ballot</th>
                        <th className="p-3.5">Ballot Diterima</th>
                        <th className="p-3.5">Metode Bayar</th>
                        <th className="p-3.5">Nominal</th>
                        <th className="p-3.5">Waktu</th>
                        <th className="p-3.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y dark:divide-white/5 divide-slate-100 dark:text-slate-300 text-slate-700">
                      {userTransactions.map((txn) => (
                        <tr key={txn.id} className="dark:hover:bg-white/5 hover:bg-slate-50 transition-colors">
                          <td className="p-3.5 font-mono text-[11px] text-gold-500 font-bold">{txn.id}</td>
                          <td className="p-3.5 font-semibold dark:text-white text-slate-900">{txn.packageName}</td>
                          <td className="p-3.5 font-bold text-emerald-500">
                            {txn.ballots > 0 ? `+${txn.ballots} Ballots` : '0 Ballots'}
                          </td>
                          <td className="p-3.5 text-slate-400">{txn.paymentMethod}</td>
                          <td className="p-3.5 font-serif font-bold dark:text-white text-slate-900">
                            Rp {txn.amount.toLocaleString('id-ID')}
                          </td>
                          <td className="p-3.5 text-slate-400 text-[11px]">
                            {new Date(txn.createdAt).toLocaleString('id-ID')}
                          </td>
                          <td className="p-3.5 text-right">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                txn.status === 'Completed'
                                  ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                  : txn.status === 'Failed'
                                  ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                                  : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                              }`}
                            >
                              {txn.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* Tab 2: Votes Log */}
        {activeTab === 'votes' && (
          <div className="rounded-2xl border dark:bg-[#1B2845]/80 bg-white dark:border-white/15 border-slate-200 overflow-hidden shadow-md">
            {userVotesLog.length === 0 ? (
              <div className="p-8 sm:p-10 text-center text-slate-400 space-y-2">
                <Vote className="w-7 h-7 mx-auto text-slate-500" />
                <p className="text-sm font-semibold">Belum Ada Suara yang Diberikan</p>
                <p className="text-xs text-slate-500">Pilih karya buku atau musik favorit Anda dan berikan ballot.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('books')}
                  className="mt-2 px-4 py-2 rounded-xl bg-gold-500 text-slate-950 font-bold text-xs"
                >
                  Jelajahi Nominasi
                </button>
              </div>
            ) : (
              <>
                {/* Mobile Card List (< sm) */}
                <div className="sm:hidden divide-y dark:divide-white/10 divide-slate-100">
                  {userVotesLog.map((log) => (
                    <div key={log.id} className="p-3.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            log.type === 'book' ? 'bg-amber-500/15 text-amber-500' : 'bg-purple-500/15 text-purple-400'
                          }`}
                        >
                          {log.type === 'book' ? 'Buku' : 'Musik'}
                        </span>
                        <span className="font-bold text-gold-500">{log.ballots} Ballots</span>
                      </div>
                      <div className="font-bold dark:text-white text-slate-900 truncate">{log.nomineeTitle}</div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="truncate">{log.category}</span>
                        <span className="flex-shrink-0">{new Date(log.timestamp).toLocaleDateString('id-ID')}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table (>= sm) */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="dark:bg-[#131D35] bg-slate-50 text-slate-400 uppercase text-[10px] tracking-wider border-b dark:border-white/10 border-slate-200">
                      <tr>
                        <th className="p-3.5">Karya Nominasi</th>
                        <th className="p-3.5">Kategori</th>
                        <th className="p-3.5">Jenis</th>
                        <th className="p-3.5">Ballot Digunakan</th>
                        <th className="p-3.5 text-right">Waktu Alokasi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y dark:divide-white/5 divide-slate-100 dark:text-slate-300 text-slate-700">
                      {userVotesLog.map((log) => (
                        <tr key={log.id} className="dark:hover:bg-white/5 hover:bg-slate-50 transition-colors">
                          <td className="p-3.5 font-bold dark:text-white text-slate-900">{log.nomineeTitle}</td>
                          <td className="p-3.5 text-slate-400">{log.category}</td>
                          <td className="p-3.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                log.type === 'book' ? 'bg-amber-500/10 text-amber-500' : 'bg-purple-500/10 text-purple-500'
                              }`}
                            >
                              {log.type === 'book' ? 'Buku' : 'Musik'}
                            </span>
                          </td>
                          <td className="p-3.5 font-bold text-gold-500">{log.ballots} Ballots</td>
                          <td className="p-3.5 text-right text-slate-400 text-[11px]">
                            {new Date(log.timestamp).toLocaleString('id-ID')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
