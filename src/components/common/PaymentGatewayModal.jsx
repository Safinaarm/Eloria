import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Copy,
  QrCode,
  Building2,
  CreditCard,
  Smartphone,
  ArrowLeft,
  ArrowRight,
  Clock,
  Coins,
  Check,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

const PAYMENT_METHODS = [
  {
    id: 'qris',
    label: 'QRIS',
    subtitle: 'Semua Bank & Dompet Digital',
    icon: QrCode,
  },
  {
    id: 'va',
    label: 'Virtual Account',
    subtitle: 'BCA, Mandiri, BNI, BRI, Permata',
    icon: Building2,
  },
  {
    id: 'ewallet',
    label: 'E-Wallet',
    subtitle: 'GoPay, OVO, DANA, ShopeePay',
    icon: Smartphone,
  },
  {
    id: 'card',
    label: 'Kartu Bank',
    subtitle: 'Visa & Mastercard',
    icon: CreditCard,
  },
];

const VA_NUMBERS = {
  bca: '8023 9081 2938 1201',
  mandiri: '8839 1029 3847 5612',
  bni: '9881 2930 4821 7392',
  bri: '1029 3847 5610 2938',
  permata: '7829 3019 2837 4619',
};

const TOTAL_TIMEOUT_SECONDS = 300; // 5 minutes countdown

