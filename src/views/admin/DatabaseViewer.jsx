import React, { useState, useEffect } from 'react';
import {
  Database,
  Table,
  Layers,
  Search,
  RefreshCw,
  Download,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  FolderOpen,
  HelpCircle,
  FileCode2,
  HardDrive,
  Users,
  BookOpen,
  Music,
  Calendar,
  ShoppingBag,
  Receipt,
  Vote,
  ShieldCheck,
  ChevronRight,
  Eye,
  Info,
  Star
} from 'lucide-react';
import { cloudDatabase } from '../../utils/cloudDatabase';
import { useStorage } from '../../context/StorageContext';

export default function DatabaseViewer() {
  const { books, music, events, packages, users, transactions, votesLog, ratings, notify } = useStorage();

  const [dbStatus, setDbStatus] = useState({ connected: false, checking: true });
  const [tablesSummary, setTablesSummary] = useState([]);
  const [selectedTable, setSelectedTable] = useState('books');
  const [tableData, setTableData] = useState({ columns: [], rows: [] });
  const [tableSearch, setTableSearch] = useState('');
  const [isLoadingRows, setIsLoadingRows] = useState(false);

  // Table Metadata & Icons
  const TABLE_META = {
    roles: { label: 'Tabel Roles', icon: ShieldCheck, color: 'text-purple-400', desc: 'Hak akses pengguna (Admin & User)' },
    users: { label: 'Tabel Users', icon: Users, color: 'text-blue-400', desc: 'Data akun voter dan administrator' },
    books: { label: 'Tabel Books', icon: BookOpen, color: 'text-amber-400', desc: 'Karya sastra dan nominasi buku' },
    music: { label: 'Tabel Music', icon: Music, color: 'text-rose-400', desc: 'Karya musik, album, dan audio' },
    events: { label: 'Tabel Events', icon: Calendar, color: 'text-emerald-400', desc: 'Jadwal dan status awards gala' },
    packages: { label: 'Tabel Packages', icon: ShoppingBag, color: 'text-cyan-400', desc: 'Paket pembelian ballot suara' },
    transactions: { label: 'Tabel Transactions', icon: Receipt, color: 'text-amber-300', desc: 'Riwayat transaksi pembelian' },
    votes_log: { label: 'Tabel Votes Log', icon: Vote, color: 'text-gold-400', desc: 'Audit jejak suara para voter' },
    ratings: { label: 'Tabel Ratings', icon: Star, color: 'text-amber-400', desc: 'Penilaian bintang karya oleh user' },
  };

  useEffect(() => {
    loadDatabaseOverview();
  }, []);

  useEffect(() => {
    if (selectedTable) {
      loadSelectedTable(selectedTable);
    }
  }, [selectedTable]);

  const loadDatabaseOverview = async () => {
    setDbStatus(prev => ({ ...prev, checking: true }));
    const conn = await cloudDatabase.checkConnection();
    setDbStatus(conn);

    if (conn.connected) {
      const info = await cloudDatabase.fetchDatabaseTables();
      if (info && info.tables) {
        setTablesSummary(info.tables);
        return;
      }
    }

    // Fallback jika API belum online: tampilkan data dari storage context
    setTablesSummary([
      { tableName: 'roles', count: 2, columns: [{ name: 'id', type: 'INTEGER', pk: true }, { name: 'role_name', type: 'TEXT' }] },
      { tableName: 'users', count: users.length, columns: [{ name: 'id', type: 'TEXT', pk: true }, { name: 'name', type: 'TEXT' }, { name: 'email', type: 'TEXT' }, { name: 'role_id', type: 'INTEGER' }] },
      { tableName: 'books', count: books.length, columns: [{ name: 'id', type: 'TEXT', pk: true }, { name: 'title', type: 'TEXT' }, { name: 'author', type: 'TEXT' }, { name: 'votes_count', type: 'INTEGER' }] },
      { tableName: 'music', count: music.length, columns: [{ name: 'id', type: 'TEXT', pk: true }, { name: 'title', type: 'TEXT' }, { name: 'artist', type: 'TEXT' }, { name: 'votes_count', type: 'INTEGER' }] },
      { tableName: 'events', count: events.length, columns: [{ name: 'id', type: 'TEXT', pk: true }, { name: 'title', type: 'TEXT' }] },
      { tableName: 'packages', count: packages.length, columns: [{ name: 'id', type: 'TEXT', pk: true }, { name: 'name', type: 'TEXT' }, { name: 'price', type: 'INTEGER' }] },
      { tableName: 'transactions', count: transactions.length, columns: [{ name: 'id', type: 'TEXT', pk: true }, { name: 'user_name', type: 'TEXT' }, { name: 'amount', type: 'INTEGER' }] },
      { tableName: 'votes_log', count: votesLog.length, columns: [{ name: 'id', type: 'TEXT', pk: true }, { name: 'nominee_title', type: 'TEXT' }, { name: 'ballots', type: 'INTEGER' }] },
      { tableName: 'ratings', count: ratings.length, columns: [{ name: 'id', type: 'TEXT', pk: true }, { name: 'user_name', type: 'TEXT' }, { name: 'item_id', type: 'TEXT' }, { name: 'score', type: 'INTEGER' }] },
    ]);
  };

  const loadSelectedTable = async (tblName) => {
    setIsLoadingRows(true);
    const data = await cloudDatabase.fetchTableRows(tblName);

    if (data && data.rows) {
      setTableData({
        columns: data.columns || [],
        rows: data.rows || []
      });
    } else {
      // Fallback data dari Local State
      let localRows = [];
      if (tblName === 'roles') localRows = [{ id: 1, role_name: 'admin', description: 'Administrator Resmi' }, { id: 2, role_name: 'user', description: 'Voter Umum' }];
      else if (tblName === 'users') localRows = users;
      else if (tblName === 'books') localRows = books;
      else if (tblName === 'music') localRows = music;
      else if (tblName === 'events') localRows = events;
      else if (tblName === 'packages') localRows = packages;
      else if (tblName === 'transactions') localRows = transactions;
      else if (tblName === 'votes_log') localRows = votesLog;
      else if (tblName === 'ratings') localRows = ratings;

      const firstRow = localRows[0] || {};
      const cols = Object.keys(firstRow).map((k, idx) => ({
        cid: idx,
        name: k,
        type: typeof firstRow[k] === 'number' ? 'INTEGER' : 'TEXT',
        pk: k === 'id'
      }));

      setTableData({
        columns: cols,
        rows: localRows
      });
    }
    setIsLoadingRows(false);
  };

  // Filter baris sesuai input search
  const filteredRows = tableData.rows.filter(row => {
    if (!tableSearch.trim()) return true;
    const term = tableSearch.toLowerCase();
    return Object.values(row).some(val => 
      String(val !== null && val !== undefined ? val : '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      
      {/* Header & Informasi Penyimpanan */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-white/10 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Database className="w-3.5 h-3.5" />
              <span>Database Explorer & Relational Schema</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-white">
              Tabel Database Eloria
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              Seluruh data sistem (Buku, Musik, Pengguna, Event, Paket, Transaksi, dan Suara) tersimpan rapi dalam database relasional SQLite.
            </p>
          </div>

          {/* Status Engine Indicator */}
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-950 border border-white/10 text-xs">
              <span className={`w-2.5 h-2.5 rounded-full ${dbStatus.connected ? 'bg-emerald-400 animate-pulse' : dbStatus.staticMode ? 'bg-cyan-400' : 'bg-amber-400'}`} />
              <span className="font-semibold text-slate-200">
                {dbStatus.connected ? 'SQLite Server Online' : dbStatus.staticMode ? 'Static Mode (Browser Storage)' : 'Penyimpanan Aktif'}
              </span>
            </div>
            <button
              onClick={loadDatabaseOverview}
              className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-semibold"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${dbStatus.checking ? 'animate-spin' : ''}`} />
              <span>Segarkan Database</span>
            </button>
          </div>
        </div>

        {/* Info Box: Dimana Lokasi Tabel Database? */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-white/10">
          <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <HardDrive className="w-4 h-4 text-amber-400" />
              <span>Lokasi File Database Asli:</span>
            </div>
            <p className="text-[11px] font-mono text-slate-300 bg-white/5 px-2 py-1 rounded border border-white/5 break-all">
              server/eloria.db
            </p>
            <p className="text-[10px] text-slate-400">
              File SQLite resmi tersimpan di folder server project Anda.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
              <FolderOpen className="w-4 h-4 text-cyan-400" />
              <span>Cara Membuka di Laptop:</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Gunakan software gratis <strong className="text-white">DB Browser for SQLite</strong> atau ekstensi SQLite di VS Code untuk membuka <code className="text-amber-300">eloria.db</code>.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <FileCode2 className="w-4 h-4 text-emerald-400" />
              <span>Skrip SQL Hosting:</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Tersedia file <code className="text-emerald-300">database.sql</code> siap import untuk phpMyAdmin, MySQL, TiDB, dan Supabase.
            </p>
            <button
              onClick={() => cloudDatabase.exportDatabaseSQL()}
              className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-bold hover:underline"
            >
              <Download className="w-3 h-3" />
              <span>Download database.sql</span>
            </button>
          </div>
        </div>
      </div>

      {/* Daftar Tabel Database */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Pilih Tabel Database untuk Dilihat ({tablesSummary.length} Tabel)</span>
          </h2>
          <span className="text-xs text-slate-400">Klik tabel untuk melihat isi data dan kolomnya</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-4">
          {tablesSummary.map(tbl => {
            const meta = TABLE_META[tbl.tableName] || {
              label: tbl.tableName,
              icon: Table,
              color: 'text-amber-400',
              desc: 'Tabel database'
            };
            const Icon = meta.icon;
            const isSelected = selectedTable === tbl.tableName;

            return (
              <button
                key={tbl.tableName}
                onClick={() => setSelectedTable(tbl.tableName)}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between ${
                  isSelected
                    ? 'bg-amber-500/15 border-amber-500/50 shadow-lg shadow-amber-500/10 scale-[1.02]'
                    : 'bg-slate-900/80 border-white/10 hover:border-white/20 hover:bg-slate-800/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className={`p-2 rounded-xl bg-white/5 border border-white/10 ${meta.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      isSelected ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-300'
                    }`}>
                      {tbl.count} baris
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-sm text-white capitalize">
                    {tbl.tableName}
                  </h3>
                  <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                    {meta.desc}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-semibold text-amber-400">
                  <span>Lihat Tabel</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Live Table Viewer (Skema Kolom + Data Grid) */}
      <div className="rounded-3xl bg-slate-950 border border-white/10 overflow-hidden shadow-2xl">
        
        {/* Table Viewer Header */}
        <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-wider text-amber-400 font-bold">
                Tabel Aktif:
              </span>
              <span className="font-serif text-xl font-bold text-white uppercase">
                {selectedTable}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                {filteredRows.length} dari {tableData.rows.length} data
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Struktur kolom relasional & data tersimpan langsung di SQLite
            </p>
          </div>

          {/* Search bar inside active table */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder={`Cari di tabel ${selectedTable}...`}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Schema Columns Badges */}
        <div className="p-4 bg-black/30 border-b border-white/5 flex items-center gap-2 overflow-x-auto text-[11px]">
          <span className="text-slate-400 font-semibold flex-shrink-0 flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-amber-400" /> Kolom:
          </span>
          {tableData.columns.map((col, idx) => (
            <span
              key={idx}
              className={`flex-shrink-0 px-2.5 py-1 rounded-lg border font-mono ${
                col.pk
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/40 font-bold'
                  : 'bg-white/5 text-slate-300 border-white/10'
              }`}
            >
              {col.name} <span className="text-[10px] text-slate-500">({col.type})</span>
              {col.pk && <span className="ml-1 text-[9px] text-amber-400 uppercase">PK</span>}
            </span>
          ))}
        </div>

        {/* Data Rows Table */}
        <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
          {isLoadingRows ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-amber-400 mb-2" />
              Memuat data tabel {selectedTable}...
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              Tidak ada data yang sesuai di tabel {selectedTable}.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-900/90 text-slate-300 sticky top-0 z-10 border-b border-white/10">
                <tr>
                  <th className="py-2.5 px-3 font-semibold text-slate-400 text-[10px] uppercase w-12">#</th>
                  {tableData.columns.map(col => (
                    <th key={col.name} className="py-2.5 px-3 font-semibold font-mono text-[11px]">
                      {col.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {filteredRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-white/5 transition-colors">
                    <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">
                      {rIdx + 1}
                    </td>
                    {tableData.columns.map(col => {
                      const val = row[col.name];
                      const isImage = typeof val === 'string' && (val.startsWith('http') && (val.includes('unsplash') || val.includes('.jpg') || val.includes('.png')));

                      return (
                        <td key={col.name} className="py-2.5 px-3 max-w-xs truncate font-mono text-[11px]">
                          {isImage ? (
                            <div className="flex items-center gap-2">
                              <img src={val} alt="preview" className="w-7 h-7 object-cover rounded shadow" />
                              <span className="text-[10px] text-slate-400 truncate">{val}</span>
                            </div>
                          ) : typeof val === 'boolean' ? (
                            <span className={`px-1.5 py-0.5 rounded text-[10px] ${val ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-400'}`}>
                              {val ? 'TRUE' : 'FALSE'}
                            </span>
                          ) : val === null || val === undefined ? (
                            <span className="text-slate-600 italic">NULL</span>
                          ) : (
                            String(val)
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer summary */}
        <div className="p-3 bg-slate-900/70 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
          <span>Menampilkan {filteredRows.length} baris dari tabel <strong>{selectedTable}</strong></span>
          <span className="text-amber-400 font-semibold">Tersinkronisasi dengan file server/eloria.db</span>
        </div>

      </div>

    </div>
  );
}
