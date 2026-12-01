import React, { useState } from 'react';
import {
  ShoppingBag,
  Coins,
  Check,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';
import PaymentGatewayModal from '../../components/common/PaymentGatewayModal';

export default function ShopBallotView({ onNavigate }) {
  const { packages, currentUser, isLoggedIn, openAuthModal } = useStorage();

  const [selectedPackage, setSelectedPackage] = useState(null);
  const [gatewayModalOpen, setGatewayModalOpen] = useState(false);

  const handleStartCheckout = (pkg) => {
    if (!isLoggedIn) {
      openAuthModal('login', () => {
        setSelectedPackage(pkg);
        setGatewayModalOpen(true);
      });
      return;
    }
    setSelectedPackage(pkg);
    setGatewayModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
      {/* Compact Header Banner */}
      <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden p-4 sm:p-7 border transition-all duration-300 dark:bg-gradient-to-r dark:from-[#1B2845] dark:via-[#203054] dark:to-[#17223B] bg-gradient-to-r from-amber-50 via-white to-amber-50/50 dark:border-white/15 border-slate-200 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gold-500/15 border border-gold-500/25 text-gold-600 dark:text-gold-300 text-[10px] font-bold uppercase tracking-wider">
              <ShoppingBag className="w-3 h-3 text-gold-500" />
              <span>Official VOTERA Store</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold dark:text-white text-slate-900 leading-tight">
              Beli Kuota Ballot
            </h1>
            <p className="text-xs sm:text-sm dark:text-slate-300 text-slate-600 leading-relaxed">
              Pilih paket ballot sesuai kebutuhan Anda. Saldo langsung masuk otomatis setelah pembayaran terkonfirmasi.
            </p>
          </div>

          {/* Compact Current Balance Pill */}
          <div className="p-3.5 sm:p-4 rounded-2xl border flex items-center gap-3 flex-shrink-0 dark:bg-[#131D35] bg-white dark:border-gold-500/30 border-amber-200 shadow-md self-start md:self-center">
            <div className="w-10 h-10 rounded-xl bg-gold-500/20 border border-gold-500/40 flex items-center justify-center">
              <Coins className="w-5 h-5 text-gold-500" />
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block font-medium">Saldo Anda:</span>
              <span className="font-serif text-xl font-bold text-gold-500">
                {(currentUser?.ballotBalance || 0).toLocaleString('id-ID')}
              </span>
              <span className="text-xs text-slate-400 ml-1">Ballots</span>
            </div>
          </div>
        </div>
      </div>

      {/* Clear 3-Step Purchase Guide (Easy to Understand) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 text-xs">
        {[
          { step: '1', title: 'Pilih Paket Ballot', desc: 'Tentukan jumlah suara & bonus.' },
          { step: '2', title: 'Pilih Metode & Scan QR', desc: 'QRIS, Virtual Account, E-Wallet, Kartu.' },
          { step: '3', title: 'Tekan Sudah Dibayar', desc: 'Konfirmasi agar ballot langsung aktif.' },
        ].map((item) => (
          <div
            key={item.step}
            className="flex items-center gap-3 p-3 rounded-2xl border dark:bg-[#1B2845]/75 bg-white dark:border-white/10 border-slate-200"
          >
            <span className="w-7 h-7 rounded-xl bg-gold-500/20 border border-gold-500/40 text-gold-500 font-serif font-bold flex items-center justify-center flex-shrink-0">
              {item.step}
            </span>
            <div className="min-w-0">
              <div className="font-bold dark:text-white text-slate-900 truncate">{item.title}</div>
              <div className="text-[11px] text-slate-400 truncate">{item.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Flexible, Compact Package Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {packages.map((pkg) => {
          const totalBallots = pkg.ballots + (pkg.bonusBallots || 0);
          return (
            <div
              key={pkg.id}
              className={`relative rounded-2xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 border ${
                pkg.isPopular
                  ? 'dark:bg-gradient-to-b dark:from-[#233358] dark:via-[#1B2845] dark:to-[#141E33] bg-gradient-to-b from-white via-amber-50/50 to-white border-gold-500 shadow-xl gold-glow'
                  : 'dark:bg-[#1B2845]/85 bg-white dark:border-white/15 border-slate-200 hover:border-gold-500/40 hover:-translate-y-1 shadow-md'
              }`}
            >
              {pkg.isPopular && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-gold-500 to-amber-500 text-slate-950 text-[10px] font-bold uppercase tracking-wider shadow-md whitespace-nowrap">
                  Paling Banyak Dipilih
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5 pt-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gold-500">
                    {pkg.tag}
                  </span>
                  {pkg.bonusBallots > 0 && (
                    <span className="text-[10px] font-semibold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      Bonus +{pkg.bonusBallots}
                    </span>
                  )}
                </div>

                <h3 className="font-serif text-lg font-bold dark:text-white text-slate-900 mb-1">
                  {pkg.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4 line-clamp-2">
                  {pkg.description}
                </p>

                {/* Compact Ballots & Price Summary Box */}
                <div className="p-3 rounded-xl border mb-4 flex items-center justify-between dark:bg-[#131D35] bg-slate-50 dark:border-white/10 border-slate-200/80">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-semibold">Total Hak Suara</span>
                    <div className="font-serif text-2xl font-black text-gold-500 leading-tight">
                      {totalBallots}
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {pkg.ballots} Utama {pkg.bonusBallots > 0 && `+ ${pkg.bonusBallots} Bonus`}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">Harga</span>
                    <div className="font-serif text-base sm:text-lg font-black dark:text-white text-slate-900">
                      Rp {pkg.price.toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>

                {/* Compact Perks Checklist */}
                <ul className="space-y-1.5 mb-5 text-[11px] text-slate-600 dark:text-slate-300">
                  {(pkg.perks || []).slice(0, 3).map((perk, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleStartCheckout(pkg)}
                className={`w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                  pkg.isPopular
                    ? 'bg-gradient-to-r from-gold-500 via-gold-400 to-amber-500 hover:from-gold-400 hover:to-amber-400 text-slate-950 shadow-lg shadow-gold-500/25 active:scale-95'
                    : 'dark:bg-[#131D35] bg-slate-100 hover:bg-gold-500 hover:text-slate-950 dark:text-slate-200 text-slate-800 border dark:border-white/15 border-slate-300'
                }`}
              >
                <span>Beli Paket Ini</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Assurance Notice */}
      <div className="p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 dark:bg-[#1B2845]/60 bg-white dark:border-white/15 border-slate-200">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-gold-500 flex-shrink-0" />
          <div>
            <span className="font-semibold dark:text-slate-200 text-slate-800 block">
              Jaminan Keamanan &amp; Audit Transparansi VOTERA
            </span>
            <span>
              Pembayaran diverifikasi secara real-time melalui sistem checkout resmi Eloria.
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('wallet')}
          className="text-gold-500 hover:underline font-semibold flex-shrink-0"
        >
          Lihat Riwayat Transaksi di Wallet &rarr;
        </button>
      </div>

      {/* OFFICIAL CHECKOUT MODAL */}
      <PaymentGatewayModal
        isOpen={gatewayModalOpen}
        packageData={selectedPackage}
        onClose={() => {
          setGatewayModalOpen(false);
          setSelectedPackage(null);
        }}
        onSuccess={() => {}}
      />
    </div>
  );
}
