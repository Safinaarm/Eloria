import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Trash2,
  Edit2,
  Shield,
  Coins,
  Download,
  Database,
  Cloud,
  Server,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  Layers,
  Link as LinkIcon,
  X,
  AlertCircle
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';
import { cloudDatabase, ROLE_IDS } from '../../utils/cloudDatabase';

export default function ManageUsers() {
  const { users, adminAddUser, adminUpdateUser, adminDeleteUser, notify } = useStorage();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // Database Connection State
  const [dbStatus, setDbStatus] = useState({ connected: false, checking: true });
  const [endpointInput, setEndpointInput] = useState(cloudDatabase.getEndpoint() || '');

  useEffect(() => {
    checkDBConnection();
  }, []);

  const checkDBConnection = async (urlToCheck = null) => {
    setDbStatus(prev => ({ ...prev, checking: true }));
    const result = await cloudDatabase.checkConnection(urlToCheck);
    setDbStatus({ ...result, checking: false });
  };

  const handleSaveEndpoint = (e) => {
    e.preventDefault();
    cloudDatabase.setEndpoint(endpointInput);
    checkDBConnection(endpointInput);
    notify('Endpoint Disimpan', 'URL database hosting berhasil diperbarui.', 'success');
  };

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    ballotBalance: 50,
  });

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'user',
      ballotBalance: 50,
    });
    setEditingUser(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: user.password || '',
      role: user.role,
      ballotBalance: user.ballotBalance || 0,
    });
    setIsAddModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const cleanEmail = formData.email.trim().toLowerCase();

    if (!cleanEmail.endsWith('@gmail.com') && !cleanEmail.endsWith('@admin.com')) {
      notify(
        'Format Email Salah',
        'Email pemilih wajib @gmail.com dan email admin wajib @admin.com',
        'error'
      );
      return;
    }

    if (editingUser) {
      adminUpdateUser(editingUser.id, {
        name: formData.name,
        email: cleanEmail,
        role: cleanEmail.endsWith('@admin.com') ? 'admin' : 'user',
        ballotBalance: parseInt(formData.ballotBalance, 10),
      });
    } else {
      adminAddUser({
        name: formData.name,
        email: cleanEmail,
        password: formData.password || 'password123',
        role: cleanEmail.endsWith('@admin.com') ? 'admin' : 'user',
        ballotBalance: parseInt(formData.ballotBalance, 10),
      });
    }

    setIsAddModalOpen(false);
  };

  const handleExportSQL = () => {
    cloudDatabase.exportDatabaseSQL();
    notify('Database SQL Diunduh', 'File database.sql dengan tabel roles & users siap di-import.', 'success');
  };

  const handleExportJSON = () => {
    cloudDatabase.exportDatabaseJSON({
      exportedAt: new Date().toISOString(),
      totalUsers: users.length,
      users: users,
    });
    notify('Database JSON Diekspor', 'File JSON database telah diunduh.', 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-white/10 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Database className="w-5 h-5 text-amber-400" />
            <h1 className="font-serif text-2xl font-bold text-white">
              Database Relasional: Tabel Users & Roles
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Sistem database terstruktur yang memisahkan tabel <code className="text-amber-300">roles</code> (Hak Akses) dan tabel <code className="text-amber-300">users</code> (Akun Pemilih & Admin).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsDbModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-500/10 border border-blue-500/30 text-blue-300 hover:bg-blue-500/20 transition-colors"
          >
            <Server className="w-3.5 h-3.5" />
            <span>Koneksi & Hosting</span>
          </button>

          <button
            onClick={handleExportSQL}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 transition-colors"
            title="Download SQL untuk phpMyAdmin / Supabase"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh database.sql</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow-lg shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pengguna</span>
          </button>
        </div>
      </div>

      {/* Relational Schema Insight & Status Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Tabel Roles */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Tabel: roles
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/20">
              Primary Entity
            </span>
          </div>
          <div className="text-xs text-slate-300 space-y-1">
            <div className="flex justify-between border-b border-white/5 py-0.5 font-mono text-[11px]">
              <span>ID 1: admin</span>
              <span className="text-amber-400 font-bold">@admin.com</span>
            </div>
            <div className="flex justify-between py-0.5 font-mono text-[11px]">
              <span>ID 2: user</span>
              <span className="text-blue-400 font-bold">@gmail.com</span>
            </div>
          </div>
        </div>

        {/* Card 2: Tabel Users */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Tabel: users
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-500/10 text-blue-300 border border-blue-500/20">
              Foreign Key: role_id
            </span>
          </div>
          <p className="text-xs text-slate-300">
            Total <strong>{users.length} record</strong> tersimpan. Setiap akun otomatis berelasi ke <code className="text-blue-300">roles.id</code> sesuai domain email.
          </p>
        </div>

        {/* Card 3: Status Hosting / Server */}
        <div className={`p-4 rounded-2xl border flex flex-col justify-between ${
          dbStatus.connected 
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
            : 'bg-slate-900 border-white/10 text-slate-300'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5" /> Status Database Server
            </span>
            <button 
              onClick={() => checkDBConnection()}
              className="p-1 rounded-lg hover:bg-white/10 transition-colors"
              title="Cek Ulang Koneksi"
            >
              <RefreshCw className={`w-3 h-3 ${dbStatus.checking ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <div className="text-xs">
            {dbStatus.connected ? (
              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Terhubung ({dbStatus.database || 'SQLite / Cloud'})</span>
              </div>
            ) : dbStatus.staticMode ? (
              <div className="flex items-center gap-1.5 text-cyan-400 font-semibold">
                <Cloud className="w-4 h-4 text-cyan-400" />
                <span>Mode Static Hosting (Browser LocalStorage Aktif)</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-amber-400">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>Local Cache (Jalankan <code className="text-white">npm run server</code> untuk online)</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan nama atau email pengguna..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs bg-slate-900 border border-white/10 focus:outline-none focus:border-amber-400 text-white placeholder-slate-500"
          />
        </div>

        <div className="flex gap-2">
          {['all', 'user', 'admin'].map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-all border ${
                roleFilter === role
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-900 text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              {role === 'all' ? 'Semua Akun' : role === 'user' ? 'Voter (Role ID 2)' : 'Admin (Role ID 1)'}
            </button>
          ))}
        </div>
      </div>

      {/* Database Table: users JOIN roles */}
      <div className="rounded-2xl border border-white/10 bg-slate-950 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 text-slate-400 border-b border-white/10 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Pengguna (Users.id)</th>
                <th className="p-4">Email Terdaftar</th>
                <th className="p-4">Relasi Role (roles.id)</th>
                <th className="p-4">Saldo Ballot</th>
                <th className="p-4">Tanggal Daftar</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    Tidak ada akun yang sesuai dengan pencarian.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isAdmin = u.role === 'admin' || (u.email && u.email.endsWith('@admin.com'));
                  const roleId = u.role_id || (isAdmin ? 1 : 2);
                  return (
                    <tr key={u.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={u.avatar}
                            alt={u.name}
                            className="w-9 h-9 rounded-xl object-cover border border-white/10"
                          />
                          <div>
                            <div className="font-bold text-white text-sm">{u.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono">{u.id}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="font-mono text-xs">{u.email}</span>
                      </td>

                      {/* Display Foreign Key & Role Name */}
                      <td className="p-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              isAdmin
                                ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                                : 'bg-blue-500/15 border-blue-500/30 text-blue-400'
                            }`}
                          >
                            {isAdmin ? <Shield className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                            <span>{isAdmin ? 'admin' : 'user'}</span>
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            FK role_id: <strong className="text-slate-300">{roleId}</strong>
                          </span>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-1.5 font-bold text-gold-400">
                          <Coins className="w-3.5 h-3.5" />
                          <span>{u.ballotBalance || 0}</span>
                        </div>
                      </td>

                      <td className="p-4 text-slate-400 font-mono text-[11px]">
                        {u.joinedDate || '2026-01-01'}
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(u)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                            title="Edit Akun"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Yakin ingin menghapus pengguna ${u.name}?`)) {
                                adminDeleteUser(u.id);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                            title="Hapus Akun"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Koneksi & Hosting Database */}
      {isDbModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-white/15 p-6 shadow-2xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsDbModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <Server className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-serif font-bold text-white">
                Konfigurasi Database & Hosting
              </h2>
            </div>

            <div className="space-y-4 text-xs text-slate-300">
              <div className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Status Koneksi:</span>
                  <span className={`font-bold flex items-center gap-1 ${dbStatus.connected ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {dbStatus.connected ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                    {dbStatus.connected ? 'Online (Terhubung)' : dbStatus.staticMode ? 'Static Hosting (Browser Storage)' : 'Lokal / Offline'}
                  </span>
                </div>
                {dbStatus.database && (
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-400">Database Engine:</span>
                    <span className="font-mono text-white">{dbStatus.database}</span>
                  </div>
                )}
              </div>

              <form onSubmit={handleSaveEndpoint} className="space-y-2">
                <label className="block text-slate-400 font-semibold">
                  URL API Database Hosting (Render, Railway, Supabase, atau Localhost):
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={endpointInput}
                    onChange={(e) => setEndpointInput(e.target.value)}
                    placeholder="Contoh: https://eloria-api.onrender.com/api"
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors"
                  >
                    Simpan
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Untuk lokal, jalankan <code className="text-amber-300 font-mono">npm run server</code> di terminal untuk menghidupkan server database SQLite pada port 5000.
                </p>
              </form>

              <div className="border-t border-white/10 pt-4 space-y-2">
                <span className="font-bold text-white block">Download File Skema Database:</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleExportSQL}
                    className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-amber-300 font-semibold transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download database.sql</span>
                  </button>
                  <button
                    onClick={handleExportJSON}
                    className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-blue-300 font-semibold transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Backup database.json</span>
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200/90 leading-relaxed flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong>Tips Hosting Gratis:</strong> Anda bisa mengimpor file <code className="text-white">database.sql</code> ke <strong>Supabase</strong> atau <strong>phpMyAdmin</strong> (cPanel/InfinityFree/Hostinger), atau deploy folder <code className="text-white">server/</code> ke <strong>Render.com</strong> secara gratis.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-white/15 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="text-lg font-serif font-bold text-white mb-4">
              {editingUser ? 'Perbarui Akun Pengguna' : 'Tambah Pengguna Baru'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Aurelia Vance"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">
                  Alamat Email (Aturan Role)
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="user@gmail.com atau admin@admin.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-amber-400"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  * Otomatis: <strong className="text-blue-400">@gmail.com</strong> = Role ID 2 (Voter) | <strong className="text-amber-400">@admin.com</strong> = Role ID 1 (Admin).
                </p>
              </div>

              {!editingUser && (
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Password</label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimal 4 karakter"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              )}

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Saldo Ballot Suara</label>
                <input
                  type="number"
                  min="0"
                  value={formData.ballotBalance}
                  onChange={(e) => setFormData({ ...formData, ballotBalance: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-lg shadow-amber-500/20"
                >
                  {editingUser ? 'Simpan Perubahan' : 'Tambahkan ke Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
