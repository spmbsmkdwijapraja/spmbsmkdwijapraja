import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FormInput, FormSelect } from '../components/FormComponents';
import {
  ANAK_KE_OPTIONS,
  BUTA_WARNA_OPTIONS,
  EKSKUL_OPTIONS,
  JARAK_SEKOLAH_OPTIONS,
  JUMLAH_SAUDARA_OPTIONS,
  KEBERADAAN_ORTU_OPTIONS,
  KEWARGANEGARAAN_OPTIONS,
  MODA_TRANSPORTASI_OPTIONS,
  MOTIVASI_OPTIONS,
  PEKERJAAN_OPTIONS,
  PENDIDIKAN_OPTIONS,
  PENGHASILAN_OPTIONS,
  PETUGAS_WAWANCARA_OPTIONS,
  SUMBER_PEMBIAYAAN_OPTIONS,
  TAHUN_AJARAN,
  TEMPAT_TINGGAL_OPTIONS,
  YA_TIDAK_OPTIONS,
} from '../constants';
import { api } from '../services/api';
import { StudentRegistration } from '../types';
import { cetakBuktiWawancara } from '../utils/printTemplates';

const Wawancara: React.FC = () => {
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [checkingSiswa, setCheckingSiswa] = useState(false);
  const [petugasLain, setPetugasLain] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [siswaPreview, setSiswaPreview] = useState<{
    status: 'found' | 'not_found';
    nomorPendaftaran?: string;
    nama?: string;
    asalSekolah?: string;
    pilihanJurusan1?: string;
    pilihanJurusan2?: string;
    sudahWawancara?: boolean;
  } | null>(null);

  const [successResult, setSuccessResult] = useState<{
    nomorPendaftaran: string;
    namaSiswa?: string;
    studentData?: Partial<StudentRegistration> | null;
    tanggalWawancara?: string;
    batasRegistrasi?: string;
  } | null>(null);

  const [formData, setFormData] = useState({
    nomorPendaftaran: '',
    nik: '',
    nisn: '',
    kewarganegaraan: 'WNI (Warga Negara Indonesia)',
    berkebutuhanKhusus: 'Tidak',
    tempatTinggal: '',
    modaTransportasi: '',
    anakKe: '',
    jumlahSaudara: '',
    keberadaanAyah: '',
    namaAyah: '',
    pendidikanAyah: '',
    pekerjaanAyah: '',
    penghasilanAyah: '',
    keberadaanIbu: '',
    namaIbu: '',
    pendidikanIbu: '',
    pekerjaanIbu: '',
    penghasilanIbu: '',
    sumberPembiayaan: 'Orangtua Kandung',
    namaWali: '',
    pendidikanWali: '',
    pekerjaanWali: '',
    penghasilanWali: '',
    teleponOrtuWali: '',
    penerimaKKS: 'Tidak',
    penerimaKPS: 'Tidak',
    penerimaKIP: 'Tidak',
    namaKIP: '',
    ekstrakurikuler: [] as string[],
    tinggiBadan: '',
    beratBadan: '',
    jarakSekolah: '',
    waktuTempuh: '',
    motivasiSekolah: '',
    butaWarna: '',
    petugasWawancara: '',
    petugasLainnya: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setErrorMsg('');

    if (name === 'nomorPendaftaran') {
      setSiswaPreview(null);
    }

    if (name === 'nik') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 16);
      setFormData((prev) => ({ ...prev, nik: digitsOnly }));
      return;
    }

    if (name === 'nisn') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData((prev) => ({ ...prev, nisn: digitsOnly }));
      return;
    }

    if (name === 'teleponOrtuWali') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 15);
      setFormData((prev) => ({ ...prev, teleponOrtuWali: digitsOnly }));
      return;
    }

    const upperFields = ['namaAyah', 'namaIbu', 'namaWali', 'namaKIP', 'petugasLainnya'];
    const formattedValue = upperFields.includes(name) ? value.toUpperCase() : value;
    setFormData((prev) => ({ ...prev, [name]: formattedValue }));
  };

  const handleCekSiswa = async () => {
    const q = formData.nomorPendaftaran.trim();
    if (!q) {
      setErrorMsg('Masukkan Nomor Pendaftaran terlebih dahulu (contoh: 250).');
      return;
    }

    setErrorMsg('');
    setCheckingSiswa(true);
    setSiswaPreview(null);
    try {
      const res = await api.lookupSiswa(q);
      if (res.success && res.found && res.student) {
        setSiswaPreview({
          status: 'found',
          nomorPendaftaran: res.student.nomorPendaftaran,
          nama: res.student.nama,
          asalSekolah: res.student.asalSekolah,
          pilihanJurusan1: res.student.pilihanJurusan1,
          pilihanJurusan2: res.student.pilihanJurusan2,
          sudahWawancara: res.sudahWawancara,
        });
      } else {
        setSiswaPreview({ status: 'not_found' });
      }
    } catch {
      setErrorMsg('Gagal memeriksa data siswa. Periksa koneksi internet.');
    } finally {
      setCheckingSiswa(false);
    }
  };

  const toggleEkskul = (item: string) => {
    setFormData((prev) => {
      const exists = prev.ekstrakurikuler.includes(item);
      return {
        ...prev,
        ekstrakurikuler: exists
          ? prev.ekstrakurikuler.filter((x) => x !== item)
          : [...prev.ekstrakurikuler, item],
      };
    });
  };

  const calculateIMT = () => {
    const tb = parseFloat(formData.tinggiBadan);
    const bb = parseFloat(formData.beratBadan);
    if (tb > 50 && bb > 15) {
      const imt = bb / Math.pow(tb / 100, 2);
      let kategori = 'Normal';
      if (imt < 18.5) kategori = 'Kurus';
      else if (imt >= 25 && imt < 30) kategori = 'Berlebih';
      else if (imt >= 30) kategori = 'Obesitas';
      return `${imt.toFixed(1)} (${kategori})`;
    }
    return 'Isi TB & BB';
  };

  const validateStep = (targetStep: number): boolean => {
    if (targetStep === 1) {
      if (!formData.nomorPendaftaran.trim()) {
        setErrorMsg('NOMOR PENDAFTARAN wajib diisi (tulis angkanya saja).');
        return false;
      }
      if (formData.nik.trim().length !== 16) {
        setErrorMsg('Nomor Induk Kependudukan (NIK) wajib berjumlah tepat 16 digit angka.');
        return false;
      }
      if (formData.nisn.trim() && formData.nisn.trim().length !== 10) {
        setErrorMsg('NISN wajib berjumlah tepat 10 digit angka (atau kosongkan jika belum tahu).');
        return false;
      }
    }
    setErrorMsg('');
    return true;
  };

  const goToStep = (next: number) => {
    if (next > step && !validateStep(step)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStep(1)) {
      setStep(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLoading(true);
    try {
      const petugasFinal = petugasLain
        ? formData.petugasLainnya.trim()
        : formData.petugasWawancara;

      const payload = {
        nomorPendaftaran: formData.nomorPendaftaran.trim(),
        nik: formData.nik.trim(),
        nisn: formData.nisn.trim(),
        kewarganegaraan: formData.kewarganegaraan,
        berkebutuhanKhusus: formData.berkebutuhanKhusus,
        tempatTinggal: formData.tempatTinggal,
        modaTransportasi: formData.modaTransportasi,
        anakKe: formData.anakKe,
        jumlahSaudara: formData.jumlahSaudara,
        keberadaanAyah: formData.keberadaanAyah,
        namaAyah: formData.namaAyah.trim(),
        pendidikanAyah: formData.pendidikanAyah,
        pekerjaanAyah: formData.pekerjaanAyah,
        penghasilanAyah: formData.penghasilanAyah,
        keberadaanIbu: formData.keberadaanIbu,
        namaIbu: formData.namaIbu.trim(),
        pendidikanIbu: formData.pendidikanIbu,
        pekerjaanIbu: formData.pekerjaanIbu,
        penghasilanIbu: formData.penghasilanIbu,
        sumberPembiayaan: formData.sumberPembiayaan,
        namaWali: formData.namaWali.trim(),
        pendidikanWali: formData.pendidikanWali,
        pekerjaanWali: formData.pekerjaanWali,
        penghasilanWali: formData.penghasilanWali,
        teleponOrtuWali: formData.teleponOrtuWali.trim(),
        penerimaKKS: formData.penerimaKKS,
        penerimaKPS: formData.penerimaKPS,
        penerimaKIP: formData.penerimaKIP,
        namaKIP: formData.namaKIP.trim(),
        ekstrakurikuler: formData.ekstrakurikuler,
        tinggiBadan: formData.tinggiBadan.trim(),
        beratBadan: formData.beratBadan.trim(),
        jarakSekolah: formData.jarakSekolah,
        waktuTempuh: formData.waktuTempuh.trim(),
        motivasiSekolah: formData.motivasiSekolah,
        butaWarna: formData.butaWarna,
        petugasWawancara: petugasFinal,
      };

      const res = await api.submitWawancara(payload);
      if (res.success) {
        setSuccessResult({
          nomorPendaftaran: res.nomorPendaftaran || formData.nomorPendaftaran,
          namaSiswa: res.namaSiswa,
          studentData: res.studentData || null,
          tanggalWawancara: res.tanggalWawancara,
          batasRegistrasi: res.batasRegistrasi,
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setErrorMsg('Gagal menyimpan data wawancara: ' + (res.error || 'Terjadi kesalahan'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Terjadi kesalahan koneksi ke server.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  const handleCetakBukti = () => {
    if (!successResult) return;
    const petugasFinal = petugasLain
      ? formData.petugasLainnya.trim()
      : formData.petugasWawancara;

    cetakBuktiWawancara(
      {
        ...formData,
        nomorPendaftaran: successResult.nomorPendaftaran,
        namaSiswa: successResult.namaSiswa,
        ekstrakurikuler: formData.ekstrakurikuler.join(', '),
        petugasWawancara: petugasFinal,
      },
      successResult.studentData,
      successResult.tanggalWawancara,
      successResult.batasRegistrasi
    );
  };

  if (successResult) {
    return (
      <div className="py-16 bg-slate-50 min-h-screen flex items-center">
        <div className="container mx-auto px-4 max-w-xl">
          <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 animate-scaleIn">
            <div className="bg-amber-500 p-10 text-center text-slate-950">
              <div className="w-20 h-20 bg-white/40 rounded-full flex items-center justify-center mx-auto mb-5">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-3xl font-black mb-1">Tes Wawancara Selesai!</h2>
              <p className="font-semibold text-slate-900/80">
                Data wawancara SPMB {TAHUN_AJARAN} telah tersimpan.
              </p>
            </div>

            <div className="p-8 md:p-10 text-center space-y-6">
              <div className="bg-slate-50 p-6 rounded-3xl border-2 border-dashed border-slate-200">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">
                  Nomor Pendaftaran
                </p>
                <div className="text-3xl font-black text-blue-600">
                  {successResult.nomorPendaftaran}
                </div>
                {successResult.namaSiswa && (
                  <div className="text-sm font-bold text-slate-700 mt-2">
                    {successResult.namaSiswa}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={handleCetakBukti}
                  className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition shadow-xl shadow-blue-600/30 flex items-center justify-center gap-3 active:scale-95"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                    />
                  </svg>
                  Cetak Bukti Wawancara
                </button>

                <Link
                  to="/"
                  className="w-full py-3.5 text-slate-400 font-bold text-sm text-center hover:text-slate-600 transition"
                >
                  Kembali ke Beranda
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = step * 25;

  return (
    <div className="py-8 md:py-12 bg-slate-50 min-h-screen relative">
      {loading && (
        <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full text-center shadow-2xl animate-scaleIn">
            <div className="w-20 h-20 border-4 border-amber-100 border-t-amber-500 rounded-full animate-spin mx-auto mb-6" />
            <h3 className="text-xl font-black text-slate-800 mb-2">Menyimpan Data</h3>
            <p className="text-slate-500 text-sm font-medium animate-pulse">
              Mengirim hasil tes wawancara ke database...
            </p>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 max-w-3xl">
        {/* Top Utility Bar */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-blue-600 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-xs transition"
          >
            <span>←</span> Beranda
          </Link>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
          {/* Header & Smart Lookup */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 px-6 sm:px-10 py-8 sm:py-10 text-white border-b-4 border-amber-500">
            <div className="inline-block px-3 py-1 bg-amber-500 text-slate-950 rounded-lg text-xs font-black uppercase tracking-widest mb-3">
              Tahap Seleksi
            </div>
            <h2 className="text-2xl md:text-3xl font-black">TES WAWANCARA SPMB {TAHUN_AJARAN}</h2>
            <p className="text-slate-300 mt-2 text-sm">
              SMK Dwija Praja Kota Pekalongan — Tanda{' '}
              <span className="text-red-400 font-bold">*</span> menunjukkan pertanyaan yang wajib diisi.
            </p>

            {/* Box Verifikasi Nomor Pendaftaran di Header */}
            <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
              <label htmlFor="nomorPendaftaran" className="block text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-2">
                NOMOR PENDAFTARAN <span className="text-red-400">*</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="nomorPendaftaran"
                  name="nomorPendaftaran"
                  type="text"
                  value={formData.nomorPendaftaran}
                  onChange={handleChange}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCekSiswa();
                    }
                  }}
                  placeholder="Tulis angkanya saja, contoh: 250"
                  required
                  className="flex-1 px-4 py-3 rounded-xl bg-white text-slate-900 font-bold placeholder:font-normal placeholder:text-slate-400 focus:ring-4 focus:ring-amber-400/30 outline-none transition"
                />
                <button
                  type="button"
                  onClick={handleCekSiswa}
                  disabled={checkingSiswa}
                  className="px-6 py-3 bg-amber-500 text-slate-950 rounded-xl font-black hover:bg-amber-400 transition shadow-md disabled:opacity-60 flex items-center justify-center gap-2 shrink-0"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.5"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  {checkingSiswa ? 'Mencari...' : 'Cek Siswa'}
                </button>
              </div>
              <p className="text-xs text-slate-300 mt-2">
                Tulis angkanya saja (cth No.Pend 250/XX ditulis: <strong>250</strong>), lalu klik{' '}
                <strong>Cek Siswa</strong> untuk memastikan nama cocok.
              </p>

              {siswaPreview?.status === 'found' && (
                <div className="mt-4 p-4 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-white space-y-1 animate-fadeIn">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
                      ✓ Data Ditemukan ({siswaPreview.nomorPendaftaran})
                    </span>
                    {siswaPreview.sudahWawancara && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-400 text-slate-950">
                        Sudah Pernah Wawancara
                      </span>
                    )}
                  </div>
                  <div className="text-base font-black text-white">{siswaPreview.nama}</div>
                  <div className="text-xs text-slate-200">
                    Asal Sekolah: <strong>{siswaPreview.asalSekolah || '-'}</strong>
                  </div>
                  <div className="text-xs text-slate-200">
                    Pilihan 1: <strong>{siswaPreview.pilihanJurusan1 || '-'}</strong> | Pilihan 2:{' '}
                    <strong>{siswaPreview.pilihanJurusan2 || '-'}</strong>
                  </div>
                </div>
              )}

              {siswaPreview?.status === 'not_found' && (
                <div className="mt-3 p-3.5 rounded-xl bg-red-500/25 border border-red-400/40 text-red-100 text-xs font-semibold">
                  Nomor pendaftaran tersebut belum ditemukan di data pendaftaran online. Periksa kembali angkanya.
                </div>
              )}
            </div>
          </div>

          {/* Progress Stepper Bar (4 Tahap) */}
          <div className="bg-slate-50/90 border-b border-slate-200/80 px-6 sm:px-10 py-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
                Tahap {step} dari 4
              </span>
              <span className="text-xs font-bold text-slate-500">{progressPercent}% Selesai</span>
            </div>
            <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden mb-4">
              <div
                className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
              {[
                { num: 1, title: '1. Kependudukan' },
                { num: 2, title: '2. Orang Tua' },
                { num: 3, title: '3. Bantuan & Ekskul' },
                { num: 4, title: '4. Fisik & Petugas' },
              ].map((item) => {
                const active = step === item.num;
                const passed = step > item.num;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => goToStep(item.num)}
                    className={`py-2.5 px-1.5 rounded-xl text-[11px] sm:text-xs font-bold border transition truncate ${
                      active
                        ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                        : passed
                        ? 'bg-amber-50 text-amber-900 border-amber-200'
                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {item.title}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 md:p-11">
            {errorMsg && (
              <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold flex items-start gap-3 animate-fadeIn">
                <span className="text-red-500 font-black">!</span>
                <span>{errorMsg}</span>
              </div>
            )}

            {/* =================================================================
                TAHAP 1: DATA KEPENDUDUKAN & DOMISILI SISWA
            ================================================================= */}
            {step === 1 && (
              <div className="space-y-6 animate-fadeIn">
                <SectionTitle number="01" title="DATA CALON SISWA BARU" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <FormInput
                      label="Nomor Induk Kependudukan (NIK)"
                      name="nik"
                      value={formData.nik}
                      onChange={handleChange}
                      placeholder="16 digit angka NIK"
                      maxLength={16}
                      required
                    />
                    <p
                      className={`text-xs -mt-3 font-semibold ${
                        formData.nik.length === 16 ? 'text-emerald-600' : 'text-slate-500'
                      }`}
                    >
                      Terisi: {formData.nik.length}/16 digit angka{' '}
                      {formData.nik.length === 16 && '✓'}
                    </p>
                  </div>

                  <div>
                    <FormInput
                      label="NISN (Nomor Induk Siswa Nasional)"
                      name="nisn"
                      value={formData.nisn}
                      onChange={handleChange}
                      placeholder="10 digit angka NISN"
                      maxLength={10}
                    />
                    <p className="text-xs text-slate-500 -mt-3 leading-relaxed">
                      Terisi: <strong>{formData.nisn.length}/10</strong> digit. Bila tidak tahu NISN
                      bisa dicari disini{' '}
                      <a
                        href="https://nisn.data.kemdikbud.go.id/index.php/Cindex/formcaribynama"
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 font-bold underline hover:text-blue-800"
                      >
                        KLIK DISINI UNTUK CARI NISN
                      </a>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormSelect
                    label="Kewarga Negaraan"
                    name="kewarganegaraan"
                    value={formData.kewarganegaraan}
                    onChange={handleChange}
                    options={KEWARGANEGARAAN_OPTIONS}
                  />
                  <FormSelect
                    label="Berkebutuhan Khusus"
                    name="berkebutuhanKhusus"
                    value={formData.berkebutuhanKhusus}
                    onChange={handleChange}
                    options={YA_TIDAK_OPTIONS}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormSelect
                    label="Tempat Tinggal"
                    name="tempatTinggal"
                    value={formData.tempatTinggal}
                    onChange={handleChange}
                    options={TEMPAT_TINGGAL_OPTIONS}
                  />
                  <FormSelect
                    label="Moda Transportasi"
                    name="modaTransportasi"
                    value={formData.modaTransportasi}
                    onChange={handleChange}
                    options={MODA_TRANSPORTASI_OPTIONS}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormSelect
                    label="Anak keberapa"
                    name="anakKe"
                    value={formData.anakKe}
                    onChange={handleChange}
                    options={ANAK_KE_OPTIONS}
                  />
                  <div>
                    <FormSelect
                      label="Jumlah Saudara Kandung"
                      name="jumlahSaudara"
                      value={formData.jumlahSaudara}
                      onChange={handleChange}
                      options={JUMLAH_SAUDARA_OPTIONS}
                    />
                    <p className="text-xs text-slate-500 -mt-3 leading-relaxed">
                      Jumlah saudara kandung dihitung tanpa menyertakan peserta didik (jumlah kakak +
                      jumlah adik). Isikan 0 apabila anak tunggal.
                    </p>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-200 flex justify-end">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="w-full sm:w-auto px-8 py-3.5 bg-amber-500 text-slate-950 rounded-xl font-black hover:bg-amber-400 transition shadow-md flex items-center justify-center gap-2"
                  >
                    <span>Lanjut: Data Orang Tua &amp; Wali</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {/* =================================================================
                TAHAP 2: DATA AYAH, IBU, PEMBIAYAAN & WALI
            ================================================================= */}
            {step === 2 && (
              <div className="space-y-8 animate-fadeIn">
                {/* Data Ayah */}
                <section className="p-5 sm:p-6 rounded-2xl border border-sky-200/80 bg-sky-50/40">
                  <SectionTitle number="02" title="Data Ayah Kandung" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormSelect
                      label="Keberadaan Ayah"
                      name="keberadaanAyah"
                      value={formData.keberadaanAyah}
                      onChange={handleChange}
                      options={KEBERADAAN_ORTU_OPTIONS}
                    />
                    <FormInput
                      label="Nama Ayah Kandung"
                      name="namaAyah"
                      value={formData.namaAyah}
                      onChange={handleChange}
                    />
                    <FormSelect
                      label="Pendidikan Ayah"
                      name="pendidikanAyah"
                      value={formData.pendidikanAyah}
                      onChange={handleChange}
                      options={PENDIDIKAN_OPTIONS}
                    />
                    <FormSelect
                      label="Pekerjaan Ayah"
                      name="pekerjaanAyah"
                      value={formData.pekerjaanAyah}
                      onChange={handleChange}
                      options={PEKERJAAN_OPTIONS}
                    />
                    <div className="md:col-span-2">
                      <FormSelect
                        label="Penghasilan bulanan Ayah"
                        name="penghasilanAyah"
                        value={formData.penghasilanAyah}
                        onChange={handleChange}
                        options={PENGHASILAN_OPTIONS}
                      />
                    </div>
                  </div>
                </section>

                {/* Data Ibu */}
                <section className="p-5 sm:p-6 rounded-2xl border border-pink-200/80 bg-pink-50/40">
                  <SectionTitle number="03" title="Data Ibu Kandung" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormSelect
                      label="Keberadaan Ibu"
                      name="keberadaanIbu"
                      value={formData.keberadaanIbu}
                      onChange={handleChange}
                      options={KEBERADAAN_ORTU_OPTIONS}
                    />
                    <FormInput
                      label="Nama Ibu Kandung"
                      name="namaIbu"
                      value={formData.namaIbu}
                      onChange={handleChange}
                    />
                    <FormSelect
                      label="Pendidikan Ibu"
                      name="pendidikanIbu"
                      value={formData.pendidikanIbu}
                      onChange={handleChange}
                      options={PENDIDIKAN_OPTIONS}
                    />
                    <FormSelect
                      label="Pekerjaan Ibu"
                      name="pekerjaanIbu"
                      value={formData.pekerjaanIbu}
                      onChange={handleChange}
                      options={PEKERJAAN_OPTIONS}
                    />
                    <div className="md:col-span-2">
                      <FormSelect
                        label="Penghasilan bulanan Ibu"
                        name="penghasilanIbu"
                        value={formData.penghasilanIbu}
                        onChange={handleChange}
                        options={PENGHASILAN_OPTIONS}
                      />
                    </div>
                  </div>
                </section>

                {/* Sumber Pembiayaan & Wali */}
                <section className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/70">
                  <SectionTitle number="04" title="Sumber Pembiayaan & Data Wali" />
                  <div className="mb-4">
                    <FormSelect
                      label="Sumber Pembiayaan"
                      name="sumberPembiayaan"
                      value={formData.sumberPembiayaan}
                      onChange={handleChange}
                      options={SUMBER_PEMBIAYAAN_OPTIONS}
                    />
                    <p className="text-xs text-slate-500 -mt-3">
                      Lengkapi data Wali Murid jika sumber pembiayaan dari Wali Murid (Selain
                      orangtua kandung).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                    <FormInput
                      label="Nama Wali"
                      name="namaWali"
                      value={formData.namaWali}
                      onChange={handleChange}
                    />
                    <FormSelect
                      label="Pendidikan Wali"
                      name="pendidikanWali"
                      value={formData.pendidikanWali}
                      onChange={handleChange}
                      options={PENDIDIKAN_OPTIONS}
                    />
                    <FormSelect
                      label="Pekerjaan Wali"
                      name="pekerjaanWali"
                      value={formData.pekerjaanWali}
                      onChange={handleChange}
                      options={PEKERJAAN_OPTIONS}
                    />
                    <FormSelect
                      label="Penghasilan bulanan Wali"
                      name="penghasilanWali"
                      value={formData.penghasilanWali}
                      onChange={handleChange}
                      options={PENGHASILAN_OPTIONS}
                    />
                    <div className="md:col-span-2">
                      <FormInput
                        label="No. HP/WA Orangtua/Wali"
                        name="teleponOrtuWali"
                        type="tel"
                        value={formData.teleponOrtuWali}
                        onChange={handleChange}
                        placeholder="08xxxxxxxxxx"
                      />
                    </div>
                  </div>
                </section>

                <div className="pt-4 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition"
                  >
                    ← Kembali
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="w-full sm:w-auto px-8 py-3.5 bg-amber-500 text-slate-950 rounded-xl font-black hover:bg-amber-400 transition shadow-md flex items-center justify-center gap-2"
                  >
                    <span>Lanjut: Bantuan &amp; Ekstrakurikuler</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {/* =================================================================
                TAHAP 3: BANTUAN PEMERINTAH & MINAT EKSTRAKURIKULER
            ================================================================= */}
            {step === 3 && (
              <div className="space-y-8 animate-fadeIn">
                <section>
                  <SectionTitle number="05" title="Program Bantuan Pemerintah" />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <FormSelect
                      label="Penerima KKS (Kartu Keluarga Sejahtera)"
                      name="penerimaKKS"
                      value={formData.penerimaKKS}
                      onChange={handleChange}
                      options={['Ya', 'Tidak']}
                    />
                    <FormSelect
                      label="Penerima KPS/PKH (Kartu Perlindungan Sosial/Program Keluarga Harapan)"
                      name="penerimaKPS"
                      value={formData.penerimaKPS}
                      onChange={handleChange}
                      options={['Ya', 'Tidak']}
                    />
                    <FormSelect
                      label="Penerima KIP (Kartu Indonesia Pintar)"
                      name="penerimaKIP"
                      value={formData.penerimaKIP}
                      onChange={handleChange}
                      options={['Ya', 'Tidak']}
                    />
                  </div>
                  <div className="mt-4">
                    <FormInput
                      label="Nama tertera di KIP (Bagi yang memiliki)"
                      name="namaKIP"
                      value={formData.namaKIP}
                      onChange={handleChange}
                      placeholder={
                        formData.penerimaKIP === 'Ya'
                          ? 'Wajib diisi sesuai nama di kartu KIP'
                          : 'Kosongkan jika tidak memiliki KIP'
                      }
                    />
                  </div>
                </section>

                <section>
                  <SectionTitle number="06" title="Jenis Ekstrakurikuler yang diminati" />
                  <p className="text-xs text-slate-500 mb-4 -mt-2">
                    Boleh memilih lebih dari 1 pilihan
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {EKSKUL_OPTIONS.map((item) => {
                      const checked = formData.ekstrakurikuler.includes(item);
                      return (
                        <label
                          key={item}
                          className={`flex items-center gap-3 p-3.5 rounded-2xl border-2 cursor-pointer transition ${
                            checked
                              ? 'bg-blue-50/80 border-blue-600 text-blue-950 font-bold shadow-xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleEkskul(item)}
                            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                          />
                          <span className="text-sm">{item}</span>
                        </label>
                      );
                    })}
                  </div>
                </section>

                <div className="pt-4 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition"
                  >
                    ← Kembali
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(4)}
                    className="w-full sm:w-auto px-8 py-3.5 bg-amber-500 text-slate-950 rounded-xl font-black hover:bg-amber-400 transition shadow-md flex items-center justify-center gap-2"
                  >
                    <span>Lanjut: Data Fisik &amp; Petugas</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {/* =================================================================
                TAHAP 4: DATA PERIODIK, MOTIVASI, PEMERIKSAAN & PETUGAS
            ================================================================= */}
            {step === 4 && (
              <div className="space-y-8 animate-fadeIn">
                <section>
                  <SectionTitle number="07" title="Data Periodik, Motivasi & Pemeriksaan" />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end mb-5">
                    <FormInput
                      label="Tinggi Badan (dalam cm)"
                      name="tinggiBadan"
                      type="number"
                      value={formData.tinggiBadan}
                      onChange={handleChange}
                      placeholder="Contoh: 165"
                    />
                    <FormInput
                      label="Berat Badan (dalam kg)"
                      name="beratBadan"
                      type="number"
                      value={formData.beratBadan}
                      onChange={handleChange}
                      placeholder="Contoh: 52"
                    />
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center mb-1">
                      <span className="text-[11px] font-semibold text-slate-400 block">
                        Indeks Massa Tubuh (IMT)
                      </span>
                      <span className="text-sm font-black text-blue-700">{calculateIMT()}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormSelect
                      label="Jarak tempat tinggal ke sekolah"
                      name="jarakSekolah"
                      value={formData.jarakSekolah}
                      onChange={handleChange}
                      options={JARAK_SEKOLAH_OPTIONS}
                    />
                    <FormInput
                      label="Perkiraan Waktu Tempuh ke sekolah (dalam menit)"
                      name="waktuTempuh"
                      type="number"
                      value={formData.waktuTempuh}
                      onChange={handleChange}
                      placeholder="Contoh: 15"
                    />
                    <FormSelect
                      label="Motivasi Sekolah di SMK Dwija Praja"
                      name="motivasiSekolah"
                      value={formData.motivasiSekolah}
                      onChange={handleChange}
                      options={MOTIVASI_OPTIONS}
                    />
                    <FormSelect
                      label="Buta Warna"
                      name="butaWarna"
                      value={formData.butaWarna}
                      onChange={handleChange}
                      options={BUTA_WARNA_OPTIONS}
                    />
                  </div>
                </section>

                <section>
                  <SectionTitle number="08" title="Petugas Wawancara" />
                  <div className="space-y-4">
                    <FormSelect
                      label="Petugas Wawancara"
                      name="petugasWawancara"
                      value={formData.petugasWawancara}
                      options={[...PETUGAS_WAWANCARA_OPTIONS, 'Yang lain']}
                      onChange={(e) => {
                        if (e.target.value === 'Yang lain') {
                          setPetugasLain(true);
                          setFormData((prev) => ({ ...prev, petugasWawancara: 'Yang lain' }));
                        } else {
                          setPetugasLain(false);
                          handleChange(e);
                        }
                      }}
                    />

                    {petugasLain && (
                      <FormInput
                        label="Nama Petugas Wawancara (Yang lain)"
                        name="petugasLainnya"
                        value={formData.petugasLainnya}
                        onChange={handleChange}
                        placeholder="Masukkan nama petugas wawancara"
                      />
                    )}
                  </div>
                </section>

                <div className="pt-6 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="w-full sm:w-auto px-6 py-4 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition"
                  >
                    ← Kembali
                  </button>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-10 py-4 bg-amber-500 text-slate-950 rounded-xl font-black hover:bg-amber-400 transition shadow-lg shadow-amber-500/25 flex items-center justify-center gap-3"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.5"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Simpan Data Wawancara
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

const SectionTitle: React.FC<{ number: string; title: string }> = ({ number, title }) => (
  <h3 className="text-lg font-bold text-slate-800 mb-5 flex items-center border-b border-slate-100 pb-3">
    <span className="w-8 h-8 bg-amber-100 text-amber-800 rounded-lg flex items-center justify-center mr-3 text-sm font-bold shrink-0">
      {number}
    </span>
    {title}
  </h3>
);

export default Wawancara;
