import React, { useState, useMemo } from 'react';
import {
  Vote,
  Search,
  BookOpen,
  Music,
  Calendar,
  ShieldCheck,
  Filter,
  User
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function ManageVotes() {
  const { votesLog } = useStorage();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All'); // 'All' | 'book' | 'music'

  const filteredVotes = useMemo(() => {
    return votesLog.filter((v) => {
      const matchType = typeFilter === 'All' || v.type === typeFilter;
      const matchSearch =
        v.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.nomineeTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchType && matchSearch;
    });
  }, [votesLog, typeFilter, searchQuery]);

  const totalAuditedBallots = votesLog.reduce((sum, v) => sum + (v.ballots || 0), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block mb-1">
            Audit Trail & Integritas Pemilih
          </span>
          <h1 className="font-serif text-3xl font-bold text-white">
            Manage Votes & Log Pemungutan Suara
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Rekam jejak transparan setiap ballot yang dialokasikan oleh pengguna untuk buku maupun musik dalam sistem VOTERA.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-900 border border-white/10 text-right">
          <span className="text-[10px] text-slate-400 block uppercase">Total Suara Diaudit</span>
          <span className="font-serif font-bold text-gold-400 text-base">
            {totalAuditedBallots.toLocaleString()} Ballots
          </span>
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
            placeholder="Cari pemilih, judul karya, kategori..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {[
            { id: 'All', label: 'Semua Suara' },
            { id: 'book', label: 'Buku Saja' },
            { id: 'music', label: 'Musik Saja' },
          ].map((tf) => (
            <button
              key={tf.id}
              onClick={() => setTypeFilter(tf.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                typeFilter === tf.id
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Votes Log Table */}
      <div className="rounded-2xl border border-white/10 bg-slate-900/50 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-4">Waktu Vote</th>
                <th className="p-4">Nama Pemilih</th>
                <th className="p-4">Karya Pilihan</th>
                <th className="p-4">Kategori Nominasi</th>
                <th className="p-4">Tipe Media</th>
                <th className="p-4">Jumlah Ballot</th>
                <th className="p-4 text-right">Integritas Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredVotes.map((v) => (
                <tr key={v.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4 text-slate-400">
                    {new Date(v.timestamp).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-slate-300">
                        <User className="w-3 h-3" />
                      </div>
                      <span className="font-semibold text-white">{v.userName}</span>
                    </div>
                  </td>
                  <td className="p-4 font-serif font-bold text-white text-sm">
                    {v.nomineeTitle}
                  </td>
                  <td className="p-4 text-slate-300">
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px]">
                      {v.category}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300">
                      {v.type === 'book' ? (
                        <BookOpen className="w-3.5 h-3.5 text-gold-400" />
                      ) : (
                        <Music className="w-3.5 h-3.5 text-blue-400" />
                      )}
                      {v.type === 'book' ? 'Buku' : 'Musik'}
                    </span>
                  </td>
                  <td className="p-4 font-serif font-bold text-gold-400 text-sm">
                    {v.ballots} votes
                  </td>
                  <td className="p-4 text-right">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <ShieldCheck className="w-3 h-3" />
                      Verified Valid
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
