import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  Shield,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Trophy
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function AuthModal() {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    registerUser,
    loginUser,
    theme,
  } = useStorage();

  const logoSrc = theme === 'dark' ? '/eloria-logo-dark.png' : '/eloria-logo.png';

  const [mode, setMode] = useState(authModalMode || 'login'); // 'login' or 'register'
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Sync mode whenever authModalMode changes
  useEffect(() => {
    if (authModalMode) {
      setMode(authModalMode);
      setErrorMessage('');
      setSuccessMessage('');
    }
  }, [authModalMode]);

  // Reset errors on switch
  const switchMode = (newMode) => {
    setMode(newMode);
    setErrorMessage('');
    setSuccessMessage('');
  };

  if (!authModalOpen) return null;

  const handleRegister = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name.trim()) {
      setErrorMessage('Nama lengkap wajib diisi.');
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setErrorMessage('Alamat email wajib diisi.');
      return;
    }

    if (!trimmedEmail.endsWith('@gmail.com') && !trimmedEmail.endsWith('@admin.com')) {
      setErrorMessage(
        'Format email salah! Gunakan akhiran @gmail.com (untuk Voter) atau @admin.com (untuk Admin).'
      );
      return;
    }

    if (password.length < 4) {
      setErrorMessage('Kata sandi minimal 4 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    const res = registerUser({
      name: name.trim(),
      email: trimmedEmail,
      password,
    });

    if (!res.success) {
      setErrorMessage(res.error || 'Pendaftaran gagal');
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setErrorMessage('Alamat email wajib diisi.');
      return;
    }

    if (!trimmedEmail.endsWith('@gmail.com') && !trimmedEmail.endsWith('@admin.com')) {
      setErrorMessage(
        'Format email salah! Email voter harus berakhiran @gmail.com dan email admin berakhiran @admin.com.'
      );
      return;
    }

    if (!password) {
      setErrorMessage('Kata sandi wajib diisi.');
      return;
    }

    const res = loginUser({
      email: trimmedEmail,
      password,
    });

    if (!res.success) {
      setErrorMessage(res.error || 'Gagal masuk akun.');
    }
  };

  // Quick fill demo helper
  const handleQuickFill = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMessage('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl border transition-all duration-300 dark:bg-slate-900/95 bg-white/95 dark:border-white/15 border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-5 right-5 p-2 rounded-full transition-colors dark:text-slate-400 text-slate-500 dark:hover:bg-white/10 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon & Brand */}
        <div className="text-center mb-6">
          <div className="inline-flex w-16 h-16 items-center justify-center p-1 mb-2 hover:scale-110 transition-transform">
            <img
              src={logoSrc}
              alt="Eloria Sovereign Emblem"
              className="w-full h-full object-contain drop-shadow-[0_2px_10px_rgba(201,169,89,0.4)]"
            />
          </div>
          <h2 className="font-serif text-2xl font-bold dark:text-white text-slate-900">
            {mode === 'login' ? 'Masuk ke Eloria' : 'Buat Akun Pemilih'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {mode === 'login'
              ? 'Masuk untuk memberikan suara resmi & kelola ballot Anda.'
              : 'Daftar sekarang untuk berpartisipasi dalam penentuan pemenang.'}
          </p>
        </div>

        {/* Tab Switcher: Masuk vs Daftar */}
        <div className="flex rounded-xl p-1 mb-6 border dark:bg-slate-800/80 bg-slate-100 dark:border-white/5 border-slate-200">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              mode === 'login'
                ? 'bg-gradient-to-r from-gold-500 to-amber-600 text-slate-950 shadow-md'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            Masuk (Login)
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              mode === 'register'
                ? 'bg-gradient-to-r from-gold-500 to-amber-600 text-slate-950 shadow-md'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            Daftar (Register)
          </button>
        </div>

        {/* Error notification */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl flex items-start gap-2.5 bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form Register */}
        {mode === 'register' ? (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5 dark:text-slate-300 text-slate-700">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Raden Satria"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:border-gold-500 dark:bg-slate-800/80 bg-slate-50 dark:border-white/10 border-slate-300 dark:text-white text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5 dark:text-slate-300 text-slate-700">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@gmail.com atau nama@admin.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:border-gold-500 dark:bg-slate-800/80 bg-slate-50 dark:border-white/10 border-slate-300 dark:text-white text-slate-900"
                />
              </div>
              <p className="text-[11px] text-amber-500 dark:text-amber-400 mt-1">
                *Wajib: <span className="font-bold underline">@gmail.com</span> untuk pemilih, atau <span className="font-bold underline">@admin.com</span> untuk admin.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5 dark:text-slate-300 text-slate-700">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 4 karakter"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm border focus:outline-none focus:border-gold-500 dark:bg-slate-800/80 bg-slate-50 dark:border-white/10 border-slate-300 dark:text-white text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5 dark:text-slate-300 text-slate-700">
                Konfirmasi Sandi
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:border-gold-500 dark:bg-slate-800/80 bg-slate-50 dark:border-white/10 border-slate-300 dark:text-white text-slate-900"
                />
              </div>
            </div>

            {/* Welcoming bonus banner */}
            <div className="p-3 rounded-xl bg-gold-500/10 border border-gold-500/30 flex items-center gap-2.5 text-xs text-gold-600 dark:text-gold-300 font-medium">
              <Sparkles className="w-4 h-4 flex-shrink-0 text-gold-500" />
              <span>Bonus 35 Ballot gratis langsung masuk ke dompet Anda!</span>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-gold-500/20 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              <span>Daftar & Dapatkan Ballot</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          /* Form Login */
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5 dark:text-slate-300 text-slate-700">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@gmail.com atau admin@admin.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:border-gold-500 dark:bg-slate-800/80 bg-slate-50 dark:border-white/10 border-slate-300 dark:text-white text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5 dark:text-slate-300 text-slate-700">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm border focus:outline-none focus:border-gold-500 dark:bg-slate-800/80 bg-slate-50 dark:border-white/10 border-slate-300 dark:text-white text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-gold-500/20 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              <span>Masuk Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Quick Demo Credentials */}
            <div className="pt-3 border-t dark:border-white/10 border-slate-200">
              <p className="text-[11px] text-slate-400 mb-2 font-medium">
                Akses Cepat Pengujian:
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickFill('admin@admin.com', 'admin')}
                  className="flex-1 py-1.5 px-2.5 rounded-lg border text-[11px] font-semibold text-amber-500 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/10 transition-colors"
                >
                  Akun Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('sophia.vance@gmail.com', 'password123')}
                  className="flex-1 py-1.5 px-2.5 rounded-lg border text-[11px] font-semibold text-gold-500 dark:text-gold-400 border-gold-500/30 hover:bg-gold-500/10 transition-colors"
                >
                  Akun Voter
                </button>
              </div>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
