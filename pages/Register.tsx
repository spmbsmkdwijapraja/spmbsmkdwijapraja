import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

// GANTI DENGAN URL WEB APP GOOGLE APPS SCRIPT ANDA
const WEB_APP_URL = 'PASTE_URL_WEB_APP_APPS_SCRIPT_ANDA_DI_SINI';
const DRAFT_KEY = 'spmb_dwijapraja_draft_reg_v1';

interface RegFormData {
  nama: string;
  jenisKelamin: string;
  tempatLahir: string;
  tanggalLahir: string;
  agama: string;
  alamat: string;
  rT: string;
  rW: string;
  namaDusun: string;
  desa: string;
  kecamatan: string;
  kabupatenKota: string;
  provinsi: string;
  teleponSiswa: string;
  email: string;
  namaOrtuWali: string;
  teleponOrtuWali: string;
  asalSekolah: string;
  tahunLulus: string;
  pilihanJurusan1: string;
  pilihanJurusan2: string;
  sumberInformasi: string;
  kodeReferensi: string;
  petugasPendaftaran: string;
}

const INITIAL_DATA: RegFormData = {
  nama: '',
  jenisKelamin: '',
  tempatLahir: '',
  tanggalLahir: '',
  agama: 'Islam',
  alamat: '',
  rT: '',
  rW: '',
  namaDusun: '',
  desa: '',
  kecamatan: '',
  kabupatenKota: 'Kota Pekalongan',
  provinsi: 'Jawa Tengah',
  teleponSiswa: '',
  email: '',
  namaOrtuWali: '',
  teleponOrtuWali: '',
  asalSekolah: '',
  tahunLulus: '2027',
  pilihanJurusan1: '',
  pilihanJurusan2: '',
  sumberInformasi: 'Sosialisasi Sekolah',
  kodeReferensi: '',
  petugasPendaftaran: '',
};

const JURUSAN_LIST = [
  {
    value: 'Desain Komunikasi Visual (DKV)',
    kode: 'DKV',
    judul: 'Desain Komunikasi Visual',
    desc: 'Desain grafis, fotografi, videografi, animasi & industri kreatif.',
    badgeClass: 'bg-purple-100 text-purple-700',
  },
  {
    value: 'Teknik Ketenagalistrikan (TKL)',
    kode: 'TKL',
    judul: 'Teknik Ketenagalistrikan',
    desc: 'Instalasi listrik industri, otomasi PLC & panel kontrol.',
    badgeClass: 'bg-amber-100 text-amber-700',
  },
  {
    value: 'Teknik Pengelasan dan Fabrikasi Logam (TPFL)',
    kode: 'TPFL',
    judul: 'Teknik Pengelasan & Fabrikasi Logam',
    desc: 'Teknologi pengelasan industri, konstruksi baja & manufaktur.',
    badgeClass: 'bg-orange-100 text-orange-700',
  },
  {
    value: 'Teknik Otomotif (TO)',
    kode: 'TO',
    judul: 'Teknik Otomotif',
    desc: 'Perawatan mesin kendaraan ringan, kelistrikan & sistem injeksi.',
    badgeClass: 'bg-sky-100 text-sky-700',
  },
];

