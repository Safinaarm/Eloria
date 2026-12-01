import React, { useState } from 'react';
import { X, CheckCircle, AlertTriangle, Coins, Sparkles, BookOpen, Music, ShoppingBag } from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function VoteModal({ nominee, type, isOpen, onClose, onOpenShop }) {
  const { currentUser, castVote } = useStorage();
  const [voteCount, setVoteCount] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justVoted, setJustVoted] = useState(false);

  if (!isOpen || !nominee) return null;

  const currentBalance = currentUser?.ballotBalance || 0;
  const count = parseInt(voteCount, 10) || 0;
  const hasEnough = currentBalance >= count && count > 0;
  const remainingBalance = Math.max(0, currentBalance - count);

  const presets = [1, 5, 10, 25, 50];

  const handleVoteSubmit = (e) => {
    e.preventDefault();
    if (!hasEnough) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const result = castVote({
        nomineeId: nominee.id,
        type,
        ballotCount: count,
        category: nominee.category,
        title: nominee.title,
      });

      setIsSubmitting(false);
      if (result.success) {
        setJustVoted(true);
        setTimeout(() => {
          setJustVoted(false);
          onClose();
        }, 1800);
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl border shadow-2xl p-6 sm:p-8 overflow-hidden transition-all duration-300 dark:bg-slate-900/95 bg-white/95 dark:border-gold-500/30 border-slate-200 dark:text-slate-100 text-slate-800">
        
        {/* Decorative background glow */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl transition-colors dark:text-slate-400 text-slate-500 dark:hover:bg-white/10 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        {justVoted ? (
          /* Success state */
          <div className="py-12 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-gold-500/20 border border-gold-500/50 flex items-center justify-center mx-auto shadow-lg shadow-gold-500/20">
              <Sparkles className="w-8 h-8 text-gold-500 animate-spin" style={{ animationDuration: '3s' }} />
            </div>
            <h3 className="font-serif text-2xl font-bold dark:text-white text-slate-900">Suara Resmi Tercatat!</h3>
            <p className="text-sm dark:text-slate-300 text-slate-600 max-w-sm mx-auto">
              Terima kasih, <span className="font-semibold text-gold-500">{currentUser?.name || 'Voter'}</span>. Sebanyak <span className="font-bold text-gold-500">{count} ballot</span> telah diberikan kepada:
            </p>
            <div className="p-3 rounded-xl border inline-block font-serif dark:bg-slate-950 bg-amber-50 dark:border-white/10 border-amber-200 text-gold-600 dark:text-gold-300">
              {nominee.title}
            </div>
          </div>
        ) : (
          /* Normal Voting Form */
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-500 mb-1">
              {type === 'book' ? <BookOpen className="w-4 h-4" /> : <Music className="w-4 h-4" />}
              <span>VOTERA Official Ballot</span>
            </div>
            
            <h2 className="font-serif text-2xl font-bold dark:text-white text-slate-900 mb-4">
              Konfirmasi Pemberian Suara
            </h2>

            {/* Candidate Summary Card */}
            <div className="flex gap-4 p-3.5 rounded-2xl border mb-6 dark:bg-slate-950/80 bg-slate-50 dark:border-white/10 border-slate-200">
              <img
                src={nominee.coverUrl}
                alt={nominee.title}
                className="w-16 h-20 sm:w-20 sm:h-24 object-cover rounded-xl shadow-md border dark:border-white/10 border-slate-200 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <span className="inline-block text-[10px] font-bold text-gold-500 bg-gold-500/10 px-2 py-0.5 rounded border border-gold-500/20 mb-1">
                  {nominee.category}
                </span>
                <h4 className="font-serif font-bold dark:text-white text-slate-900 text-base truncate">
                  {nominee.title}
                </h4>
                <p className="text-xs text-slate-400 truncate mb-1">
                  {type === 'book' ? `Penulis: ${nominee.author}` : `Artis: ${nominee.artist}`}
                </p>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Total Suara: <span className="font-bold text-gold-500">{nominee.votesCount?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleVoteSubmit} className="space-y-5">
              
              {/* Preset vote buttons */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Tentukan Jumlah Ballot:
                </label>
                <div className="grid grid-cols-5 gap-2 mb-2">
                  {presets.map((val) => (
                    <button
                      type="button"
                      key={val}
                      onClick={() => setVoteCount(val)}
                      className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                        voteCount === val
                          ? 'bg-gradient-to-r from-gold-500 to-amber-600 text-slate-950 border-gold-400 shadow-md shadow-gold-500/20'
                          : 'dark:bg-slate-800 bg-slate-100 hover:border-gold-500/40 text-slate-700 dark:text-slate-300 dark:border-white/10 border-slate-200'
                      }`}
                    >
                      {val} {val === 1 ? 'Vote' : 'Votes'}
                    </button>
                  ))}
                </div>

                {/* Custom numeric input */}
                <div className="relative mt-2">
                  <input
                    type="number"
                    min="1"
                    max={currentBalance || 99999}
                    value={voteCount}
                    onChange={(e) => setVoteCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full rounded-xl px-4 py-2.5 text-sm border focus:outline-none focus:border-gold-500 dark:bg-slate-800 bg-slate-50 dark:border-white/10 border-slate-300 dark:text-white text-slate-900"
                    placeholder="Atau masukkan jumlah kustom..."
                  />
                  <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-semibold">
                    Ballot
                  </span>
                </div>
              </div>

              {/* Balance Calculation Box */}
              <div className="p-3.5 rounded-2xl border space-y-2 text-xs dark:bg-slate-950 bg-slate-50 dark:border-white/10 border-slate-200">
                <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
                  <span>Saldo Ballot ({currentUser?.name || 'Tamu'}):</span>
                  <span className="font-bold dark:text-white text-slate-900 flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5 text-gold-500" />
                    {currentBalance} Ballot
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
                  <span>Jumlah yang akan dialokasikan:</span>
                  <span className="font-bold text-gold-500">-{count} Ballot</span>
                </div>
                <div className="border-t dark:border-white/10 border-slate-200 pt-2 flex justify-between items-center font-bold">
                  <span className="dark:text-slate-200 text-slate-700">Sisa Saldo Setelah Vote:</span>
                  <span className={remainingBalance < 0 ? 'text-rose-500' : 'text-gold-500'}>
                    {remainingBalance} Ballot
                  </span>
                </div>
              </div>

              {/* Insufficient balance warning & Top-Up CTA */}
              {!hasEnough && (
                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start justify-between gap-3 text-xs">
                  <div className="flex items-start gap-2 text-rose-500">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Saldo Ballot Tidak Mencukupi</p>
                      <p className="text-[11px] opacity-80">
                        Anda butuh {count} ballot, saldo saat ini {currentBalance}.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onOpenShop) onOpenShop();
                    }}
                    className="flex-shrink-0 px-3 py-1.5 rounded-xl bg-gradient-to-r from-gold-500 to-amber-600 text-slate-950 font-bold hover:scale-105 transition-transform flex items-center gap-1.5 shadow-md"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Beli Ballot
                  </button>
                </div>
              )}

              {/* Submit Vote Button */}
              <button
                type="submit"
                disabled={!hasEnough || isSubmitting}
                className={`w-full py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  hasEnough && !isSubmitting
                    ? 'bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-950 shadow-gold-500/25 active:scale-[0.99]'
                    : 'dark:bg-slate-800 bg-slate-200 dark:text-slate-500 text-slate-400 cursor-not-allowed border dark:border-white/5 border-slate-300'
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                {isSubmitting ? 'Memproses Ballot...' : `Berikan ${count} Vote Sekarang`}
              </button>

            </form>
          </div>
        )}

      </div>
    </div>
  );
}
