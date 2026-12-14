import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TAHUN_AJARAN } from '../constants';
import { api } from '../services/api';

interface PendaftarRow {
  id: number;
  timestamp: string;
  noUrut?: string;
  nomorPendaftaran: string;
  nama: string;
  jenisKelamin: string;
  asalSekolah: string;
  teleponSiswa: string;
  teleponOrtuWali: string;
  pilihanJurusan1: string;
  pilihanJurusan2: string;
  sumberInformasi?: string;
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

interface StatusSheetRow {
  id: number;
  timestamp: string;
  noUrut: string;
  nama: string;
  jenisKelamin: string;
  asalSekolah: string;
  teleponSiswa: string;
  jurusan: string;
  pilihanKe2: string;
  tanggalDaftar: string;
  batasReg: string;
  nomorPendaftaran: string;
  teleponOrtu?: string;
  nisn?: string;
  nik?: string;
}

type ActiveTabType = 'pendaftaran' | 'wawancara' | 'afirmasi' | 'du' | 'mundur';
type StatusTargetType = 'AFIRMASI' | 'DU' | 'MUNDUR';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ActiveTabType>('pendaftaran');
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterJurusan, setFilterJurusan] = useState('SEMUA');
  const [filterGender, setFilterGender] = useState('SEMUA');

  const [pendaftarList, setPendaftarList] = useState<PendaftarRow[]>([]);
  const [wawancaraList, setWawancaraList] = useState<WawancaraRow[]>([]);
  const [afirmasiList, setAfirmasiList] = useState<StatusSheetRow[]>([]);
  const [duList, setDuList] = useState<StatusSheetRow[]>([]);
  const [mundurList, setMundurList] = useState<StatusSheetRow[]>([]);

  // Modal Tambah AFIRMASI / DU / MUNDUR
  const [modalTarget, setModalTarget] = useState<StatusTargetType | null>(null);
  const [inputNomorDaftar, setInputNomorDaftar] = useState('');
  const [submittingStatus, setSubmittingStatus] = useState(false);

  const normalizeSeq = (val: string) => {
    const firstPart = (val || '').toString().trim().split('/')[0];
    const digits = firstPart.replace(/\D/g, '');
    if (!digits) return '';
    return digits.padStart(3, '0');
  };

  const loadAllData = async () => {
    setLoading(true);
    setErrorBanner('');
    try {
      const [regRes, wawRes, afiRes, duRes, munRes] = await Promise.all([
        api.getAllRegistrations(),
        api.getAllWawancara(),
        api.getAfirmasiList(),
        api.getDuList(),
        api.getMundurList(),
      ]);

      const regArray = Array.isArray(regRes) ? regRes : (regRes as any)?.list || [];
      const wawArray = Array.isArray(wawRes) ? wawRes : (wawRes as any)?.list || [];
      const afiArray = Array.isArray(afiRes) ? afiRes : (afiRes as any)?.list || [];
      const duArray = Array.isArray(duRes) ? duRes : (duRes as any)?.list || [];
      const munArray = Array.isArray(munRes) ? munRes : (munRes as any)?.list || [];

      setPendaftarList(regArray.slice().reverse());
      setWawancaraList(wawArray.slice().reverse());
      setAfirmasiList(afiArray.slice().reverse());
      setDuList(duArray.slice().reverse());
      setMundurList(munArray.slice().reverse());
    } catch (err: any) {
      setErrorBanner(
        err?.message ||
          'Gagal memuat data dari server Google Sheets. Silakan klik Muat Ulang Data.'
      );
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
      const seq = normalizeSeq(key);
      if (seq && !map.has(seq)) {
        map.set(seq, item);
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
    const seq = normalizeSeq(upper);
    const shortDigits = upper.replace(/^.*-0*/, '');
    return (
      wawancaraByRegMap.get(upper) ||
      (seq ? wawancaraByRegMap.get(seq) : undefined) ||
      wawancaraByRegMap.get(shortDigits)
    );
  };

  // Set nomor urut untuk badge status cepat di tabel Pendaftaran
  const afirmasiSet = useMemo(
    () => new Set(afirmasiList.map((i) => normalizeSeq(i.noUrut || i.nomorPendaftaran))),
    [afirmasiList]
  );
  const duSet = useMemo(
    () => new Set(duList.map((i) => normalizeSeq(i.noUrut || i.nomorPendaftaran))),
    [duList]
  );
  const mundurSet = useMemo(
    () => new Set(mundurList.map((i) => normalizeSeq(i.noUrut || i.nomorPendaftaran))),
    [mundurList]
  );

  // Statistik Ringkas (Total, Gender L/P, Wawancara, AFIRMASI, DU, MUNDUR)
  const stats = useMemo(() => {
    const isLaki = (jk: string) => (jk || '').toLowerCase().includes('laki');
    const isPerempuan = (jk: string) => (jk || '').toLowerCase().includes('perempuan');

    const sudahWawancaraCount = pendaftarList.filter((p) =>
      Boolean(findMatchedWawancara(p.nomorPendaftaran))
    ).length;

    return {
      total: pendaftarList.length,
      lakiLaki: pendaftarList.filter((p) => isLaki(p.jenisKelamin)).length,
      perempuan: pendaftarList.filter((p) => isPerempuan(p.jenisKelamin)).length,
      sudahWawancara: sudahWawancaraCount,
      afirmasi: afirmasiList.length,
      afirmasiL: afirmasiList.filter((i) => isLaki(i.jenisKelamin)).length,
      afirmasiP: afirmasiList.filter((i) => isPerempuan(i.jenisKelamin)).length,
      du: duList.length,
      duL: duList.filter((i) => isLaki(i.jenisKelamin)).length,
      duP: duList.filter((i) => isPerempuan(i.jenisKelamin)).length,
      mundur: mundurList.length,
      mundurL: mundurList.filter((i) => isLaki(i.jenisKelamin)).length,
      mundurP: mundurList.filter((i) => isPerempuan(i.jenisKelamin)).length,
    };
  }, [pendaftarList, wawancaraByRegMap, afirmasiList, duList, mundurList]);

  // Rincian Laki-laki & Perempuan per Jurusan (Pilihan 1)
  const genderJurusanStats = useMemo(() => {
    const daftarKodeJurusan = ['DKV', 'TKL', 'TPFL', 'TO'];
    const isLaki = (jk: string) => (jk || '').toLowerCase().includes('laki');
    const isPerempuan = (jk: string) => (jk || '').toLowerCase().includes('perempuan');

    const deteksiKode = (jurusanRaw: string) => {
      const upper = (jurusanRaw || '').toUpperCase().trim();
      if (!upper) return 'LAINNYA';
      for (const kode of daftarKodeJurusan) {
        if (upper.includes(kode)) return kode;
      }
      return upper;
    };

    const perJurusanMap: Record<
      string,
      { kode: string; total: number; laki: number; perempuan: number }
    > = {
      DKV: { kode: 'DKV', total: 0, laki: 0, perempuan: 0 },
      TKL: { kode: 'TKL', total: 0, laki: 0, perempuan: 0 },
      TPFL: { kode: 'TPFL', total: 0, laki: 0, perempuan: 0 },
      TO: { kode: 'TO', total: 0, laki: 0, perempuan: 0 },
    };

    pendaftarList.forEach((p) => {
      const kode = deteksiKode(p.pilihanJurusan1);
      if (!perJurusanMap[kode]) {
        perJurusanMap[kode] = { kode, total: 0, laki: 0, perempuan: 0 };
      }
      perJurusanMap[kode].total += 1;
      if (isLaki(p.jenisKelamin)) perJurusanMap[kode].laki += 1;
      if (isPerempuan(p.jenisKelamin)) perJurusanMap[kode].perempuan += 1;
    });

    const semuaJurusan = Object.values(perJurusanMap);
    const jurusanLaki = semuaJurusan
      .filter((j) => j.laki > 0)
      .sort((a, b) => b.laki - a.laki);
    const jurusanPerempuan = semuaJurusan
      .filter((j) => j.perempuan > 0)
      .sort((a, b) => b.perempuan - a.perempuan);

    return {
      perJurusanMap,
      jurusanLaki,
      jurusanPerempuan,
    };
  }, [pendaftarList]);

  // Rekap Sumber Informasi Pendaftaran (Total + Rincian Laki-laki & Perempuan)
  const sumberInfoStats = useMemo(() => {
    const map: Record<string, { total: number; laki: number; perempuan: number }> = {};
    pendaftarList.forEach((p) => {
      const label = (p.sumberInformasi || '').trim() || 'Tidak Diisi';
      if (!map[label]) {
        map[label] = { total: 0, laki: 0, perempuan: 0 };
      }
      map[label].total += 1;
      const jk = (p.jenisKelamin || '').toLowerCase();
      if (jk.includes('laki')) map[label].laki += 1;
      if (jk.includes('perempuan')) map[label].perempuan += 1;
    });

    return Object.entries(map)
      .map(([label, val]) => ({
        label,
        count: val.total,
        laki: val.laki,
        perempuan: val.perempuan,
        percent:
          pendaftarList.length > 0
            ? Math.round((val.total / pendaftarList.length) * 100)
            : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [pendaftarList]);

  // Live preview siswa saat mengetik nomor pendaftaran pada modal
  const previewStudent = useMemo(() => {
    const raw = inputNomorDaftar.trim().toUpperCase();
    if (!raw) return null;
    const seq = normalizeSeq(raw);
    return (
      pendaftarList.find((p) => {
        const pNo = (p.nomorPendaftaran || '').toUpperCase();
        const pSeq = normalizeSeq(p.noUrut || pNo);
        return pNo === raw || (seq && pSeq === seq);
      }) || null
    );
  }, [inputNomorDaftar, pendaftarList]);

  const handleOpenModal = (target: StatusTargetType) => {
    setModalTarget(target);
    setInputNomorDaftar('');
  };

  const handleFilterGenderJurusan = (gender: string, kodeJurusan: string) => {
    setActiveTab('pendaftaran');
    setFilterGender(gender);
    setFilterJurusan(kodeJurusan);
  };

  const handleSubmitStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalTarget || !inputNomorDaftar.trim()) return;

    setSubmittingStatus(true);
    try {
      const res = await api.addToStatusSheet(modalTarget, inputNomorDaftar.trim());
      if (res?.success) {
        alert(res.message || `Data berhasil ditambahkan ke sheet ${modalTarget}.`);
        setModalTarget(null);
        setInputNomorDaftar('');
        await loadAllData();
        setActiveTab(modalTarget.toLowerCase() as ActiveTabType);
      } else {
        alert(res?.error || res?.message || `Gagal menambahkan data ke sheet ${modalTarget}.`);
      }
    } catch {
      alert('Terjadi kesalahan koneksi saat menyimpan ke Google Sheets.');
    } finally {
      setSubmittingStatus(false);
    }
  };

  const filteredPendaftar = useMemo(() => {
    return pendaftarList.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        (item.nama || '').toLowerCase().includes(q) ||
        (item.nomorPendaftaran || '').toLowerCase().includes(q) ||
        (item.asalSekolah || '').toLowerCase().includes(q) ||
        (item.sumberInformasi || '').toLowerCase().includes(q);

      const matchJurusan =
        filterJurusan === 'SEMUA' ||
        (item.pilihanJurusan1 || '').toUpperCase().includes(filterJurusan);

      const matchGender =
        filterGender === 'SEMUA' ||
        (item.jenisKelamin || '').toLowerCase().includes(filterGender.toLowerCase());

      return matchQuery && matchJurusan && matchGender;
    });
  }, [pendaftarList, searchQuery, filterJurusan, filterGender]);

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

  const filterStatusRows = (list: StatusSheetRow[]) => {
    const q = searchQuery.toLowerCase().trim();
    return list.filter((item) => {
      const matchQuery =
        !q ||
        (item.nama || '').toLowerCase().includes(q) ||
        (item.nomorPendaftaran || '').toLowerCase().includes(q) ||
        (item.noUrut || '').toLowerCase().includes(q) ||
        (item.asalSekolah || '').toLowerCase().includes(q);

      const matchGender =
        filterGender === 'SEMUA' ||
        (item.jenisKelamin || '').toLowerCase().includes(filterGender.toLowerCase());

      return matchQuery && matchGender;
    });
  };

  const filteredAfirmasi = useMemo(
    () => filterStatusRows(afirmasiList),
    [afirmasiList, searchQuery, filterGender]
  );
  const filteredDu = useMemo(
    () => filterStatusRows(duList),
    [duList, searchQuery, filterGender]
  );
  const filteredMundur = useMemo(
    () => filterStatusRows(mundurList),
    [mundurList, searchQuery, filterGender]
  );

  const handleExportCsv = () => {
    const headers = [
      'No Pendaftaran',
      'Nama Lengkap',
      'Jenis Kelamin',
      'Asal Sekolah',
      'No HP Siswa',
      'Pilihan Jurusan 1',
      'Pilihan Jurusan 2',
      'Sumber Informasi',
      'Jadwal Seleksi',
      'Status Wawancara',
      'Status Afirmasi',
      'Status DU',
      'Status Mundur',
      'Link PDF Pendaftaran',
      'Link PDF Wawancara',
    ];

    const rows = filteredPendaftar.map((p) => {
      const waw = findMatchedWawancara(p.nomorPendaftaran);
      const seq = normalizeSeq(p.noUrut || p.nomorPendaftaran);
      return [
        p.nomorPendaftaran,
        p.nama,
        p.jenisKelamin,
        p.asalSekolah,
        (p.teleponSiswa || '').toString().replace(/^'/, ''),
        p.pilihanJurusan1,
        p.pilihanJurusan2,
        p.sumberInformasi || '-',
        p.jadwalSeleksi,
        waw ? 'Sudah Wawancara' : 'Belum Wawancara',
        afirmasiSet.has(seq) ? 'YA' : '-',
        duSet.has(seq) ? 'YA' : '-',
        mundurSet.has(seq) ? 'YA' : '-',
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

        {/* Baris Aksi Cepat: Tambah AFIRMASI, DU, MUNDUR */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-slate-800">
              Input Otomatis ke Sheet Status (AFIRMASI / DU / MUNDUR)
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Cukup masukkan nomor pendaftaran, data lengkap siswa otomatis terisi di sheet tujuan.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => handleOpenModal('AFIRMASI')}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-sm transition"
            >
              + Tambah AFIRMASI
            </button>
            <button
              type="button"
              onClick={() => handleOpenModal('DU')}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm transition"
            >
              + Tambah DU
            </button>
            <button
              type="button"
              onClick={() => handleOpenModal('MUNDUR')}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-sm transition"
            >
              + Tambah MUNDUR
            </button>
          </div>
        </div>

        {/* Kartu Statistik Utama */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3.5">
          <StatCard label="Total Pendaftar" value={stats.total} accent="bg-blue-600 text-white" />
          <StatCard label="Laki-laki" value={stats.lakiLaki} accent="bg-sky-700 text-white" />
          <StatCard label="Perempuan" value={stats.perempuan} accent="bg-pink-600 text-white" />
          <StatCard
            label="Sudah Wawancara"
            value={stats.sudahWawancara}
            accent="bg-amber-500 text-slate-950"
          />
          <StatCard
            label="AFIRMASI"
            value={stats.afirmasi}
            subLabel={`L: ${stats.afirmasiL} • P: ${stats.afirmasiP}`}
            accent="bg-indigo-600 text-white"
          />
          <StatCard
            label="Daftar Ulang (DU)"
            value={stats.du}
            subLabel={`L: ${stats.duL} • P: ${stats.duP}`}
            accent="bg-emerald-600 text-white"
          />
          <StatCard
            label="MUNDUR"
            value={stats.mundur}
            subLabel={`L: ${stats.mundurL} • P: ${stats.mundurP}`}
            accent="bg-rose-600 text-white"
          />
        </div>

        {/* Rincian Laki-laki & Perempuan Berdasarkan Jurusan */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Laki-laki Jurusan Apa Saja & Jumlah Berapa */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-sky-200">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-sky-700">
                  Sebaran Jurusan Laki-laki
                </div>
                <h2 className="text-base font-black text-slate-900">
                  Total Laki-laki: {stats.lakiLaki} Siswa
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-black">
                {genderJurusanStats.jurusanLaki.length} Jurusan
              </span>
            </div>

            {genderJurusanStats.jurusanLaki.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada pendaftar Laki-laki.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {genderJurusanStats.jurusanLaki.map((item) => (
                  <button
                    key={item.kode}
                    type="button"
                    onClick={() => handleFilterGenderJurusan('Laki-laki', item.kode)}
                    className="text-left p-3 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200/80 transition"
                    title={`Filter Laki-laki jurusan ${item.kode}`}
                  >
                    <div className="text-[11px] font-black text-sky-800">{item.kode}</div>
                    <div className="text-xl font-black text-slate-900 mt-0.5">
                      {item.laki}{' '}
                      <span className="text-[11px] font-bold text-slate-500">siswa</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Perempuan Berapa & Jurusan Apa Saja */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-pink-200">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-pink-600">
                  Sebaran Jurusan Perempuan
                </div>
                <h2 className="text-base font-black text-slate-900">
                  Total Perempuan: {stats.perempuan} Siswa
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-pink-100 text-pink-800 text-xs font-black">
                {genderJurusanStats.jurusanPerempuan.length} Jurusan
              </span>
            </div>

            {genderJurusanStats.jurusanPerempuan.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada pendaftar Perempuan.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {genderJurusanStats.jurusanPerempuan.map((item) => (
                  <button
                    key={item.kode}
                    type="button"
                    onClick={() => handleFilterGenderJurusan('Perempuan', item.kode)}
                    className="text-left p-3 rounded-2xl bg-pink-50 hover:bg-pink-100 border border-pink-200/80 transition"
                    title={`Filter Perempuan jurusan ${item.kode}`}
                  >
                    <div className="text-[11px] font-black text-pink-700">{item.kode}</div>
                    <div className="text-xl font-black text-slate-900 mt-0.5">
                      {item.perempuan}{' '}
                      <span className="text-[11px] font-bold text-slate-500">siswa</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Peminat Jurusan (dengan L & P) + Rekap Sumber Informasi Pendaftaran */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 mb-3.5">
              Peminat Jurusan (Pilihan 1)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {(['DKV', 'TKL', 'TPFL', 'TO'] as const).map((kode) => {
                const detail = genderJurusanStats.perJurusanMap[kode] || {
                  total: 0,
                  laki: 0,
                  perempuan: 0,
                };
                return (
                  <StatCard
                    key={kode}
                    label={`Peminat ${kode}`}
                    value={detail.total}
                    subLabel={`L: ${detail.laki} • P: ${detail.perempuan}`}
                    accent="bg-slate-50 text-slate-900"
                  />
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 mb-3.5">
              Rekap Sumber Informasi Pendaftaran
            </h2>
            {sumberInfoStats.length === 0 ? (
              <div className="text-xs text-slate-400">Belum ada data sumber informasi.</div>
            ) : (
              <div className="space-y-3">
                {sumberInfoStats.map((item) => (
                  <div key={item.label}>
                    <div className="flex flex-wrap justify-between text-xs font-bold text-slate-700 mb-1 gap-2">
                      <span className="truncate">{item.label}</span>
                      <span className="whitespace-nowrap text-blue-600">
                        {item.count} siswa ({item.percent}%) — L: {item.laki} | P: {item.perempuan}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Kontrol Tab, Filter Gender & Jurusan, Pencarian & Ekspor */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <TabButton
              active={activeTab === 'pendaftaran'}
              onClick={() => setActiveTab('pendaftaran')}
              activeClass="bg-blue-600 text-white shadow-md shadow-blue-600/20"
              label={`Data Pendaftaran (${pendaftarList.length})`}
            />
            <TabButton
              active={activeTab === 'wawancara'}
              onClick={() => setActiveTab('wawancara')}
              activeClass="bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
              label={`Data Wawancara (${wawancaraList.length})`}
            />
            <TabButton
              active={activeTab === 'afirmasi'}
              onClick={() => setActiveTab('afirmasi')}
              activeClass="bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
              label={`AFIRMASI (${afirmasiList.length})`}
            />
            <TabButton
              active={activeTab === 'du'}
              onClick={() => setActiveTab('du')}
              activeClass="bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
              label={`DU (${duList.length})`}
            />
            <TabButton
              active={activeTab === 'mundur'}
              onClick={() => setActiveTab('mundur')}
              activeClass="bg-rose-600 text-white shadow-md shadow-rose-600/20"
              label={`MUNDUR (${mundurList.length})`}
            />
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
            {activeTab !== 'wawancara' && (
              <select
                value={filterGender}
                onChange={(e) => setFilterGender(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50 outline-none"
              >
                <option value="SEMUA">Semua Gender</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            )}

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

            {(filterGender !== 'SEMUA' || filterJurusan !== 'SEMUA' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setFilterGender('SEMUA');
                  setFilterJurusan('SEMUA');
                  setSearchQuery('');
                }}
                className="px-3 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition"
              >
                Reset Filter
              </button>
            )}

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, no. daftar, asal SMP..."
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 w-full sm:w-56 outline-none focus:border-blue-500"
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
                    <th className="py-3.5 px-4">Sumber Informasi</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-center">File PDF Autocrat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPendaftar.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400 font-medium">
                        Belum ada data pendaftaran yang cocok.
                      </td>
                    </tr>
                  ) : (
                    filteredPendaftar.map((row) => {
                      const matchedWaw = findMatchedWawancara(row.nomorPendaftaran);
                      const seq = normalizeSeq(row.noUrut || row.nomorPendaftaran);
                      const isAfirmasi = afirmasiSet.has(seq);
                      const isDu = duSet.has(seq);
                      const isMundur = mundurSet.has(seq);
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
                          <td className="py-3.5 px-4 text-slate-600 max-w-[180px]">
                            {row.sumberInformasi || '-'}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap gap-1">
                              {matchedWaw ? (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                                  Sudah Wawancara
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                                  Belum Wawancara
                                </span>
                              )}
                              {isAfirmasi && (
                                <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-black text-[10px]">
                                  AFIRMASI
                                </span>
                              )}
                              {isDu && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-black text-[10px]">
                                  DU
                                </span>
                              )}
                              {isMundur && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-black text-[10px]">
                                  MUNDUR
                                </span>
                              )}
                            </div>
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
          ) : activeTab === 'wawancara' ? (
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
          ) : (
            <StatusSheetTable
              title={activeTab.toUpperCase()}
              rows={
                activeTab === 'afirmasi'
                  ? filteredAfirmasi
                  : activeTab === 'du'
                  ? filteredDu
                  : filteredMundur
              }
              showDuExtra={activeTab === 'du'}
            />
          )}
        </div>
      </main>

      {/* Modal Input Otomatis AFIRMASI / DU / MUNDUR */}
      {modalTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-blue-600">
                  Input Otomatis Sheet {modalTarget}
                </span>
                <h3 className="text-lg font-black text-slate-900">
                  Tambah Data {modalTarget}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalTarget(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nomor Pendaftaran / Nomor Urut
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={inputNomorDaftar}
                  onChange={(e) => setInputNomorDaftar(e.target.value)}
                  placeholder="Contoh: 010/TKL atau 010"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 outline-none focus:border-blue-600"
                />
              </div>

              {inputNomorDaftar.trim() && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs ${
                    previewStudent
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  {previewStudent ? (
                    <div className="space-y-1">
                      <div className="font-black text-emerald-700">
                        ✓ Data Pendaftar Ditemukan:
                      </div>
                      <div className="font-bold text-sm">{previewStudent.nama}</div>
                      <div>
                        No. Daftar: <strong>{previewStudent.nomorPendaftaran}</strong> •{' '}
                        {previewStudent.jenisKelamin}
                      </div>
                      <div>Jurusan: {previewStudent.pilihanJurusan1}</div>
                      <div>Asal Sekolah: {previewStudent.asalSekolah}</div>
                    </div>
                  ) : (
                    <div>
                      Nomor belum terlihat di tampilan sementara; klik Simpan untuk mengecek langsung ke Google Sheets.
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalTarget(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submittingStatus || !inputNomorDaftar.trim()}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black disabled:opacity-50"
                >
                  {submittingStatus ? 'Menyimpan...' : `Simpan ke Sheet ${modalTarget}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatusSheetTable: React.FC<{
  title: string;
  rows: StatusSheetRow[];
  showDuExtra?: boolean;
}> = ({ title, rows, showDuExtra }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left border-collapse text-xs">
      <thead>
        <tr className="bg-slate-900 text-white uppercase tracking-wider text-[11px]">
          <th className="py-3.5 px-4">No. Daftar</th>
          <th className="py-3.5 px-4">Nama &amp; Gender</th>
          <th className="py-3.5 px-4">Asal SMP/MTs</th>
          <th className="py-3.5 px-4">Jurusan</th>
          <th className="py-3.5 px-4">No. HP Siswa</th>
          {showDuExtra && <th className="py-3.5 px-4">NISN / NIK / HP Ortu</th>}
          <th className="py-3.5 px-4">Tgl / Batas Reg</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {rows.length === 0 ? (
          <tr>
            <td colSpan={showDuExtra ? 7 : 6} className="py-10 text-center text-slate-400 font-medium">
              Belum ada data pada sheet {title}.
            </td>
          </tr>
        ) : (
          rows.map((row) => {
            const rawHp = (row.teleponSiswa || '').toString().replace(/^'/, '').trim();
            const waNumber = rawHp.replace(/^0/, '62').replace(/\D/g, '');
            return (
              <tr key={row.id} className="hover:bg-slate-50/90 transition">
                <td className="py-3.5 px-4 font-black text-blue-600 whitespace-nowrap">
                  {row.nomorPendaftaran || row.noUrut}
                </td>
                <td className="py-3.5 px-4">
                  <div className="font-bold text-slate-900">{row.nama || '-'}</div>
                  <div className="text-[11px] text-slate-500">{row.jenisKelamin || '-'}</div>
                </td>
                <td className="py-3.5 px-4 text-slate-700 font-medium">{row.asalSekolah || '-'}</td>
                <td className="py-3.5 px-4">
                  <div className="font-bold text-slate-800">{row.jurusan || '-'}</div>
                  <div className="text-[11px] text-slate-500">2: {row.pilihanKe2 || '-'}</div>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  {waNumber ? (
                    <a
                      href={`https://wa.me/${waNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-700 hover:text-emerald-800 font-bold underline decoration-emerald-300"
                    >
                      {rawHp}
                    </a>
                  ) : (
                    <span className="text-slate-400">-</span>
                  )}
                </td>
                {showDuExtra && (
                  <td className="py-3.5 px-4 text-[11px] text-slate-600">
                    <div>NISN: {(row.nisn || '-').replace(/^'/, '')}</div>
                    <div>NIK: {(row.nik || '-').replace(/^'/, '')}</div>
                    <div>Ortu: {(row.teleponOrtu || '-').replace(/^'/, '')}</div>
                  </td>
                )}
                <td className="py-3.5 px-4 text-[11px] text-slate-600 whitespace-nowrap">
                  <div>Daftar: {row.tanggalDaftar || '-'}</div>
                  <div>Batas: {row.batasReg || '-'}</div>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  </div>
);

const TabButton: React.FC<{
  active: boolean;
  onClick: () => void;
  activeClass: string;
  label: string;
}> = ({ active, onClick, activeClass, label }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-4 py-2.5 rounded-xl text-xs font-black transition ${
      active ? activeClass : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
    }`}
  >
    {label}
  </button>
);

const StatCard: React.FC<{
  label: string;
  value: number;
  subLabel?: string;
  accent: string;
}> = ({ label, value, subLabel, accent }) => (
  <div className={`rounded-2xl p-4 border border-slate-200/80 shadow-sm ${accent}`}>
    <div className="text-[11px] font-bold opacity-85">{label}</div>
    <div className="text-2xl font-black mt-1">{value}</div>
    {subLabel && <div className="text-[10px] font-bold opacity-80 mt-0.5">{subLabel}</div>}
  </div>
);

export default AdminDashboard;
