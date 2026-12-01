import React, { useState } from 'react';
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  Music,
  ShoppingBag,
  Receipt,
  Vote,
  FileText,
  ArrowLeft,
  RotateCcw,
  Shield,
  Menu,
  X,
  Users,
  Database,
  LogOut
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';
import AdminDashboard from './AdminDashboard';
import ManageEvents from './ManageEvents';
import ManageBooks from './ManageBooks';
import ManageMusic from './ManageMusic';
import ManageProducts from './ManageProducts';
import ManageTransactions from './ManageTransactions';
import ManageVotes from './ManageVotes';
import ReportsView from './ReportsView';
import ManageUsers from './ManageUsers';
import DatabaseViewer from './DatabaseViewer';

export default function AdminLayout() {
  const { switchViewMode, currentUser, logoutUser, resetToDefaults } = useStorage();
  const [activeAdminTab, setActiveAdminTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const adminNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tables', label: 'Tabel Database (Explorer)', icon: Database },
    { id: 'users', label: 'Database & Pengguna', icon: Users },
    { id: 'events', label: 'Manage Events', icon: Calendar },
    { id: 'books', label: 'Manage Books', icon: BookOpen },
    { id: 'music', label: 'Manage Music', icon: Music },
    { id: 'products', label: 'Manage Products & Ballots', icon: ShoppingBag },
    { id: 'transactions', label: 'Manage Transactions', icon: Receipt },
    { id: 'votes', label: 'Manage Votes', icon: Vote },
    { id: 'reports', label: 'Reports & Analytics', icon: FileText },
  ];

  const activeNavItem = adminNav.find((item) => item.id === activeAdminTab) || adminNav[0];
  const ActiveIcon = activeNavItem.icon;

  const handleTabChange = (tabId) => {
    setActiveAdminTab(tabId);
    setSidebarOpen(false);
  };

  return (
    <div className="h-screen overflow-hidden bg-[#11192C] text-slate-100 flex flex-col md:flex-row">
      {/* Mobile Header Bar (Non-scrolling) */}
      <header className="md:hidden shrink-0 flex items-center justify-between p-4 bg-[#152039] border-b border-white/10 z-40">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-amber-400" />
          <span className="font-serif text-base font-bold text-white">ELORIA ADMIN</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => switchViewMode('user')}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-300"
          >
            Portal User
          </button>
          <button
            type="button"
            onClick={logoutUser}
            className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/25 transition-colors"
            title="Keluar Akun (Log Out)"
            aria-label="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg bg-white/5 text-slate-300"
            aria-label="Toggle Menu"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation (Pinned on Desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#0F172A] border-r border-white/10 flex flex-col justify-between transition-transform duration-300 md:static md:translate-x-0 md:shrink-0 h-full overflow-y-auto ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Admin Brand */}
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 flex items-center justify-center">
                <img
                  src="/eloria-logo-dark.png"
                  alt="Eloria Sovereign Emblem"
                  className="w-full h-full object-contain drop-shadow-[0_2px_8px_rgba(201,169,89,0.4)]"
                />
              </div>
              <div>
                <span className="font-serif text-xl font-bold tracking-wider gold-gradient-text">
                  ELORIA
                </span>
                <span className="text-[10px] font-bold text-amber-400 block tracking-widest uppercase">
                  VOTERA Admin Portal
                </span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400">
              Sistem Manajemen Komite Penghargaan &amp; Hak Suara
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeAdminTab === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Action Items */}
        <div className="p-4 border-t border-white/10 space-y-2.5">
          {/* Back to User View */}
          <button
            type="button"
            onClick={() => switchViewMode('user')}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-semibold border border-white/10 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-gold-400" />
            <span>Kembali ke Portal Pengguna</span>
          </button>

          {/* Logout Button with LogOut Icon */}
          <button
            type="button"
            onClick={logoutUser}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 hover:text-rose-200 text-xs font-bold border border-rose-500/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar (Log Out)</span>
          </button>

          {/* Reset System Defaults */}
          <button
            type="button"
            onClick={resetToDefaults}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-[11px] text-slate-400 hover:text-amber-300 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Kembalikan Pengaturan Awal</span>
          </button>
        </div>
      </aside>

      {/* Right Column: Fixed Non-Scrolling Header + Independent Scrollable Content */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Fixed Desktop Admin Header (Never moves on scroll) */}
        <header className="hidden md:flex shrink-0 h-16 px-6 lg:px-8 bg-[#152039]/95 backdrop-blur-xl border-b border-white/10 items-center justify-between z-30 shadow-md">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
              <ActiveIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate">
                {activeNavItem.label}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                Panel Manajemen Resmi Eloria VOTERA
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentUser && (
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-lg object-cover border border-gold-500/50"
                />
                <div className="text-left leading-tight">
                  <div className="text-xs font-semibold text-white">{currentUser.name}</div>
                  <div className="text-[10px] text-amber-400 uppercase font-bold">Administrator</div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => switchViewMode('user')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-gold-400" />
              <span>Portal User</span>
            </button>

            <button
              type="button"
              onClick={logoutUser}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/35 text-xs font-bold transition-all shadow-sm"
              title="Keluar dari Akun Admin"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </header>

        {/* Scrollable Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {activeAdminTab === 'dashboard' && <AdminDashboard onNavigateTab={setActiveAdminTab} />}
          {activeAdminTab === 'tables' && <DatabaseViewer />}
          {activeAdminTab === 'users' && <ManageUsers />}
          {activeAdminTab === 'events' && <ManageEvents />}
          {activeAdminTab === 'books' && <ManageBooks />}
          {activeAdminTab === 'music' && <ManageMusic />}
          {activeAdminTab === 'products' && <ManageProducts />}
          {activeAdminTab === 'transactions' && <ManageTransactions />}
          {activeAdminTab === 'votes' && <ManageVotes />}
          {activeAdminTab === 'reports' && <ReportsView />}
        </main>
      </div>
    </div>
  );
}
