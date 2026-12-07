import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { TAHUN_AJARAN } from '../constants';
import { api } from '../services/api';

const CekStatus: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResult(null);
    try {
      const res = await api.lookupSiswa(query.trim());
      setResult(res);
    } catch {
      alert('Terjadi kesalahan koneksi ke server.');
    } finally {
      setLoading(false);
    }
  };

  const buildWhatsAppUrl = (student: any, sudahWawancara: boolean) => {
    const pesan = [
      `*BUKTI PENDAFTARAN SPMB ${TAHUN_AJARAN}*`,
      `*SMK DWIJA PRAJA KOTA PEKALONGAN*`,
      ``,
      `No. Pendaftaran : *${student.nomorPendaftaran}*`,
      `Nama Lengkap : *${student.nama}*`,
      `Asal Sekolah : ${student.asalSekolah || '-'}`,
      `Pilihan Jurusan 1 : ${student.pilihanJurusan1 || '-'}`,
      `Pilihan Jurusan 2 : ${student.pilihanJurusan2 || '-'}`,
      `Jadwal Seleksi : ${student.jadwalSeleksi || '-'}`,
      `Status Wawancara : ${sudahWawancara ? 'Sudah Selesai' : 'Belum Wawancara'}`,
      student.pdfUrl && student.pdfUrl.startsWith('http')
        ? `Unduh Bukti PDF : ${student.pdfUrl}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/?text=${encodeURIComponent(pesan)}`;
  };

  return (
    <div className="py-14 bg-slate-50 min-h-screen">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-900 px-8 py-10 text-white border-b-4 border-blue-500">
            <div className="inline-block px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-black uppercase tracking-widest mb-3">
              Layanan Mandiri
            </div>
            <h2 className="text-2xl md:text-3xl font-black">
              Cek Status & Unduh Bukti SPMB {TAHUN_AJARAN}
            </h2>
            <p className="text-slate-300 mt-2 text-sm">
              Masukkan <strong>Nomor Pendaftaran</strong> (contoh: 250) atau <strong>Nama Lengkap</strong> calon peserta didik.
            </p>
          </div>

          <div className="p-8 md:p-10 space-y-8">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ketik No. Pendaftaran atau Nama Lengkap..."
                required
                className="flex-1 px-4 py-3.5 rounded-xl border border-slate-300 text-slate-800 font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-7 py-3.5 bg-blue-600 text-white rounded-xl font-black hover:bg-blue-700 transition shadow-lg shadow-blue-600/25 disabled:opacity-60"
              >
                {loading ? 'Mencari...' : 'Cek Data'}
              </button>
            </form>

            {result && !result.found && (
              <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-center space-y-3">
                <p className="text-red-700 font-bold">
                  Data pendaftaran tidak ditemukan.
                </p>
                <p className="text-xs text-red-600">
                  Pastikan nomor pendaftaran atau ejaan nama sudah sesuai, atau lakukan pendaftaran baru.
                </p>
                <Link
                  to="/register"
                  className="inline-block px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition"
                >
                  Daftar Sekarang
                </Link>
              </div>
            )}

            {result && result.found && result.student && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <div className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
                      Tahap 1: Pendaftaran Online
                    </div>
                    <div className="text-sm font-extrabold text-emerald-950 mt-1">
                      Terverifikasi & Tersimpan
                    </div>
                  </div>
                  <div
                    className={`p-4 rounded-2xl border ${
                      result.sudahWawancara
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-amber-50 border-amber-200'
                    }`}
                  >
                    <div
                      className={`text-[11px] font-black uppercase tracking-wider ${
                        result.sudahWawancara ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      Tahap 2: Tes Wawancara
                    </div>
                    <div
                      className={`text-sm font-extrabold mt-1 ${
                        result.sudahWawancara ? 'text-emerald-950' : 'text-amber-950'
                      }`}
                    >
                      {result.sudahWawancara
                        ? `Sudah Selesai (${result.wawancara?.tanggalWawancara || '-'})`
                        : 'Belum Mengisi Form Wawancara'}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-3 text-sm">
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">Nomor Pendaftaran</span>
                    <span className="font-black text-blue-600">
                      {result.student.nomorPendaftaran}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">Nama Lengkap</span>
                    <span className="font-bold text-slate-900 text-right">
                      {result.student.nama}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">Asal Sekolah</span>
                    <span className="font-semibold text-slate-800 text-right">
                      {result.student.asalSekolah || '-'}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">Pilihan Jurusan 1</span>
                    <span className="font-bold text-slate-900 text-right">
                      {result.student.pilihanJurusan1 || '-'}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">Pilihan Jurusan 2</span>
                    <span className="font-semibold text-slate-800 text-right">
                      {result.student.pilihanJurusan2 || '-'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Jadwal Seleksi</span>
                    <span className="font-bold text-amber-700 text-right">
                      {result.student.jadwalSeleksi || '-'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.student.pdfUrl && result.student.pdfUrl.startsWith('http') && (
                    <a
                      href={result.student.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="py-3.5 px-5 bg-blue-600 text-white rounded-xl font-bold text-sm text-center hover:bg-blue-700 transition shadow-md"
                    >
                      Unduh Bukti Pendaftaran (PDF)
                    </a>
                  )}

                  <a
                    href={buildWhatsAppUrl(result.student, result.sudahWawancara)}
                    target="_blank"
                    rel="noreferrer"
                    className="py-3.5 px-5 bg-emerald-600 text-white rounded-xl font-bold text-sm text-center hover:bg-emerald-700 transition shadow-md"
                  >
                    Kirim Ringkasan ke WhatsApp
                  </a>

                  {!result.sudahWawancara && (
                    <Link
                      to="/wawancara"
                      className="sm:col-span-2 py-3.5 px-5 bg-amber-500 text-slate-950 rounded-xl font-black text-sm text-center hover:bg-amber-400 transition shadow-md"
                    >
                      Lanjut Isi Form Tes Wawancara
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CekStatus;
