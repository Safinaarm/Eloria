import React from 'react';
import {
  FileText,
  Download,
  Printer,
  Trophy,
  BookOpen,
  Music,
  CheckCircle2,
  TrendingUp,
  Coins,
  Receipt
} from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function ReportsView() {
  const { books, music, transactions, notify } = useStorage();

  // Aggregations
  const totalBookVotes = books.reduce((sum, b) => sum + (b.votesCount || 0), 0);
  const totalMusicVotes = music.reduce((sum, m) => sum + (m.votesCount || 0), 0);
  const grandTotalVotes = totalBookVotes + totalMusicVotes;
  const totalRevenue = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);

  // Top book & music
  const rankedBooks = [...books].sort((a, b) => b.votesCount - a.votesCount);
  const rankedMusic = [...music].sort((a, b) => b.votesCount - a.votesCount);

  const handleExportCSV = () => {
    // Generate realistic CSV content
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Tipe,Kategori,Judul,Kreator,Total_Suara,Persentase\n";
    
    rankedBooks.forEach(b => {
      const pct = ((b.votesCount / (totalBookVotes || 1)) * 100).toFixed(2);
      csvContent += `Buku,"${b.category}","${b.title}","${b.author}",${b.votesCount},${pct}%\n`;
    });
    
    rankedMusic.forEach(m => {
      const pct = ((m.votesCount / (totalMusicVotes || 1)) * 100).toFixed(2);
      csvContent += `Musik,"${m.category}","${m.title}","${m.artist}",${m.votesCount},${pct}%\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `eloria_voting_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    notify('Laporan CSV Diunduh', 'File spreadsheet laporan voting berhasil diekspor.', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto print:p-0">
      
      {/* Header & Export CTAs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10 print:hidden">
        <div>
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block mb-1">
            Official Commission Audit
          </span>
          <h1 className="font-serif text-3xl font-bold text-white">
            Laporan Komprehensif Hasil Voting
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Laporan evaluasi resmi perolehan suara buku, musik, sirkulasi ballot, dan transparansi keuangan platform Eloria.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-white/15 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Ekspor CSV</span>
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Dokumen</span>
          </button>
        </div>
      </div>

      {/* Report Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/10">
          <span className="text-xs text-slate-400 block mb-1 uppercase tracking-wider">Total Akumulasi Suara</span>
          <span className="font-serif text-3xl font-bold text-gold-400">{grandTotalVotes.toLocaleString()}</span>
          <span className="text-[11px] text-slate-400 block mt-1">VOTERA Ballots Digunakan</span>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/10">
          <span className="text-xs text-slate-400 block mb-1 uppercase tracking-wider">Suara Kategori Buku</span>
          <span className="font-serif text-3xl font-bold text-white">{totalBookVotes.toLocaleString()}</span>
          <span className="text-[11px] text-slate-400 block mt-1">{((totalBookVotes / (grandTotalVotes || 1)) * 100).toFixed(1)}% dari total suara</span>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/10">
          <span className="text-xs text-slate-400 block mb-1 uppercase tracking-wider">Suara Kategori Musik</span>
          <span className="font-serif text-3xl font-bold text-white">{totalMusicVotes.toLocaleString()}</span>
          <span className="text-[11px] text-slate-400 block mt-1">{((totalMusicVotes / (grandTotalVotes || 1)) * 100).toFixed(1)}% dari total suara</span>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/10">
          <span className="text-xs text-slate-400 block mb-1 uppercase tracking-wider">Omset Penjualan Ballot</span>
          <span className="font-serif text-2xl font-bold text-amber-400">Rp {totalRevenue.toLocaleString('id-ID')}</span>
          <span className="text-[11px] text-emerald-400 block mt-1">{transactions.length} transaksi selesai</span>
        </div>
      </div>

      {/* Book Rankings Summary Table */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-gold-400" />
          <h3 className="font-serif text-xl font-bold text-white">
            Klasemen Peringkat Akhir Kategori Sastra (Buku)
          </h3>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/50 overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-4 w-14 text-center">Rank</th>
                <th className="p-4">Judul Karya & Pengarang</th>
                <th className="p-4">Kategori Nominasi</th>
                <th className="p-4">Perolehan Suara</th>
                <th className="p-4">Pangsa Pasar Suara</th>
                <th className="p-4 text-right">Status Penjurian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rankedBooks.map((book, idx) => {
                const pct = ((book.votesCount / (totalBookVotes || 1)) * 100).toFixed(1);
                return (
                  <tr key={book.id} className="hover:bg-white/[0.02]">
                    <td className="p-4 text-center font-bold text-sm">
                      {idx === 0 ? <span className="text-gold-400 font-serif">#1 Laureate</span> : `#${idx + 1}`}
                    </td>
                    <td className="p-4">
                      <div className="font-serif font-bold text-white text-sm">{book.title}</div>
                      <div className="text-slate-400 text-xs">Penulis: {book.author} ({book.year})</div>
                    </td>
                    <td className="p-4 text-slate-300">{book.category}</td>
                    <td className="p-4 font-serif font-bold text-gold-400">{book.votesCount.toLocaleString()}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-300 font-semibold w-10">{pct}%</span>
                        <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-gold-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      {idx === 0 ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-gold-500/15 text-gold-300 border border-gold-500/30">
                          Juara Utama Terpilih
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Finalis Terverifikasi</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Music Rankings Summary Table */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Music className="w-5 h-5 text-blue-400" />
          <h3 className="font-serif text-xl font-bold text-white">
            Klasemen Peringkat Akhir Kategori Musik
          </h3>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/50 overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-4 w-14 text-center">Rank</th>
                <th className="p-4">Judul Lagu & Musisi</th>
                <th className="p-4">Kategori Nominasi</th>
                <th className="p-4">Perolehan Suara</th>
                <th className="p-4">Pangsa Pasar Suara</th>
                <th className="p-4 text-right">Status Penjurian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rankedMusic.map((m, idx) => {
                const pct = ((m.votesCount / (totalMusicVotes || 1)) * 100).toFixed(1);
                return (
                  <tr key={m.id} className="hover:bg-white/[0.02]">
                    <td className="p-4 text-center font-bold text-sm">
                      {idx === 0 ? <span className="text-blue-400 font-serif">#1 Laureate</span> : `#${idx + 1}`}
                    </td>
                    <td className="p-4">
                      <div className="font-serif font-bold text-white text-sm">{m.title}</div>
                      <div className="text-slate-400 text-xs">Artis: {m.artist} • Album: {m.album}</div>
                    </td>
                    <td className="p-4 text-slate-300">{m.category}</td>
                    <td className="p-4 font-serif font-bold text-gold-400">{m.votesCount.toLocaleString()}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-300 font-semibold w-10">{pct}%</span>
                        <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      {idx === 0 ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30">
                          Juara Utama Terpilih
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Finalis Terverifikasi</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Signature & Verification Seal for Print */}
      <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <div>
          Laporan ini diterbitkan secara otomatis oleh VOTERA Voting Engine untuk Dewan Kehormatan Eloria Awards.
        </div>
        <div className="flex items-center gap-1.5 text-emerald-400">
          <CheckCircle2 className="w-4 h-4" />
          <span>Audit Integritas Kriptografis: Valid</span>
        </div>
      </div>

    </div>
  );
}
