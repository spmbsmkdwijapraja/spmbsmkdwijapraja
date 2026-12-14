import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { TAHUN_AJARAN } from '../constants';
import { api } from '../services/api';

const CekStatus: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchStatus = async (searchValue: string) => {
    const clean = searchValue.trim();
    if (!clean) return;

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.lookupSiswa(clean);
      setResult(res);
    } catch {
      setErrorMsg('Terjadi kesalahan koneksi ke server. Silakan periksa internet Anda.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialQuery = searchParams.get('q');
    if (initialQuery) {
      setQuery(initialQuery);
      fetchStatus(initialQuery);
    }
  }, [searchParams]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);
    await fetchStatus(query);
  };

  const buildWhatsAppUrl = (
    student: any,
    sudahWawancara: boolean,
    pdfPendaftaran: string,
    pdfWawancara: string
  ) => {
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
      pdfPendaftaran ? `Bukti Pendaftaran (PDF) : ${pdfPendaftaran}` : '',
      pdfWawancara ? `Bukti Wawancara (PDF) : ${pdfWawancara}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/?text=${encodeURIComponent(pesan)}`;
  };

  const pdfPendaftaranUrl =
    result?.pdfPendaftaranUrl || result?.student?.pdfUrl || '';
  const pdfWawancaraUrl =
    result?.pdfWawancaraUrl || result?.wawancara?.pdfWawancaraUrl || '';

  return (
    <div className="py-8 md:py-12 bg-slate-50 min-h-screen">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-blue-600 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-xs transition"
          >
            <span>←</span> Beranda
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-900 px-6 sm:px-8 py-8 sm:py-10 text-white border-b-4 border-blue-500">
            <div className="inline-block px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-black uppercase tracking-widest mb-3">
              Layanan Mandiri
            </div>
            <h2 className="text-2xl md:text-3xl font-black">
              Cek Status &amp; Unduh Bukti SPMB {TAHUN_AJARAN}
            </h2>
            <p className="text-slate-300 mt-2 text-sm">
              Masukkan <strong>Nomor Pendaftaran</strong> (contoh: 250) atau{' '}
              <strong>Nama Lengkap</strong> untuk mengunduh Bukti Pendaftaran dan Bukti Wawancara (PDF).
            </p>
          </div>

          <div className="p-6 sm:p-8 md:p-10 space-y-8">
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

            {errorMsg && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs font-bold text-red-700 text-center">
                {errorMsg}
              </div>
            )}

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
                      Terverifikasi &amp; Tersimpan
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

                <div className="bg-slate-50 rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-3 text-sm">
                  <div className="flex justify-between gap-4 border-b border-slate-200 pb-2.5">
                    <span className="text-slate-500 shrink-0">Nomor Pendaftaran</span>
                    <span className="font-black text-blue-600 text-right">
                      {result.student.nomorPendaftaran}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-slate-200 pb-2.5">
                    <span className="text-slate-500 shrink-0">Nama Lengkap</span>
                    <span className="font-bold text-slate-900 text-right">
                      {result.student.nama}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-slate-200 pb-2.5">
                    <span className="text-slate-500 shrink-0">Asal Sekolah</span>
                    <span className="font-semibold text-slate-800 text-right">
                      {result.student.asalSekolah || '-'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-slate-200 pb-2.5">
                    <span className="text-slate-500 shrink-0">Pilihan Jurusan 1</span>
                    <span className="font-bold text-slate-900 text-right">
                      {result.student.pilihanJurusan1 || '-'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-slate-200 pb-2.5">
                    <span className="text-slate-500 shrink-0">Pilihan Jurusan 2</span>
                    <span className="font-semibold text-slate-800 text-right">
                      {result.student.pilihanJurusan2 || '-'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500 shrink-0">Jadwal Seleksi</span>
                    <span className="font-bold text-amber-700 text-right">
                      {result.student.jadwalSeleksi || '-'}
                    </span>
                  </div>
                </div>

                {/* Tombol Unduh File PDF dari Folder Autocrat */}
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {pdfPendaftaranUrl ? (
                      <a
                        href={pdfPendaftaranUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="py-3.5 px-5 bg-blue-600 text-white rounded-xl font-bold text-sm text-center hover:bg-blue-700 transition shadow-md flex items-center justify-center gap-2"
                      >
                        Download Bukti Pendaftaran (PDF)
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fetchStatus(result.student.nomorPendaftaran)}
                        className="py-3.5 px-5 bg-slate-200 text-slate-700 rounded-xl font-bold text-sm text-center hover:bg-slate-300 transition"
                      >
                        PDF Pendaftaran Diproses — Klik Cek Ulang
                      </button>
                    )}

                    {result.sudahWawancara &&
                      (pdfWawancaraUrl ? (
                        <a
                          href={pdfWawancaraUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="py-3.5 px-5 bg-amber-500 text-slate-950 rounded-xl font-black text-sm text-center hover:bg-amber-400 transition shadow-md flex items-center justify-center gap-2"
                        >
                          Download Bukti Wawancara (PDF)
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fetchStatus(result.student.nomorPendaftaran)}
                          className="py-3.5 px-5 bg-amber-100 text-amber-900 rounded-xl font-bold text-sm text-center hover:bg-amber-200 transition"
                        >
                          PDF Wawancara Diproses — Klik Cek Ulang
                        </button>
                      ))}
                  </div>

                  <a
                    href={buildWhatsAppUrl(
                      result.student,
                      result.sudahWawancara,
                      pdfPendaftaranUrl,
                      pdfWawancaraUrl
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full py-3.5 px-5 bg-emerald-600 text-white rounded-xl font-bold text-sm text-center hover:bg-emerald-700 transition shadow-md"
                  >
                    Kirim Ringkasan &amp; Link PDF ke WhatsApp
                  </a>

                  {!result.sudahWawancara && (
                    <Link
                      to="/wawancara"
                      className="block w-full py-3.5 px-5 bg-amber-500 text-slate-950 rounded-xl font-black text-sm text-center hover:bg-amber-400 transition shadow-md"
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