export default function PendaftaranPage() {
  const [step, setStep] = useState<number>(1);
  const [form, setForm] = useState<RegFormData>(INITIAL_DATA);
  const [draftSaved, setDraftSaved] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [successResult, setSuccessResult] = useState<{
    nomorPendaftaran: string;
    jadwalSeleksi: string;
    pdfUrl?: string;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        setForm({ ...INITIAL_DATA, ...JSON.parse(saved) });
        setDraftSaved(true);
      }
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  }, []);

  const updateField = (name: keyof RegFormData, value: string) => {
    setErrorMsg('');
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(updated));
        setDraftSaved(true);
      } catch {
        // Abaikan error quota
      }
      return updated;
    });
  };

  const validateStep = (currentStep: number): boolean => {
    if (currentStep === 1) {
      if (!form.nama.trim() || !form.jenisKelamin || !form.tempatLahir.trim() || !form.tanggalLahir) {
        setErrorMsg('Mohon lengkapi Nama Lengkap, Jenis Kelamin, Tempat Lahir, dan Tanggal Lahir.');
        return false;
      }
    }
    if (currentStep === 2) {
      if (
        !form.alamat.trim() ||
        !form.rT.trim() ||
        !form.rW.trim() ||
        !form.desa.trim() ||
        !form.kecamatan.trim() ||
        !form.teleponSiswa.trim() ||
        !form.namaOrtuWali.trim() ||
        !form.teleponOrtuWali.trim()
      ) {
        setErrorMsg('Mohon lengkapi alamat domisili, nomor WhatsApp siswa, serta nama & nomor WhatsApp orang tua/wali.');
        return false;
      }
    }
    if (currentStep === 3) {
      if (!form.asalSekolah.trim() || !form.pilihanJurusan1 || !form.pilihanJurusan2) {
        setErrorMsg('Mohon isi Asal Sekolah serta Pilihan Jurusan ke-1 dan ke-2.');
        return false;
      }
    }
    setErrorMsg('');
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(3, s + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleReset = () => {
    if (!window.confirm('Kosongkan semua isian formulir pendaftaran?')) return;
    localStorage.removeItem(DRAFT_KEY);
    setForm(INITIAL_DATA);
    setDraftSaved(false);
    setErrorMsg('');
    setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(3)) return;

    setLoading(true);
    setErrorMsg('');

    try {
      const payload = {
        ...form,
        nama: form.nama.trim().replace(/\s+/g, ' ').toUpperCase(),
      };

      const res = await fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'register', payload }),
      });
      const json = await res.json();

      if (!json.success) {
        throw new Error(json.error || 'Gagal menyimpan data pendaftaran.');
      }

      localStorage.removeItem(DRAFT_KEY);
      setDraftSaved(false);
      setSuccessResult({
        nomorPendaftaran: json.nomorPendaftaran,
        jadwalSeleksi: json.jadwalSeleksi,
        pdfUrl: json.pdfUrl,
      });
      setForm(INITIAL_DATA);
      setStep(1);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan koneksi ke server.');
    } finally {
      setLoading(false);
    }
  };

  const progressPercent = Math.round((step / 3) * 100);

  return (
    <div className="min-h-screen bg-slate-50 py-7 sm:py-10 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-600 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-xs transition"
          >
            <span>←</span> Kembali ke Beranda
          </Link>

          <div className="flex items-center gap-2">
            {draftSaved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1.5 rounded-xl">
                ✓ Draft tersimpan otomatis
              </span>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-slate-500 hover:text-red-600 bg-white border border-slate-200 px-3 py-2 rounded-xl transition"
            >
              Reset Form
            </button>
          </div>
        </div>

        {/* Header Banner */}
        <div className="bg-gradient-to-br from-[#091430] via-[#0f214d] to-[#0b1736] text-white rounded-2xl p-6 sm:p-7 mb-6 shadow-md">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-sky-200 text-[11px] font-bold uppercase tracking-wider mb-2">
            Formulir Penerimaan Murid Baru
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Pendaftaran Calon Peserta Didik Baru
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Lengkapi 3 tahapan berikut untuk mendapatkan Nomor Pendaftaran dan Bukti Pendaftaran (PDF).
          </p>
        </div>

        {/* Modal / Kartu Hasil Sukses */}
        {successResult && (
          <div className="mb-6 bg-white border-2 border-emerald-500 rounded-2xl p-6 shadow-lg animate-scaleIn">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold mb-2">
                  ✓ Pendaftaran Berhasil Disimpan
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  Nomor Pendaftaran: <span className="text-blue-600">{successResult.nomorPendaftaran}</span>
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Jadwal Seleksi / Wawancara: <strong>{successResult.jadwalSeleksi}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSuccessResult(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              {successResult.pdfUrl && (
                <a
                  href={successResult.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-5 py-3 rounded-xl shadow transition"
                >
                  Unduh Bukti Pendaftaran (PDF)
                </a>
              )}
              <Link
                to="/wawancara"
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-5 py-3 rounded-xl transition"
              >
                Lanjut ke Tahap Wawancara →
              </Link>
            </div>
          </div>
        )}

        {/* Stepper Progress */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-4 sm:p-5 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Langkah {step} dari 3
            </span>
            <span className="text-xs font-semibold text-slate-500">{progressPercent}% Selesai</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-4">
            <div
              className="bg-gradient-to-r from-blue-600 to-sky-400 h-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { num: 1, label: 'Identitas Siswa' },
              { num: 2, label: 'Alamat & Kontak' },
              { num: 3, label: 'Sekolah & Jurusan' },
            ].map((item) => {
              const active = step === item.num;
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => {
                    if (item.num < step || validateStep(step)) setStep(item.num);
                  }}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2 px-2 rounded-xl font-semibold text-xs border transition ${
                    active
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-slate-50 text-slate-500 border-transparent hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-bold ${
                      active ? 'bg-blue-600 text-white' : 'bg-slate-300 text-slate-700'
                    }`}
                  >
                    {item.num}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Alert Error */}
        {errorMsg && (
          <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* STEP 1: IDENTITAS SISWA */}
          {step === 1 && (
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 sm:p-7 space-y-5 animate-fadeIn">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">1. Identitas Calon Peserta Didik</h2>
                <p className="text-xs text-slate-500 mt-0.5">Isi sesuai dengan Ijazah SMP/MTs atau Kartu Keluarga (KK).</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Lengkap Calon Siswa <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.nama}
                  onChange={(e) => updateField('nama', e.target.value.toUpperCase())}
                  placeholder="Contoh: AHMAD FAUZAN"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold uppercase tracking-wide focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Jenis Kelamin <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {['Laki-laki', 'Perempuan'].map((jk) => {
                    const selected = form.jenisKelamin === jk;
                    return (
                      <button
                        key={jk}
                        type="button"
                        onClick={() => updateField('jenisKelamin', jk)}
                        className={`p-3.5 rounded-xl border-2 text-left flex items-center justify-between transition ${
                          selected
                            ? 'border-blue-600 bg-blue-50/70 text-blue-900'
                            : 'border-slate-200 hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <span className="font-semibold text-sm">{jk}</span>
                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] ${
                            selected ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'
                          }`}
                        >
                          {selected ? '✓' : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tempat Lahir <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.tempatLahir}
                    onChange={(e) => updateField('tempatLahir', e.target.value)}
                    placeholder="Contoh: Pekalongan"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tanggal Lahir <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={form.tanggalLahir}
                    onChange={(e) => updateField('tanggalLahir', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Agama <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.agama}
                  onChange={(e) => updateField('agama', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-white focus:border-blue-600 outline-none"
                >
                  {['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'].map((ag) => (
                    <option key={ag} value={ag}>
                      {ag}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md shadow-blue-600/20 transition"
                >
                  Lanjut ke Alamat &amp; Kontak →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: ALAMAT & KONTAK */}
          {step === 2 && (
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 sm:p-7 space-y-5 animate-fadeIn">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">2. Domisili &amp; Kontak Siswa / Orang Tua</h2>
                <p className="text-xs text-slate-500 mt-0.5">Pastikan nomor WhatsApp aktif untuk menerima jadwal seleksi.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Alamat Jalan / Gang / Perumahan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.alamat}
                  onChange={(e) => updateField('alamat', e.target.value)}
                  placeholder="Contoh: Jl. Sriwijaya Gg. Melati No. 12"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    RT <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    value={form.rT}
                    onChange={(e) => updateField('rT', e.target.value)}
                    placeholder="001"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    RW <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    value={form.rW}
                    onChange={(e) => updateField('rW', e.target.value)}
                    placeholder="002"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nama Dusun / Dukuh</label>
                  <input
                    type="text"
                    value={form.namaDusun}
                    onChange={(e) => updateField('namaDusun', e.target.value)}
                    placeholder="Opsional"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Desa / Kelurahan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.desa}
                    onChange={(e) => updateField('desa', e.target.value)}
                    placeholder="Contoh: Bendan"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Kecamatan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.kecamatan}
                    onChange={(e) => updateField('kecamatan', e.target.value)}
                    placeholder="Contoh: Pekalongan Barat"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Kabupaten / Kota <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.kabupatenKota}
                    onChange={(e) => updateField('kabupatenKota', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Provinsi <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.provinsi}
                    onChange={(e) => updateField('provinsi', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    No. HP / WhatsApp Siswa <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={form.teleponSiswa}
                    onChange={(e) => updateField('teleponSiswa', e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="08xxxxxxxxxx"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Siswa (Opsional)</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Orang Tua / Wali Murid <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.namaOrtuWali}
                    onChange={(e) => updateField('namaOrtuWali', e.target.value)}
                    placeholder="Nama Ayah / Ibu / Wali"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    No. HP / WA Orang Tua / Wali <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={form.teleponOrtuWali}
                    onChange={(e) => updateField('teleponOrtuWali', e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="08xxxxxxxxxx"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm px-5 py-3 rounded-xl transition"
                >
                  ← Kembali
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md shadow-blue-600/20 transition"
                >
                  Lanjut ke Sekolah &amp; Jurusan →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: SEKOLAH & PILIHAN JURUSAN */}
          {step === 3 && (
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-5 sm:p-7 space-y-5 animate-fadeIn">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">3. Asal Sekolah &amp; Pilihan Kompetensi Keahlian</h2>
                <p className="text-xs text-slate-500 mt-0.5">Pilih jurusan prioritas utama dan jurusan alternatif.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Asal Sekolah (SMP / MTs / Sederajat) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.asalSekolah}
                    onChange={(e) => updateField('asalSekolah', e.target.value)}
                    placeholder="Contoh: SMP Negeri 1 Pekalongan"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tahun Lulus <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.tahunLulus}
                    onChange={(e) => updateField('tahunLulus', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-white focus:border-blue-600 outline-none"
                  >
                    {['2027', '2026', '2025', '2024'].map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Pilihan Jurusan ke-1 (Prioritas Utama) <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {JURUSAN_LIST.map((jur) => {
                    const selected = form.pilihanJurusan1 === jur.value;
                    return (
                      <button
                        key={jur.kode}
                        type="button"
                        onClick={() => updateField('pilihanJurusan1', jur.value)}
                        className={`p-4 rounded-xl border-2 text-left transition flex items-start justify-between gap-3 ${
                          selected
                            ? 'border-blue-600 bg-blue-50/70 shadow-xs'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div>
                          <span className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold mb-1.5 ${jur.badgeClass}`}>
                            {jur.kode}
                          </span>
                          <div className="font-bold text-sm text-slate-900">{jur.judul}</div>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{jur.desc}</p>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] shrink-0 mt-1 ${
                            selected ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'
                          }`}
                        >
                          {selected ? '✓' : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Pilihan Jurusan ke-2 (Alternatif) <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.pilihanJurusan2}
                  onChange={(e) => updateField('pilihanJurusan2', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-white focus:border-blue-600 outline-none"
                >
                  <option value="">-- Pilih Jurusan Alternatif --</option>
                  {JURUSAN_LIST.map((jur) => (
                    <option key={jur.kode} value={jur.value}>
                      {jur.value}
                    </option>
                  ))}
                </select>
                {form.pilihanJurusan1 && form.pilihanJurusan2 && form.pilihanJurusan1 === form.pilihanJurusan2 && (
                  <p className="text-xs text-amber-600 font-semibold mt-1.5">
                    Catatan: Disarankan memilih jurusan alternatif yang berbeda dari Pilihan ke-1.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Sumber Informasi SPMB</label>
                  <select
                    value={form.sumberInformasi}
                    onChange={(e) => updateField('sumberInformasi', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-blue-600 outline-none"
                  >
                    <option value="Sosialisasi Sekolah">Sosialisasi ke SMP/MTs</option>
                    <option value="Media Sosial (IG/TikTok/FB)">Media Sosial (IG / TikTok / FB)</option>
                    <option value="Guru / Alumni / Teman">Guru / Alumni / Teman</option>
                    <option value="Brosur / Spanduk">Brosur / Spanduk</option>
                    <option value="Website Sekolah">Website Sekolah</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kode Referensi</label>
                  <input
                    type="text"
                    value={form.kodeReferensi}
                    onChange={(e) => updateField('kodeReferensi', e.target.value)}
                    placeholder="Opsional"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Petugas Pendaftaran</label>
                  <input
                    type="text"
                    value={form.petugasPendaftaran}
                    onChange={(e) => updateField('petugasPendaftaran', e.target.value)}
                    placeholder="Isi '-' jika mandiri"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm px-5 py-3 rounded-xl transition"
                >
                  ← Kembali
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-sm px-7 py-3.5 rounded-xl shadow-lg shadow-blue-600/25 transition"
                >
                  {loading ? 'Menyimpan & Membuat PDF...' : 'Kirim Pendaftaran & Cetak PDF'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
