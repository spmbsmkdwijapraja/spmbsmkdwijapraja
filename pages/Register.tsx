import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FormInput, FormSelect } from '../components/FormComponents';
import {
  AGAMA_OPTIONS,
  INFO_SOURCES,
  JURUSAN_OPTIONS,
  PETUGAS_OPTIONS,
  TAHUN_1,
  TAHUN_AJARAN,
} from '../constants';
import { api } from '../services/api';

const DRAFT_KEY = 'spmb_dwijapraja_register_draft_v1';
const JENIS_KELAMIN_OPTIONS = ['Laki-laki', 'Perempuan'];
const PETUGAS_REGISTER_LIST = ['-- Tidak Didampingi Petugas --', ...PETUGAS_OPTIONS, 'Yang lain'];

const INITIAL_FORM = {
  nama: '',
  jenisKelamin: '',
  agama: '',
  tempatLahir: '',
  tanggalLahir: '',
  alamat: '',
  desa: '',
  rT: '',
  rW: '',
  kecamatan: '',
  kabupatenKota: '',
  provinsi: 'Jawa Tengah',
  teleponSiswa: '',
  email: '',
  asalSekolah: '',
  tahunLulus: TAHUN_1,
  pilihanJurusan1: '',
  pilihanJurusan2: '',
  sumberInformasi: '',
  namaOrtuWali: '',
  teleponOrtuWali: '',
  petugasPendaftaran: '',
  petugasLainnya: '',
};

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('Memulai pendaftaran...');
  const [petugasLain, setPetugasLain] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [draftSaved, setDraftSaved] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const isFirstRender = useRef(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setFormData((prev) => ({ ...prev, ...parsed }));
        if (parsed.petugasPendaftaran === 'Yang lain') {
          setPetugasLain(true);
        }
        setDraftSaved(true);
      }
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  }, []);

  // Simpan draft hanya setelah user berhenti mengetik 700ms (anti-lag)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
        setDraftSaved(true);
      } catch {
        // Abaikan error quota
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [formData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (errorMsg) setErrorMsg('');

    let formattedValue = value;
    if (name === 'nama' || name === 'petugasLainnya') {
      formattedValue = value.toUpperCase();
    } else if (name === 'teleponSiswa' || name === 'teleponOrtuWali') {
      formattedValue = value.replace(/\D/g, '').slice(0, 15);
    }

    setFormData((prev) => ({ ...prev, [name]: formattedValue }));
  };

  const setDirectField = (name: keyof typeof INITIAL_FORM, value: string) => {
    if (errorMsg) setErrorMsg('');
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateStep = (targetStep: number): boolean => {
    if (targetStep === 1) {
      if (!formData.nama.trim()) return setErrorMsg('Nama Lengkap wajib diisi.'), false;
      if (!formData.jenisKelamin) return setErrorMsg('Jenis Kelamin wajib dipilih.'), false;
      if (!formData.agama) return setErrorMsg('Agama wajib dipilih.'), false;
      if (!formData.tempatLahir.trim()) return setErrorMsg('Tempat Lahir wajib diisi.'), false;
      if (!formData.tanggalLahir.trim()) return setErrorMsg('Tanggal Lahir wajib diisi.'), false;
    }

    if (targetStep === 2) {
      if (!formData.alamat.trim()) return setErrorMsg('Alamat wajib diisi.'), false;
      if (!formData.desa.trim()) return setErrorMsg('Desa/Kelurahan wajib diisi.'), false;
      if (!formData.rT.trim() || !formData.rW.trim()) return setErrorMsg('RT dan RW wajib diisi.'), false;
      if (!formData.kecamatan.trim()) return setErrorMsg('Kecamatan wajib diisi.'), false;
      if (!formData.kabupatenKota.trim()) return setErrorMsg('Kabupaten/Kota wajib diisi.'), false;
      if (!formData.provinsi.trim()) return setErrorMsg('Provinsi wajib diisi.'), false;
      if (!formData.teleponSiswa.trim()) return setErrorMsg('No. HP/WA Siswa wajib diisi.'), false;
      if (!formData.asalSekolah.trim()) return setErrorMsg('Asal Sekolah/SMP/MTs/Sederajat wajib diisi.'), false;
      if (!String(formData.tahunLulus).trim()) return setErrorMsg('Tahun Lulus wajib diisi.'), false;
    }

    if (targetStep === 3) {
      if (!formData.pilihanJurusan1) return setErrorMsg('Pilihan Jurusan ke 1 wajib dipilih.'), false;
      if (!formData.pilihanJurusan2) return setErrorMsg('Pilihan Jurusan ke 2 wajib dipilih.'), false;
      if (formData.pilihanJurusan1 === formData.pilihanJurusan2) {
        return setErrorMsg('Pilihan Jurusan ke 1 dan ke 2 tidak boleh sama.'), false;
      }
      if (!formData.sumberInformasi) return setErrorMsg('Sumber Informasi SPMB wajib dipilih.'), false;
      if (!formData.namaOrtuWali.trim()) return setErrorMsg('Nama Orangtua/Wali Murid wajib diisi.'), false;
      if (!formData.teleponOrtuWali.trim()) return setErrorMsg('No. HP/WA Orangtua/Wali Murid wajib diisi.'), false;
      if (petugasLain && !formData.petugasLainnya.trim()) {
        return setErrorMsg('Nama Petugas Lainnya wajib diisi.'), false;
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

  const handleResetForm = () => {
    if (!window.confirm('Kosongkan semua isian formulir pendaftaran?')) return;
    localStorage.removeItem(DRAFT_KEY);
    setFormData(INITIAL_FORM);
    setPetugasLain(false);
    setDraftSaved(false);
    setErrorMsg('');
    setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLoading(true);
    setLoadingStatus('Mengirim data pendaftaran...');
    setTimeout(() => setLoadingStatus('Menyusun bukti pendaftaran...'), 2000);

    try {
      const petugasFinal = petugasLain
        ? formData.petugasLainnya.trim()
        : formData.petugasPendaftaran === '-- Tidak Didampingi Petugas --'
        ? ''
        : formData.petugasPendaftaran;

      const payload = {
        nama: formData.nama.trim().replace(/\s+/g, ' ').toUpperCase(),
        jenisKelamin: formData.jenisKelamin,
        agama: formData.agama,
        tempatLahir: formData.tempatLahir.trim(),
        tanggalLahir: formData.tanggalLahir,
        alamat: formData.alamat.trim(),
        desa: formData.desa.trim(),
        rT: formData.rT.trim(),
        rW: formData.rW.trim(),
        kecamatan: formData.kecamatan.trim(),
        kabupatenKota: formData.kabupatenKota.trim(),
        provinsi: formData.provinsi.trim(),
        teleponSiswa: formData.teleponSiswa.trim(),
        email: formData.email.trim(),
        asalSekolah: formData.asalSekolah.trim(),
        tahunLulus: String(formData.tahunLulus).trim(),
        pilihanJurusan1: formData.pilihanJurusan1,
        pilihanJurusan2: formData.pilihanJurusan2,
        sumberInformasi: formData.sumberInformasi,
        namaOrtuWali: formData.namaOrtuWali.trim(),
        teleponOrtuWali: formData.teleponOrtuWali.trim(),
        petugasPendaftaran: petugasFinal,
      };

      const result = await api.submitRegistration(payload);
      if (result.success) {
        localStorage.removeItem(DRAFT_KEY);
        navigate('/success', { state: { data: result } });
      } else {
        setErrorMsg('Gagal mengirim pendaftaran: ' + result.error);
        setLoading(false);
      }
    } catch (error) {
      console.error('Submission error:', error);
      setErrorMsg('Terjadi kesalahan koneksi ke server.');
      setLoading(false);
    }
  };

  const progressPercent = Math.round((step / 3) * 100);

  return (
    <div className="py-8 md:py-12 bg-slate-50 min-h-screen relative">
      {loading && (
        <div className="fixed inset-0 z-[100] bg-slate-900/85 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full text-center shadow-2xl">
            <div className="mb-8 relative">
              <div className="w-20 h-20 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto" />
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
              </div>
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">Sedang Diproses</h3>
            <p className="text-slate-500 text-sm font-medium">{loadingStatus}</p>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-blue-600 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-xs"
          >
            <span>←</span> Beranda
          </Link>

          <div className="flex items-center gap-2">
            {draftSaved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1.5 rounded-xl">
                ✓ Draft tersimpan
              </span>
            )}
            <button
              type="button"
              onClick={handleResetForm}
              className="text-xs font-semibold text-slate-500 hover:text-red-600 bg-white border border-slate-200 px-3 py-2 rounded-xl"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-blue-900 px-6 sm:px-10 py-8 sm:py-10 text-white border-b-4 border-blue-500">
            <div className="inline-block px-3 py-1 bg-blue-500/20 border border-blue-400/30 text-sky-200 rounded-lg text-xs font-extrabold uppercase tracking-widest mb-3">
              Pendaftaran Online
            </div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight">
              FORMULIR SPMB {TAHUN_AJARAN}
            </h2>
            <p className="text-blue-100/90 mt-2 text-sm">
              SMK Dwija Praja Kota Pekalongan — Tanda{' '}
              <span className="text-red-400 font-bold">*</span> menunjukkan pertanyaan yang wajib diisi.
            </p>
          </div>

          <div className="bg-slate-50 border-b border-slate-200/80 px-6 sm:px-10 py-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
                Langkah {step} dari 3
              </span>
              <span className="text-xs font-bold text-slate-500">{progressPercent}% Selesai</span>
            </div>
            <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden mb-4">
              <div
                className="bg-blue-600 h-full transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { num: 1, title: 'Data Siswa' },
                { num: 2, title: 'Alamat & Sekolah' },
                { num: 3, title: 'Jurusan & Ortu' },
              ].map((item) => {
                const active = step === item.num;
                const passed = step > item.num;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => goToStep(item.num)}
                    className={`flex items-center justify-center gap-2 py-2.5 px-2 rounded-xl text-xs font-bold border ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : passed
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-extrabold shrink-0 ${
                        active
                          ? 'bg-white text-blue-600'
                          : passed
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {passed ? '✓' : item.num}
                    </span>
                    <span className="truncate">{item.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 md:p-11">
            {errorMsg && (
              <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold flex items-start gap-3">
                <span className="text-red-500 font-black">!</span>
                <span>{errorMsg}</span>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <SectionTitle number="01" title="Data Calon Peserta Didik" />

                <div>
                  <FormInput
                    label="Nama Lengkap"
                    name="nama"
                    value={formData.nama}
                    onChange={handleChange}
                    placeholder="CONTOH: SOELTONY AHMAD"
                    required
                  />
                  <p className="text-xs text-slate-500 -mt-3">
                    Otomatis ditulis dengan huruf besar/kapital sesuai ijazah.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Jenis Kelamin <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {JENIS_KELAMIN_OPTIONS.map((jk) => {
                      const selected = formData.jenisKelamin === jk;
                      return (
                        <button
                          key={jk}
                          type="button"
                          onClick={() => setDirectField('jenisKelamin', jk)}
                          className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between ${
                            selected
                              ? 'border-blue-600 bg-blue-50 text-blue-950'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <span className="font-bold text-sm">{jk}</span>
                          <span
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[11px] font-bold ${
                              selected
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : 'border-slate-300'
                            }`}
                          >
                            {selected ? '✓' : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <FormSelect
                  label="Agama"
                  name="agama"
                  value={formData.agama}
                  onChange={handleChange}
                  options={AGAMA_OPTIONS}
                  required
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormInput
                    label="Tempat Lahir"
                    name="tempatLahir"
                    value={formData.tempatLahir}
                    onChange={handleChange}
                    placeholder="Contoh: Pekalongan"
                    required
                  />
                  <FormInput
                    label="Tanggal Lahir"
                    name="tanggalLahir"
                    type="date"
                    value={formData.tanggalLahir}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="pt-6 border-t border-slate-200 flex justify-end">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
                  >
                    <span>Lanjut: Alamat &amp; Sekolah</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <SectionTitle number="02" title="Domisili, Kontak & Asal Sekolah" />

                <FormInput
                  label="Alamat"
                  name="alamat"
                  value={formData.alamat}
                  onChange={handleChange}
                  placeholder="Nama Jalan / Gang / Nomor Rumah"
                  required
                  type="textarea"
                  rows={2}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormInput
                    label="Desa/Kelurahan"
                    name="desa"
                    value={formData.desa}
                    onChange={handleChange}
                    required
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormInput
                      label="RT"
                      name="rT"
                      value={formData.rT}
                      onChange={handleChange}
                      placeholder="001"
                      required
                    />
                    <FormInput
                      label="RW"
                      name="rW"
                      value={formData.rW}
                      onChange={handleChange}
                      placeholder="002"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormInput
                    label="Kecamatan"
                    name="kecamatan"
                    value={formData.kecamatan}
                    onChange={handleChange}
                    required
                  />
                  <div>
                    <FormInput
                      label="Kabupaten/Kota"
                      name="kabupatenKota"
                      value={formData.kabupatenKota}
                      onChange={handleChange}
                      required
                    />
                    <p className="text-xs text-slate-500 -mt-3">
                      Contoh: Kota Pekalongan atau Kabupaten Pekalongan, Kabupaten Batang dll.
                    </p>
                  </div>
                </div>

                <FormInput
                  label="Provinsi"
                  name="provinsi"
                  value={formData.provinsi}
                  onChange={handleChange}
                  required
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
                  <div>
                    <FormInput
                      label="No. HP/WA Siswa"
                      name="teleponSiswa"
                      type="tel"
                      value={formData.teleponSiswa}
                      onChange={handleChange}
                      placeholder="08xxxxxxxxxx"
                      required
                    />
                    <p className="text-xs text-slate-500 -mt-3 leading-relaxed">
                      Usahakan belum pernah didaftarkan pada pendaftar lain, jika no HP sudah terdaftar maka hanya menerima formulir via email dan tidak dapat menerima formulir dari chat WA. Anda juga dapat mengunduh dan mencetak formulir di sekretariat PPDB SMK Dwija Praja secara langsung.
                    </p>
                  </div>
                  <FormInput
                    label="Alamat Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Opsional"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
                  <FormInput
                    label="Asal Sekolah/SMP/MTs/Sederajat"
                    name="asalSekolah"
                    value={formData.asalSekolah}
                    onChange={handleChange}
                    placeholder="Contoh: SMP Negeri 1 Pekalongan"
                    required
                  />
                  <FormInput
                    label="Tahun Lulus"
                    name="tahunLulus"
                    type="number"
                    value={formData.tahunLulus}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="pt-6 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200"
                  >
                    ← Kembali
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
                  >
                    <span>Lanjut: Jurusan &amp; Orang Tua</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8">
                <section>
                  <SectionTitle number="03" title="Pilihan Jurusan / Kompetensi Keahlian" />
                  <p className="text-sm text-slate-500 mb-4 -mt-2">
                    Pilihlah jurusan yang sesuai minat dan bakat anda (Pilihan 1 dan 2 harus berbeda).
                  </p>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        Pilihan Jurusan ke 1 (Prioritas Utama) <span className="text-red-500">*</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {JURUSAN_OPTIONS.map((jur) => {
                          const selected = formData.pilihanJurusan1 === jur;
                          return (
                            <button
                              key={jur}
                              type="button"
                              onClick={() => {
                                if (jur === formData.pilihanJurusan2) {
                                  setErrorMsg('Pilihan Jurusan ke 1 tidak boleh sama dengan ke 2.');
                                  return;
                                }
                                setDirectField('pilihanJurusan1', jur);
                              }}
                              className={`p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 ${
                                selected
                                  ? 'border-blue-600 bg-blue-50 text-blue-950'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <span className="font-bold text-sm leading-snug">{jur}</span>
                              <span
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[11px] font-bold shrink-0 ${
                                  selected
                                    ? 'bg-blue-600 border-blue-600 text-white'
                                    : 'border-slate-300'
                                }`}
                              >
                                {selected ? '✓' : ''}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <FormSelect
                      label="Pilihan Jurusan ke 2 (Alternatif)"
                      name="pilihanJurusan2"
                      value={formData.pilihanJurusan2}
                      options={JURUSAN_OPTIONS}
                      required
                      onChange={(e) => {
                        if (e.target.value && e.target.value === formData.pilihanJurusan1) {
                          setErrorMsg('Pilihan Jurusan ke 2 tidak boleh sama dengan ke 1.');
                          return;
                        }
                        handleChange(e);
                      }}
                    />
                  </div>
                </section>

                <section>
                  <SectionTitle number="04" title="Informasi Pendaftaran" />
                  <FormSelect
                    label="Dari mana Anda mendapatkan info SPMB SMK Dwija Praja"
                    name="sumberInformasi"
                    value={formData.sumberInformasi}
                    options={INFO_SOURCES}
                    required
                    onChange={handleChange}
                  />
                </section>

                <section>
                  <SectionTitle number="05" title="Data Orang Tua / Wali Murid" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormInput
                      label="Nama Orangtua/Wali Murid"
                      name="namaOrtuWali"
                      value={formData.namaOrtuWali}
                      onChange={handleChange}
                      required
                    />
                    <FormInput
                      label="No. HP/WA Orangtua/Wali Murid"
                      name="teleponOrtuWali"
                      type="tel"
                      value={formData.teleponOrtuWali}
                      onChange={handleChange}
                      placeholder="08xxxxxxxxxx"
                      required
                    />
                  </div>
                </section>

                <section>
                  <SectionTitle number="06" title="Petugas Pendaftaran" />
                  <p className="text-sm text-slate-500 mb-4 -mt-2">
                    Kosongi jika calon peserta didik baru mengisi form tidak didampingi petugas pendaftaran atau mengisi form di rumah.
                  </p>

                  <div className="space-y-4">
                    <FormSelect
                      label="Petugas Pendaftaran"
                      name="petugasPendaftaran"
                      value={formData.petugasPendaftaran}
                      options={PETUGAS_REGISTER_LIST}
                      onChange={(e) => {
                        if (e.target.value === 'Yang lain') {
                          setPetugasLain(true);
                          setDirectField('petugasPendaftaran', 'Yang lain');
                        } else {
                          setPetugasLain(false);
                          handleChange(e);
                        }
                      }}
                    />

                    {petugasLain && (
                      <FormInput
                        label="Nama Petugas Lainnya"
                        name="petugasLainnya"
                        value={formData.petugasLainnya}
                        onChange={handleChange}
                        required
                        placeholder="Masukkan nama petugas lainnya"
                      />
                    )}
                  </div>
                </section>

                <div className="pt-6 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="w-full sm:w-auto px-6 py-4 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200"
                  >
                    ← Kembali
                  </button>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-10 py-4 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-600/25 flex items-center justify-center gap-3"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Selesaikan Pendaftaran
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

const SectionTitle: React.FC<{ number: string; title: string }> = React.memo(({ number, title }) => (
  <h3 className="text-lg font-bold text-slate-800 mb-5 flex items-center border-b border-slate-100 pb-3">
    <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mr-3 text-sm font-bold shrink-0">
      {number}
    </span>
    {title}
  </h3>
));

export default Register;