export default function PaymentGatewayModal({
  isOpen,
  packageData,
  onClose,
  onSuccess,
}) {
  const { purchaseBallot, recordFailedTransaction, notify } = useStorage();

  // Flow step: 'method' -> 'qr' -> ('success' | 'failed')
  const [step, setStep] = useState('method');
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [selectedBank, setSelectedBank] = useState('bca');
  const [selectedWallet, setSelectedWallet] = useState('gopay');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [invoiceRef, setInvoiceRef] = useState('');
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState('');
  const [completedTxn, setCompletedTxn] = useState(null);
  const [failedTxn, setFailedTxn] = useState(null);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIMEOUT_SECONDS);

  const hasTriggeredTimeoutRef = useRef(false);

  // Reset modal state whenever opened for a package
  useEffect(() => {
    if (!isOpen) return;
    setStep('method');
    setSelectedMethod(null);
    setCompletedTxn(null);
    setFailedTxn(null);
    setIsProcessing(false);
    setProcessingStage('');
    setTimeLeft(TOTAL_TIMEOUT_SECONDS);
    setInvoiceRef(`ELR-${Date.now().toString().slice(-6)}`);
    hasTriggeredTimeoutRef.current = false;
  }, [isOpen, packageData]);

  // Countdown timer active only while waiting on QR payment step
  useEffect(() => {
    if (!isOpen || step !== 'qr' || isProcessing || completedTxn || failedTxn) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, step, isProcessing, completedTxn, failedTxn]);

  // Auto-fail if countdown hits 0 without clicking "Sudah Dibayar"
  useEffect(() => {
    if (
      isOpen &&
      step === 'qr' &&
      timeLeft === 0 &&
      !isProcessing &&
      !completedTxn &&
      !failedTxn &&
      !hasTriggeredTimeoutRef.current &&
      packageData
    ) {
      hasTriggeredTimeoutRef.current = true;
      const methodLabel = getMethodLabel();
      const res = recordFailedTransaction({
        packageId: packageData.id,
        paymentMethod: methodLabel,
        reason: 'Waktu pembayaran habis karena tombol Sudah Dibayar tidak ditekan.',
      });
      setFailedTxn(res.transaction || {
        id: invoiceRef,
        packageName: packageData.name,
        amount: packageData.price,
        paymentMethod: methodLabel,
        failureReason: 'Waktu pembayaran habis karena tombol Sudah Dibayar tidak ditekan.',
      });
      setStep('failed');
    }
  }, [timeLeft, isOpen, step, isProcessing, completedTxn, failedTxn, packageData]);

  if (!isOpen || !packageData) return null;

  const totalBallots = packageData.ballots + (packageData.bonusBallots || 0);
  const formattedPrice = `Rp ${packageData.price.toLocaleString('id-ID')}`;

  function getMethodLabel() {
    if (selectedMethod === 'qris') return 'QRIS Instant';
    if (selectedMethod === 'va') return `${selectedBank.toUpperCase()} Virtual Account`;
    if (selectedMethod === 'ewallet') return `E-Wallet (${selectedWallet.toUpperCase()})`;
    if (selectedMethod === 'card') return 'Kartu Kredit / Debit';
    return 'Pembayaran Resmi';
  }

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    notify('Berhasil Disalin', 'Nomor pembayaran telah disalin ke clipboard.', 'info');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleProceedToQR = () => {
    if (!selectedMethod) {
      notify('Pilih Metode Pembayaran', 'Silakan pilih salah satu metode pembayaran terlebih dahulu.', 'error');
      return;
    }
    setTimeLeft(TOTAL_TIMEOUT_SECONDS);
    hasTriggeredTimeoutRef.current = false;
    setStep('qr');
  };

  // User clicks "Sudah Dibayar" button
  const handleConfirmPaid = () => {
    if (timeLeft <= 0) {
      const methodLabel = getMethodLabel();
      const res = recordFailedTransaction({
        packageId: packageData.id,
        paymentMethod: methodLabel,
        reason: 'Batas waktu pembayaran telah berakhir.',
      });
      setFailedTxn(res.transaction);
      setStep('failed');
      return;
    }

    setIsProcessing(true);
    setProcessingStage('Memverifikasi status pembayaran Anda...');

    const methodLabel = getMethodLabel();

    setTimeout(() => {
      setProcessingStage('Mengonfirmasi penerimaan dana & saldo ballot...');
      setTimeout(() => {
        const result = purchaseBallot({
          packageId: packageData.id,
          paymentMethod: methodLabel,
        });

        setIsProcessing(false);
        if (result.success) {
          setCompletedTxn(result.transaction);
          setStep('success');
          onSuccess?.(result.transaction);
        } else {
          const failRes = recordFailedTransaction({
            packageId: packageData.id,
            paymentMethod: methodLabel,
            reason: result.error || 'Verifikasi pembayaran tidak berhasil.',
          });
          setFailedTxn(failRes.transaction || {
            id: invoiceRef,
            packageName: packageData.name,
            amount: packageData.price,
            paymentMethod: methodLabel,
            failureReason: result.error || 'Verifikasi pembayaran tidak berhasil.',
          });
          setStep('failed');
        }
      }, 850);
    }, 750);
  };

  // User cancels or closes while on QR screen without pressing "Sudah Dibayar"
  const handleCancelUnpaid = (closeAfter = false) => {
    if (isProcessing) return;

    if (step === 'qr' && !completedTxn && !failedTxn) {
      const methodLabel = getMethodLabel();
      const res = recordFailedTransaction({
        packageId: packageData.id,
        paymentMethod: methodLabel,
        reason: 'Transaksi gagal karena tombol Sudah Dibayar tidak ditekan.',
      });

      if (closeAfter) {
        onClose();
        return;
      }

      setFailedTxn(res.transaction || {
        id: invoiceRef,
        packageName: packageData.name,
        amount: packageData.price,
        paymentMethod: methodLabel,
        failureReason: 'Transaksi gagal karena tombol Sudah Dibayar tidak ditekan.',
      });
      setStep('failed');
      return;
    }

    onClose();
  };

  const handleRetryPayment = () => {
    setFailedTxn(null);
    setCompletedTxn(null);
    setTimeLeft(TOTAL_TIMEOUT_SECONDS);
    hasTriggeredTimeoutRef.current = false;
    setInvoiceRef(`ELR-${Date.now().toString().slice(-6)}`);
    setStep('method');
  };

  const qrPayload = encodeURIComponent(
    `ELORIA-PAY|${invoiceRef}|${getMethodLabel()}|${packageData.id}|IDR-${packageData.price}`
  );

  const timerProgress = Math.max(0, Math.min(100, (timeLeft / TOTAL_TIMEOUT_SECONDS) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={() => handleCancelUnpaid(true)}
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl border transition-all duration-300 dark:bg-[#17223B] bg-white dark:border-gold-500/25 border-slate-200 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={() => handleCancelUnpaid(true)}
          disabled={isProcessing}
          className="absolute top-5 right-5 p-2 rounded-full transition-colors dark:text-slate-300 text-slate-500 dark:hover:bg-white/10 hover:bg-slate-100 disabled:opacity-50"
          aria-label="Tutup jendela pembayaran"
        >
          <X className="w-5 h-5" />
        </button>

        {/* PROCESSING LOADER STATE */}
        {isProcessing && (
          <div className="py-16 text-center space-y-4 animate-in fade-in duration-200">
            <div className="w-16 h-16 rounded-full border-4 border-gold-500/30 border-t-gold-500 animate-spin mx-auto flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-gold-500 animate-pulse" />
            </div>
            <h3 className="font-serif text-xl font-bold dark:text-white text-slate-900">
              Memproses Pembayaran
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-300 animate-pulse">
              {processingStage}
            </p>
          </div>
        )}

        {/* COMPLETED SUCCESS STATE */}
        {!isProcessing && step === 'success' && completedTxn && (
          <div className="text-center space-y-6 py-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-500 shadow-xl shadow-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-emerald-500 bg-emerald-500/10 border border-emerald-500/30 mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Transaksi Terverifikasi</span>
              </div>
              <h3 className="font-serif text-2xl font-bold dark:text-white text-slate-900">
                Pembayaran Sukses
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-300 mt-1">
                Ballot telah ditambahkan ke akun Anda dan siap digunakan untuk voting.
              </p>
            </div>

            {/* Receipt Summary Box */}
            <div className="p-5 rounded-2xl border text-left space-y-3 text-xs dark:bg-[#10182C] bg-slate-50 dark:border-white/10 border-slate-200">
              <div className="flex items-center justify-between pb-3 border-b dark:border-white/10 border-slate-200 font-mono">
                <span className="text-slate-400">Invoice ID:</span>
                <span className="font-bold text-gold-500">{completedTxn.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Nama Akun:</span>
                <span className="font-semibold dark:text-white text-slate-800">{completedTxn.userName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Paket Ballot:</span>
                <span className="font-semibold dark:text-white text-slate-800">{completedTxn.packageName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Total Ballot:</span>
                <span className="font-bold text-gold-500">+{completedTxn.ballots} Ballots</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Metode Pembayaran:</span>
                <span className="font-medium text-slate-700 dark:text-slate-200">{completedTxn.paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t dark:border-white/10 border-slate-200">
                <span className="text-slate-700 dark:text-slate-200 font-bold">Total Pembayaran:</span>
                <span className="font-serif text-base font-black text-gold-500">
                  Rp {completedTxn.amount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-gold-500/25 transition-transform hover:scale-[1.02]"
              >
                Selesai & Mulai Voting
              </button>
            </div>
          </div>
        )}

        {/* FAILED TRANSACTION STATE */}
        {!isProcessing && step === 'failed' && failedTxn && (
          <div className="text-center space-y-6 py-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mx-auto text-rose-500 shadow-xl shadow-rose-500/20">
              <XCircle className="w-8 h-8" />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 mb-2">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Status: Gagal</span>
              </div>
              <h3 className="font-serif text-2xl font-bold dark:text-white text-slate-900">
                Transaksi Gagal
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-300 mt-1 max-w-md mx-auto">
                {failedTxn.failureReason || 'Pembayaran gagal karena tombol Sudah Dibayar tidak ditekan.'}
              </p>
            </div>

            <div className="p-5 rounded-2xl border text-left space-y-2.5 text-xs dark:bg-[#10182C] bg-slate-50 dark:border-rose-500/20 border-rose-200">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Paket Ballot:</span>
                <span className="font-semibold dark:text-white text-slate-800">{packageData.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Metode Dipilih:</span>
                <span className="font-medium dark:text-slate-200 text-slate-700">{failedTxn.paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Nominal:</span>
                <span className="font-serif font-bold text-rose-400">{formattedPrice}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleRetryPayment}
                className="flex-1 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-gold-500/25 transition-transform hover:scale-[1.02]"
              >
                Pilih Ulang Metode Bayar
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider border dark:border-white/15 border-slate-300 dark:text-slate-200 text-slate-700 dark:hover:bg-white/5 hover:bg-slate-100"
              >
                Tutup
              </button>
            </div>
          </div>
        )}

        {/* STEP 1 & STEP 2: CHECKOUT FLOW */}
        {!isProcessing && (step === 'method' || step === 'qr') && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b dark:border-white/10 border-slate-200 pr-10">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-serif text-xl font-bold gold-gradient-text">
                    Checkout Pembayaran Resmi
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/30">
                    Terenkripsi 256-Bit
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {step === 'method'
                    ? 'Langkah 1 dari 2 — Pilih metode pembayaran terlebih dahulu'
                    : 'Langkah 2 dari 2 — Pindai QR dan konfirmasi pembayaran'}
                </p>
              </div>

              {step === 'qr' && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border dark:bg-[#10182C] bg-amber-50 dark:border-amber-500/30 border-amber-200 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatTimer(timeLeft)}</span>
                </div>
              )}
            </div>

            {/* Step Progress Indicator */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border font-semibold transition-all ${
                  step === 'method'
                    ? 'border-gold-500 bg-gold-500/15 text-gold-600 dark:text-gold-300'
                    : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                }`}
              >
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold bg-current/15 border border-current">
                  {step === 'qr' ? <Check className="w-3 h-3" /> : '1'}
                </span>
                <span>Pilih Metode Bayar</span>
              </div>
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border font-semibold transition-all ${
                  step === 'qr'
                    ? 'border-gold-500 bg-gold-500/15 text-gold-600 dark:text-gold-300'
                    : 'dark:border-white/10 border-slate-200 dark:bg-white/5 bg-slate-100 text-slate-400'
                }`}
              >
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold border border-current">
                  2
                </span>
                <span>Scan QR & Konfirmasi</span>
              </div>
            </div>

            {/* Order Summary Card */}
            <div className="p-4 rounded-2xl border dark:bg-[#10182C] bg-slate-50 dark:border-white/10 border-slate-200 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gold-500">
                  Paket Pilihan
                </span>
                <h4 className="font-serif font-bold text-base dark:text-white text-slate-900">
                  {packageData.name}
                </h4>
                <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                  <Coins className="w-3.5 h-3.5 text-gold-500" />
                  <span>{totalBallots} Total Ballots (+{packageData.bonusBallots || 0} Bonus)</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 block uppercase font-semibold">Total Tagihan</span>
                <span className="font-serif text-xl font-black text-gold-500">
                  {formattedPrice}
                </span>
              </div>
            </div>

            {/* STEP 1: CHOOSE PAYMENT METHOD FIRST */}
            {step === 'method' && (
              <div className="space-y-5 animate-in fade-in duration-200">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                    Pilih Metode Pembayaran
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PAYMENT_METHODS.map((method) => {
                      const Icon = method.icon;
                      const isActive = selectedMethod === method.id;
                      return (
                        <button
                          type="button"
                          key={method.id}
                          onClick={() => setSelectedMethod(method.id)}
                          className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${
                            isActive
                              ? 'border-gold-500 bg-gold-500/15 shadow-lg shadow-gold-500/10'
                              : 'dark:bg-[#1E2C4A]/70 bg-slate-50 dark:border-white/10 border-slate-200 hover:border-gold-500/50'
                          }`}
                        >
                          <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                              isActive
                                ? 'bg-gold-500 text-slate-950'
                                : 'dark:bg-white/5 bg-white text-gold-500 border dark:border-white/10 border-slate-200'
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className={`text-sm font-bold ${isActive ? 'text-gold-600 dark:text-gold-300' : 'dark:text-white text-slate-900'}`}>
                              {method.label}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {method.subtitle}
                            </div>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                              isActive ? 'border-gold-500 bg-gold-500 text-slate-950' : 'border-slate-400/50'
                            }`}
                          >
                            {isActive && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Method-specific options before QR generation */}
                {selectedMethod === 'va' && (
                  <div className="p-4 rounded-2xl border dark:bg-[#10182C] bg-slate-50 dark:border-white/10 border-slate-200 space-y-3 animate-in fade-in duration-150">
                    <span className="text-xs font-semibold text-slate-400 block">
                      Pilih Bank Penerbit Virtual Account:
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {['bca', 'mandiri', 'bni', 'bri', 'permata'].map((bank) => (
                        <button
                          type="button"
                          key={bank}
                          onClick={() => setSelectedBank(bank)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold uppercase transition-all ${
                            selectedBank === bank
                              ? 'bg-gold-500/20 border-gold-500 text-gold-600 dark:text-gold-300'
                              : 'dark:bg-[#1B2845] bg-white dark:border-white/10 border-slate-200 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedMethod === 'ewallet' && (
                  <div className="p-4 rounded-2xl border dark:bg-[#10182C] bg-slate-50 dark:border-white/10 border-slate-200 space-y-3 animate-in fade-in duration-150">
                    <span className="text-xs font-semibold text-slate-400 block">
                      Pilih Penyedia E-Wallet:
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {['gopay', 'ovo', 'dana', 'shopeepay'].map((w) => (
                        <button
                          type="button"
                          key={w}
                          onClick={() => setSelectedWallet(w)}
                          className={`py-2 rounded-xl border text-xs font-bold uppercase transition-all ${
                            selectedWallet === w
                              ? 'bg-gold-500/20 border-gold-500 text-gold-600 dark:text-gold-300'
                              : 'dark:bg-[#1B2845] bg-white dark:border-white/10 border-slate-200 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 mb-1">
                        Nomor Handphone Terdaftar (Opsional)
                      </label>
                      <input
                        type="tel"
                        placeholder="0812-xxxx-xxxx"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:border-gold-500 dark:bg-[#1B2845] bg-white dark:border-white/10 border-slate-300 dark:text-white text-slate-900"
                      />
                    </div>
                  </div>
                )}

                {selectedMethod === 'card' && (
                  <div className="p-4 rounded-2xl border dark:bg-[#10182C] bg-slate-50 dark:border-white/10 border-slate-200 space-y-3 animate-in fade-in duration-150">
                    <div>
                      <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 mb-1">
                        Nomor Kartu (Visa / Mastercard)
                      </label>
                      <input
                        type="text"
                        placeholder="4111 2222 3333 4444"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:border-gold-500 dark:bg-[#1B2845] bg-white dark:border-white/10 border-slate-300 dark:text-white text-slate-900"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 mb-1">
                          Masa Berlaku (MM/YY)
                        </label>
                        <input
                          type="text"
                          placeholder="12/28"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:border-gold-500 dark:bg-[#1B2845] bg-white dark:border-white/10 border-slate-300 dark:text-white text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 mb-1">
                          CVV / Security Code
                        </label>
                        <input
                          type="password"
                          placeholder="•••"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:border-gold-500 dark:bg-[#1B2845] bg-white dark:border-white/10 border-slate-300 dark:text-white text-slate-900"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleProceedToQR}
                  disabled={!selectedMethod}
                  className="w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-gold-500/20 transition-all hover:scale-[1.01] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  <span>Lanjutkan & Tampilkan QR Pembayaran</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* STEP 2: QR CODE DISPLAY + "SUDAH DIBAYAR" CONFIRMATION */}
            {step === 'qr' && (
              <div className="p-5 rounded-2xl border dark:bg-[#10182C] bg-slate-50 dark:border-white/10 border-slate-200 space-y-5 animate-in fade-in duration-200">
                {/* Selected method + change button */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b dark:border-white/10 border-slate-200">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                      Metode Pembayaran Dipilih
                    </span>
                    <span className="text-sm font-bold text-gold-500">
                      {getMethodLabel()}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep('method')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border dark:border-white/15 border-slate-300 dark:text-slate-200 text-slate-700 hover:border-gold-500 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Ganti Metode</span>
                  </button>
                </div>

                {/* Countdown Progress Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Ref: <strong className="font-mono dark:text-slate-200 text-slate-700">{invoiceRef}</strong></span>
                    <span>Selesaikan dalam <strong className="text-amber-500 font-mono">{formatTimer(timeLeft)}</strong></span>
                  </div>
                  <div className="w-full h-1.5 rounded-full dark:bg-slate-800 bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold-500 to-amber-500 transition-all duration-1000"
                      style={{ width: `${timerProgress}%` }}
                    />
                  </div>
                </div>

                {/* QR Code Card with CSS Scan Animation */}
                <div className="text-center space-y-3">
                  <div className="inline-block p-4 rounded-2xl bg-white shadow-xl border-2 border-gold-500/40 relative overflow-hidden">
                    <div className="w-48 h-48 sm:w-52 sm:h-52 mx-auto relative flex items-center justify-center bg-white p-2">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${qrPayload}`}
                        alt="QR Pembayaran Resmi Eloria"
                        className="w-full h-full object-contain"
                      />
                      {/* Pure CSS scan line */}
                      <div className="qr-scan-line" />
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                    Pindai kode QR di atas menggunakan aplikasi {getMethodLabel()} Anda. Setelah melakukan pembayaran, wajib tekan tombol <strong className="text-gold-500">Sudah Dibayar</strong> di bawah ini untuk verifikasi transaksi.
                  </p>
                </div>

                {/* Extra VA Info if Virtual Account */}
                {selectedMethod === 'va' && (
                  <div className="p-3.5 rounded-xl border dark:bg-[#17223B] bg-white dark:border-white/10 border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                        Nomor {selectedBank.toUpperCase()} Virtual Account
                      </span>
                      <span className="font-mono text-sm sm:text-base font-bold dark:text-white text-slate-900">
                        {VA_NUMBERS[selectedBank]}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(VA_NUMBERS[selectedBank])}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold dark:border-white/15 border-slate-300 dark:bg-white/5 bg-slate-100 hover:border-gold-500"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Disalin' : 'Salin'}</span>
                    </button>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleConfirmPaid}
                    className="flex-1 py-3.5 px-5 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Sudah Dibayar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCancelUnpaid(false)}
                    className="px-5 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider border dark:border-rose-500/30 border-rose-300 text-rose-500 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  >
                    Batalkan
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
