import React from 'react';
import { ShieldCheck, Heart } from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function Footer({ onNavigate }) {
  const { theme } = useStorage();
  const logoSrc = theme === 'dark' ? '/eloria-logo-dark.png' : '/eloria-logo.png';

  return (
    <footer className="mt-10 sm:mt-16 border-t transition-colors duration-300 dark:bg-[#10182B] bg-slate-100 dark:border-white/15 border-slate-200 dark:text-slate-400 text-slate-600 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-24 lg:pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-8 mb-6 sm:mb-8">
          {/* Brand Col */}
          <div className="col-span-2 space-y-2.5 sm:space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center">
                <img
                  src={logoSrc}
                  alt="Eloria Sovereign Logo"
                  className="w-full h-full object-contain drop-shadow-[0_2px_8px_rgba(201,169,89,0.35)]"
                />
              </div>
              <span className="font-serif text-lg sm:text-xl font-black tracking-wider gold-gradient-text uppercase">
                ELORIA
              </span>
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-gold-500/15 text-gold-500 border border-gold-500/30">
                VOTERA
              </span>
            </div>
            <p className="text-xs sm:text-sm font-serif italic text-gold-600 dark:text-gold-200">
              &ldquo;Every Choice Has a Voice.&rdquo;
            </p>
            <p className="hidden sm:block text-slate-500 dark:text-slate-400 text-xs max-w-md leading-relaxed">
              Platform e-voting internasional untuk karya sastra dan musik bergengsi dengan audit suara real-time dan integritas kurasi tertinggi.
            </p>
            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-gold-500 flex-shrink-0" />
              <span>Sistem Terverifikasi • Secure Database Protocol</span>
            </div>
          </div>

          {/* Quick Nav */}
          <div className="col-span-1">
            <h4 className="font-semibold dark:text-slate-200 text-slate-800 uppercase tracking-wider text-[11px] sm:text-xs mb-2 sm:mb-3">
              Kategori
            </h4>
            <ul className="space-y-1.5 text-[11px] sm:text-xs">
              <li>
                <button type="button" onClick={() => onNavigate('books')} className="hover:text-gold-500 transition-colors text-left">
                  Book Awards
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('music')} className="hover:text-gold-500 transition-colors text-left">
                  Music Awards
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('leaderboard')} className="hover:text-gold-500 transition-colors text-left">
                  Live Standings
                </button>
              </li>
            </ul>
          </div>

          {/* Platform & Support */}
          <div className="col-span-1">
            <h4 className="font-semibold dark:text-slate-200 text-slate-800 uppercase tracking-wider text-[11px] sm:text-xs mb-2 sm:mb-3">
              Platform
            </h4>
            <ul className="space-y-1.5 text-[11px] sm:text-xs">
              <li>
                <button type="button" onClick={() => onNavigate('shop')} className="hover:text-gold-500 transition-colors text-left">
                  Beli Ballot
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('wallet')} className="hover:text-gold-500 transition-colors text-left">
                  My Wallet
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-gold-500 transition-colors text-left">
                  Beranda
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-4 sm:pt-6 border-t dark:border-white/10 border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 text-center sm:text-left">
          <div>
            &copy; {new Date().getFullYear()} Eloria Grand Sovereign Awards. All rights reserved.
          </div>
          <div className="flex items-center gap-1.5">
            <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
            <span className="font-semibold text-slate-700 dark:text-slate-200">eloria by safinaarm</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
