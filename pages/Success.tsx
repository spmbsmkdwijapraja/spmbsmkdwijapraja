import React, { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { TAHUN_AJARAN } from '../constants';
import { api } from '../services/api';

interface RegistrationSummary {
  nomorPendaftaran: string;
  nama?: string;
  asalSekolah?: string;
  pilihanJurusan1?: string;
  pilihanJurusan2?: string;
  jadwalSeleksi?: string;
  pdfUrl?: string;
}

const Success: React.FC = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const stateObj = (location.state || {}) as Record<string, any>;
  const nestedData = (stateObj.registration || stateObj.data || stateObj) as Record<string, any>;

  const initialRegNo =
    nestedData.nomorPendaftaran ||
    searchParams.get('q') ||
    searchParams.get('no') ||
    '';

  const [info, setInfo] = useState<RegistrationSummary>({
    nomorPendaftaran: initialRegNo,
    nama: nestedData.nama || '',
    asalSekolah: nestedData.asalSekolah || '',
    pilihanJurusan1: nestedData.pilihanJurusan1 || '',
    pilihanJurusan2: nestedData.pilihanJurusan2 || '',
    jadwalSeleksi: nestedData.jadwalSeleksi || '',
    pdfUrl: nestedData.pdfUrl || '',
  });

  const [checkingPdf, setCheckingPdf] = useState(false);
  const [copied, setCopied] = useState(false);

  const syncFromServer = async (regNoTarget: string) => {
    if (!regNoTarget) return;
    setCheckingPdf(true);
    try {
      const res = await api.lookupSiswa(regNoTarget);
      if (res.success && res.found && res.student) {
        const resolvedPdf =
          res.pdfPendaftaranUrl ||
          (res.student.pdfUrl && res.student.pdfUrl.startsWith('http')
            ? res.student.pdfUrl
            : '');

        setInfo((prev) => ({
          nomorPendaftaran: res.student.nomorPendaftaran || prev.nomorPendaftaran,
          nama: res.student.nama || prev.nama,
          asalSekolah: res.student.asalSekolah || prev.asalSekolah,
          pilihanJurusan1: res.student.pilihanJurusan1 || prev.pilihanJurusan1,
          pilihanJurusan2: res.student.pilihanJurusan2 || prev.pilihanJurusan2,
          jadwalSeleksi: res.student.jadwalSeleksi || prev.jadwalSeleksi,
          pdfUrl: resolvedPdf || prev.pdfUrl,
        }));
      }
    } catch {
      // Abaikan gangguan jaringan sementara; user masih bisa klik tombol cek ulang
    } finally {
      setCheckingPdf(false);
    }
  };

  useEffect(() => {
    if (initialRegNo && (!info.pdfUrl || !info.nama)) {
      syncFromServer(initialRegNo);
    }
  }, [initialRegNo]);

  const handleCopyRegNo = () => {
    if (!info.nomorPendaftaran) return;
    navigator.clipboard?.writeText(info.nomorPendaftaran);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hasValidPdf = Boolean(info.pdfUrl && info.pdfUrl.startsWith('http'));

  const buildWhatsAppShareUrl = () => {
    const lines = [
      `*BUKTI PENDAFTARAN SPMB ${TAHUN_AJARAN}*`,
      `*SMK DWIJA PRAJA KOTA PEKALONGAN*`,
      ``,
      `No. Pendaftaran : *${info.nomorPendaftaran || '-'}*`,
      info.nama ? `Nama Lengkap : *${info.nama}*` : '',
      info.asalSekolah ? `Asal Sekolah : ${info.asalSekolah}` : '',
      info.pilihanJurusan1 ? `Pilihan Jurusan 1 : ${info.pilihanJurusan1}` : '',
      info.pilihanJurusan2 ? `Pilihan Jurusan 2 : ${info.pilihanJurusan2}` : '',
      info.jadwalSeleksi ? `Jadwal Seleksi : ${info.jadwalSeleksi}` : '',
      hasValidPdf ? `Unduh Bukti PDF : ${info.pdfUrl}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/?text=${encodeURIComponent(lines)}`;
  };

  return (
    <div className="py-8 md:py-12 bg-slate-50 min-h-screen">
      <div className="container mx-auto px-4 max-w-xl">
        <div className="mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-blue-600 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-xs transition"
          >
            <span>←</span> Beranda
          </Link>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 animate-scaleIn">
          {/* Header Sukses */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-8 sm:p-10 text-center text-white">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-5">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-3xl font-black mb-1">Pendaftaran Berhasil!</h2>
            <p className="text-blue-100 font-medium text-sm">
              Data calon murid baru SPMB {TAHUN_AJARAN} telah tercatat.
            </p>
          </div>

          <div className="p-6 sm:p-8 md:p-10 space-y-6">
            {/* Kotak Nomor Pendaftaran dengan Tombol Salin */}
            <div className="bg-slate-50 p-6 rounded-3xl border-2 border-dashed border-slate-200 text-center">
              <p className="text-[11px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">
                Nomor Pendaftaran Anda
              </p>
              <div className="flex items-center justify-center gap-2.5">
                <span className="text-3xl font-black text-blue-600">
                  {info.nomorPendaftaran || '-'}
                </span>
                {info.nomorPendaftaran && (
                  <button
                    type="button"
                    onClick={handleCopyRegNo}
                    className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 text-xs font-bold text-slate-700 shadow-xs transition"
                  >
                    {copied ? '✓ Tersalin' : 'Salin'}
                  </button>
                )}
              </div>
              {info.nama && (
                <div className="text-base font-extrabold text-slate-800 mt-2">
                  {info.nama}
                </div>
              )}
              {info.jadwalSeleksi && (
                <div className="mt-3 inline-block px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800">
                  Jadwal Seleksi: {info.jadwalSeleksi}
                </div>
              )}
            </div>

            {/* Ringkasan Pilihan Jurusan */}
            {(info.pilihanJurusan1 || info.pilihanJurusan2) && (
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 text-xs space-y-2">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 shrink-0">Pilihan Jurusan 1</span>
                  <span className="font-bold text-slate-800 text-right">{info.pilihanJurusan1 || '-'}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 shrink-0">Pilihan Jurusan 2</span>
                  <span className="font-semibold text-slate-700 text-right">{info.pilihanJurusan2 || '-'}</span>
                </div>
              </div>
            )}

            {/* Tombol Unduh PDF Autocrat */}
            <div className="space-y-3">
              {hasValidPdf ? (
                <a
                  href={info.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-4 px-5 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition shadow-xl shadow-blue-600/30 flex items-center justify-center gap-3 active:scale-95"
                >
                  <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download Bukti Pendaftaran (PDF)
                </a>
              ) : (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-3">
                  <p className="text-xs text-amber-900 font-medium leading-relaxed">
                    File PDF bukti pendaftaran sedang dibuat otomatis oleh sistem (sekitar 15–30 detik). Klik tombol di bawah untuk memuat tautan PDF Anda:
                  </p>
                  <button
                    type="button"
                    onClick={() => syncFromServer(info.nomorPendaftaran)}
                    disabled={checkingPdf}
                    className="w-full py-3 px-4 bg-amber-500 text-slate-950 rounded-xl font-black text-sm hover:bg-amber-400 transition disabled:opacity-60"
                  >
                    {checkingPdf ? 'Memeriksa File PDF...' : 'Muat Link Bukti Pendaftaran (PDF)'}
                  </button>
                </div>
              )}

              {/* Tombol Kirim ke WhatsApp */}
              <a
                href={buildWhatsAppShareUrl()}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3.5 px-5 bg-emerald-600 text-white rounded-2xl font-bold text-sm hover:bg-emerald-700 transition shadow-md flex items-center justify-center gap-2"
              >
                Simpan / Kirim Ringkasan ke WhatsApp
              </a>

              {/* Tautan Lanjutan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <Link
                  to="/wawancara"
                  className="py-3 px-4 bg-slate-900 text-white rounded-xl font-bold text-xs text-center hover:bg-slate-800 transition"
                >
                  Lanjut Tes Wawancara
                </Link>
                <Link
                  to={
                    info.nomorPendaftaran
                      ? `/cek-status?q=${encodeURIComponent(info.nomorPendaftaran)}`
                      : '/cek-status'
                  }
                  className="py-3 px-4 bg-slate-100 text-slate-700 rounded-xl font-bold text-xs text-center hover:bg-slate-200 transition"
                >
                  Halaman Cek Status &amp; Bukti
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Success;
