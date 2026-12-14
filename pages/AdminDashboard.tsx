import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TAHUN_AJARAN } from '../constants';
import { api } from '../services/api';

interface PendaftarRow {
  id: number;
  timestamp: string;
  nomorPendaftaran: string;
  nama: string;
  jenisKelamin: string;
  asalSekolah: string;
  teleponSiswa: string;
  teleponOrtuWali: string;
  pilihanJurusan1: string;
  pilihanJurusan2: string;
  petugasPendaftaran: string;
  jadwalSeleksi: string;
  pdfUrl: string;
}

interface WawancaraRow {
  id: number;
  timestamp: string;
  nomorPendaftaran: string;
  namaSiswa: string;
  nik: string;
  nisn: string;
  penerimaKIP: string;
  butaWarna: string;
  petugasWawancara: string;
  pdfWawancaraUrl: string;
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'pendaftaran' | 'wawancara'>('pendaftaran');
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterJurusan, setFilterJurusan] = useState('SEMUA');

  const [pendaftarList, setPendaftarList] = useState<PendaftarRow[]>([]);
  const [wawancaraList, setWawancaraList] = useState<WawancaraRow[]>([]);

  const loadAllData = async () => {
    setLoading(true);
    setErrorBanner('');
    try {
      const apiAny = api as Record<string, any>;
      const [resReg, resWaw] = await Promise.all([
        typeof apiAny.getRegistrations === 'function'
          ? apiAny.getRegistrations()
          : Promise.resolve({ success: false, list: [] }),
        typeof apiAny.getWawancaraList === 'function'
          ? apiAny.getWawancaraList()
          : Promise.resolve({ success: false, list: [] }),
      ]);

      if (resReg?.success && Array.isArray(resReg.list)) {
        setPendaftarList(resReg.list.slice().reverse());
      }
      if (resWaw?.success && Array.isArray(resWaw.list)) {
        setWawancaraList(resWaw.list.slice().reverse());
      }
    } catch {
      setErrorBanner('Gagal memuat data dari server Google Sheets. Silakan klik Muat Ulang Data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Peta sinkronisasi data wawancara berdasarkan nomor pendaftaran
  const wawancaraByRegMap = useMemo(() => {
    const map = new Map<string, WawancaraRow>();
    wawancaraList.forEach((item) => {
      const key = (item.nomorPendaftaran || '').toString().trim().toUpperCase();
      if (key && !map.has(key)) {
        map.set(key, item);
      }
      const shortDigits = key.replace(/^.*-0*/, '');
      if (shortDigits && !map.has(shortDigits)) {
        map.set(shortDigits, item);
      }
    });
    return map;
  }, [wawancaraList]);

  const findMatchedWawancara = (regNo: string): WawancaraRow | undefined => {
    const upper = (regNo || '').toString().trim().toUpperCase();
    if (!upper) return undefined;
    const shortDigits = upper.replace(/^.*-0*/, '');
    return wawancaraByRegMap.get(upper) || wawancaraByRegMap.get(shortDigits);
  };

  // Statistik Ringkas
  const stats = useMemo(() => {
    const hitungJurusan = (kode: string) =>
      pendaftarList.filter((p) => (p.pilihanJurusan1 || '').toUpperCase().includes(kode)).length;

    const sudahWawancaraCount = pendaftarList.filter((p) =>
      Boolean(findMatchedWawancara(p.nomorPendaftaran))
    ).length;

    return {
      total: pendaftarList.length,
      sudahWawancara: sudahWawancaraCount,
      dkv: hitungJurusan('DKV'),
      tkl: hitungJurusan('TKL'),
      tpfl: hitungJurusan('TPFL'),
      to: hitungJurusan('TO'),
    };
  }, [pendaftarList, wawancaraByRegMap]);

  const filteredPendaftar = useMemo(() => {
    return pendaftarList.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        (item.nama || '').toLowerCase().includes(q) ||
        (item.nomorPendaftaran || '').toLowerCase().includes(q) ||
        (item.asalSekolah || '').toLowerCase().includes(q);

      const matchJurusan =
        filterJurusan === 'SEMUA' ||
        (item.pilihanJurusan1 || '').toUpperCase().includes(filterJurusan);

      return matchQuery && matchJurusan;
    });
  }, [pendaftarList, searchQuery, filterJurusan]);

  const filteredWawancara = useMemo(() => {
    return wawancaraList.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      return (
        !q ||
        (item.namaSiswa || '').toLowerCase().includes(q) ||
        (item.nomorPendaftaran || '').toLowerCase().includes(q) ||
        (item.nik || '').toString().includes(q) ||
        (item.nisn || '').toString().includes(q)
      );
    });
  }, [wawancaraList, searchQuery]);

  const handleExportCsv = () => {
    const headers = [
      'No Pendaftaran',
      'Nama Lengkap',
      'Jenis Kelamin',
      'Asal Sekolah',
      'No HP Siswa',
      'Pilihan Jurusan 1',
      'Pilihan Jurusan 2',
      'Jadwal Seleksi',
      'Status Wawancara',
      'Link PDF Pendaftaran',
      'Link PDF Wawancara',
    ];

    const rows = filteredPendaftar.map((p) => {
      const waw = findMatchedWawancara(p.nomorPendaftaran);
      return [
        p.nomorPendaftaran,
        p.nama,
        p.jenisKelamin,
        p.asalSekolah,
        (p.teleponSiswa || '').toString().replace(/^'/, ''),
        p.pilihanJurusan1,
        p.pilihanJurusan2,
        p.jadwalSeleksi,
        waw ? 'Sudah Wawancara' : 'Belum Wawancara',
        p.pdfUrl || '',
        waw?.pdfWawancaraUrl || '',
      ];
    });

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((r) =>
          r.map((cell) => `"${(cell ?? '').toString().replace(/"/g, '""')}"`).join(',')
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Rekap_SPMB_SMK_Dwija_Praja_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_session');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('spmb_admin');
    sessionStorage.clear();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Top Navbar Admin */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="container mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-black uppercase tracking-widest text-blue-400">
              Panel Panitia SPMB {TAHUN_AJARAN}
            </div>
            <h1 className="text-lg md:text-xl font-black">
              SMK Dwija Praja Kota Pekalongan
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/"
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold transition"
            >
              Lihat Web Publik
            </Link>
            <button
              type="button"
              onClick={loadAllData}
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold transition disabled:opacity-60"
            >
              {loading ? 'Memuat...' : 'Muat Ulang Data'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-red-600/90 hover:bg-red-600 text-xs font-bold transition"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-6">
        {errorBanner && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-between gap-4 text-xs font-bold text-red-700">
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner('')}
              className="px-2.5 py-1 rounded-lg bg-red-100 hover:bg-red-200 text-red-800 shrink-0"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Kartu Statistik */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard label="Total Pendaftar" value={stats.total} accent="bg-blue-600 text-white" />
          <StatCard label="Sudah Wawancara" value={stats.sudahWawancara} accent="bg-emerald-600 text-white" />
          <StatCard label="Peminat DKV" value={stats.dkv} accent="bg-white text-slate-900" />
          <StatCard label="Peminat TKL" value={stats.tkl} accent="bg-white text-slate-900" />
          <StatCard label="Peminat TPFL" value={stats.tpfl} accent="bg-white text-slate-900" />
          <StatCard label="Peminat TO" value={stats.to} accent="bg-white text-slate-900" />
        </div>

        {/* Kontrol Tab, Pencarian & Ekspor */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('pendaftaran')}
              className={`px-5 py-2.5 rounded-xl text-xs font-black transition ${
                activeTab === 'pendaftaran'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Data Pendaftaran ({pendaftarList.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('wawancara')}
              className={`px-5 py-2.5 rounded-xl text-xs font-black transition ${
                activeTab === 'wawancara'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Data Wawancara ({wawancaraList.length})
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {activeTab === 'pendaftaran' && (
              <select
                value={filterJurusan}
                onChange={(e) => setFilterJurusan(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50 outline-none"
              >
                <option value="SEMUA">Semua Jurusan</option>
                <option value="DKV">DKV</option>
                <option value="TKL">TKL</option>
                <option value="TPFL">TPFL</option>
                <option value="TO">TO</option>
              </select>
            )}

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, no. daftar, atau asal SMP..."
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 w-full sm:w-64 outline-none focus:border-blue-500"
            />

            <button
              type="button"
              onClick={handleExportCsv}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition shrink-0"
            >
              Unduh Rekap CSV
            </button>
          </div>
        </div>

        {/* Tabel Data */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="p-16 text-center text-slate-500 text-sm font-semibold">
              Memuat data pendaftar dan tautan PDF Autocrat...
            </div>
          ) : activeTab === 'pendaftaran' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4">No. Daftar</th>
                    <th className="py-3.5 px-4">Nama Lengkap</th>
                    <th className="py-3.5 px-4">Asal SMP/MTs</th>
                    <th className="py-3.5 px-4">Pilihan 1 &amp; 2</th>
                    <th className="py-3.5 px-4">No. HP Siswa</th>
                    <th className="py-3.5 px-4">Status Wawancara</th>
                    <th className="py-3.5 px-4 text-center">File PDF Autocrat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPendaftar.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400 font-medium">
                        Belum ada data pendaftaran yang cocok.
                      </td>
                    </tr>
                  ) : (
                    filteredPendaftar.map((row) => {
                      const matchedWaw = findMatchedWawancara(row.nomorPendaftaran);
                      const hasPdfDaftar = Boolean(row.pdfUrl && row.pdfUrl.startsWith('http'));
                      const hasPdfWaw = Boolean(
                        matchedWaw?.pdfWawancaraUrl && matchedWaw.pdfWawancaraUrl.startsWith('http')
                      );
                      const rawHp = (row.teleponSiswa || '').toString().replace(/^'/, '').trim();
                      const waNumber = rawHp.replace(/^0/, '62').replace(/\D/g, '');

                      return (
                        <tr key={row.id} className="hover:bg-slate-50/90 transition">
                          <td className="py-3.5 px-4 font-black text-blue-600 whitespace-nowrap">
                            {row.nomorPendaftaran}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900">{row.nama}</div>
                            <div className="text-[11px] text-slate-400">{row.jenisKelamin}</div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 font-medium">
                            {row.asalSekolah || '-'}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-800">{row.pilihanJurusan1 || '-'}</div>
                            <div className="text-[11px] text-slate-500">2: {row.pilihanJurusan2 || '-'}</div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {waNumber ? (
                              <a
                                href={`https://wa.me/${waNumber}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-bold underline decoration-emerald-300"
                                title="Chat WhatsApp Siswa"
                              >
                                {rawHp}
                              </a>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {matchedWaw ? (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                                Sudah Wawancara
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]">
                                Belum Wawancara
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap items-center justify-center gap-2">
                              {hasPdfDaftar ? (
                                <a
                                  href={row.pdfUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-[11px] hover:bg-blue-700 transition whitespace-nowrap"
                                >
                                  PDF Daftar
                                </a>
                              ) : (
                                <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-400 font-semibold text-[11px] whitespace-nowrap">
                                  Daftar Diproses
                                </span>
                              )}

                              {matchedWaw &&
                                (hasPdfWaw ? (
                                  <a
                                    href={matchedWaw.pdfWawancaraUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-black text-[11px] hover:bg-amber-400 transition whitespace-nowrap"
                                  >
                                    PDF Wawancara
                                  </a>
                                ) : (
                                  <span className="px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 font-semibold text-[11px] whitespace-nowrap">
                                    Wawancara Diproses
                                  </span>
                                ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4">No. Daftar</th>
                    <th className="py-3.5 px-4">Nama Siswa</th>
                    <th className="py-3.5 px-4">NIK / NISN</th>
                    <th className="py-3.5 px-4">KIP</th>
                    <th className="py-3.5 px-4">Buta Warna</th>
                    <th className="py-3.5 px-4">Pewawancara</th>
                    <th className="py-3.5 px-4 text-center">Bukti Wawancara</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredWawancara.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400 font-medium">
                        Belum ada data tes wawancara yang cocok.
                      </td>
                    </tr>
                  ) : (
                    filteredWawancara.map((row) => {
                      const hasPdfWaw = Boolean(
                        row.pdfWawancaraUrl && row.pdfWawancaraUrl.startsWith('http')
                      );
                      return (
                        <tr key={row.id} className="hover:bg-slate-50/90 transition">
                          <td className="py-3.5 px-4 font-black text-blue-600 whitespace-nowrap">
                            {row.nomorPendaftaran}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-900">
                            {row.namaSiswa || '-'}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600">
                            <div>NIK: {(row.nik || '-').toString().replace(/^'/, '')}</div>
                            <div className="text-[11px] text-slate-400">
                              NISN: {(row.nisn || '-').toString().replace(/^'/, '')}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-700">
                            {row.penerimaKIP || '-'}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-700">
                            {row.butaWarna || '-'}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600">
                            {row.petugasWawancara || '-'}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            {hasPdfWaw ? (
                              <a
                                href={row.pdfWawancaraUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-block px-3.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-black text-[11px] hover:bg-amber-400 transition whitespace-nowrap"
                              >
                                Download PDF Wawancara
                              </a>
                            ) : (
                              <span className="inline-block px-3 py-1.5 rounded-lg bg-slate-100 text-slate-400 font-semibold text-[11px]">
                                Diproses Autocrat
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: number; accent: string }> = ({
  label,
  value,
  accent,
}) => (
  <div className={`rounded-2xl p-4 border border-slate-200/80 shadow-sm ${accent}`}>
    <div className="text-[11px] font-bold opacity-80">{label}</div>
    <div className="text-2xl font-black mt-1">{value}</div>
  </div>
);

export default AdminDashboard;
