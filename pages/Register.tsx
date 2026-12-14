import React, { useCallback, useEffect, useRef, useState } from 'react';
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

const DRAFT_KEY = 'spmb_dwijapraja_register_draft_v3';
const JENIS_KELAMIN_OPTIONS = ['Laki-laki', 'Perempuan'];
const PETUGAS_REGISTER_LIST = ['-- Tidak Didampingi Petugas --', ...PETUGAS_OPTIONS, 'Yang lain'];

interface RegisterFormValues {
  nama: string;
  jenisKelamin: string;
  agama: string;
  tempatLahir: string;
  tanggalLahir: string;
  alamat: string;
  desa: string;
  rT: string;
  rW: string;
  kecamatan: string;
  kabupatenKota: string;
  provinsi: string;
  teleponSiswa: string;
  email: string;
  asalSekolah: string;
  tahunLulus: string;
  pilihanJurusan1: string;
  pilihanJurusan2: string;
  sumberInformasi: string;
  namaOrtuWali: string;
  teleponOrtuWali: string;
  petugasPendaftaran: string;
  petugasLainnya: string;
}

// 20 kolom wajib (Email & Petugas opsional; Petugas Lainnya wajib jika pilih "Yang lain")
const REQUIRED_REGISTER_FIELDS: (keyof RegisterFormValues)[] = [
  'nama',
  'jenisKelamin',
  'agama',
  'tempatLahir',
  'tanggalLahir',
  'alamat',
  'desa',
  'rT',
  'rW',
  'kecamatan',
  'kabupatenKota',
  'provinsi',
  'teleponSiswa',
  'asalSekolah',
  'tahunLulus',
  'pilihanJurusan1',
  'pilihanJurusan2',
  'sumberInformasi',
  'namaOrtuWali',
  'teleponOrtuWali',
];

const getRegisterStats = (values: RegisterFormValues, isPetugasLain: boolean) => {
  const fields = isPetugasLain
    ? [...REQUIRED_REGISTER_FIELDS, 'petugasLainnya' as keyof RegisterFormValues]
    : REQUIRED_REGISTER_FIELDS;

  let filled = 0;
  for (const key of fields) {
    if (String(values[key] || '').trim().length > 0) {
      filled++;
    }
  }
  const total = fields.length;
  return {
    filled,
    total,
    percent: Math.round((filled / total) * 100),
  };
};

const createInitialForm = (): RegisterFormValues => ({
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
  provinsi: '',
  teleponSiswa: '',
  email: '',
  asalSekolah: '',
  tahunLulus: '',
  pilihanJurusan1: '',
  pilihanJurusan2: '',
  sumberInformasi: '',
  namaOrtuWali: '',
  teleponOrtuWali: '',
  petugasPendaftaran: '',
  petugasLainnya: '',
});

interface PopupState {
  open: boolean;
  type: 'warning' | 'error' | 'confirm';
  title: string;
  message: string;
  onConfirm?: () => void;
}

const FastFormInput: React.FC<{
  label: string;
  name: keyof RegisterFormValues;
  formRef: React.MutableRefObject<RegisterFormValues>;
  onFieldPresenceChange?: () => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  rows?: number;
  uppercase?: boolean;
  digitsOnly?: boolean;
  maxLength?: number;
}> = React.memo(
  ({
    label,
    name,
    formRef,
    onFieldPresenceChange,
    type,
    placeholder,
    required,
    rows,
    uppercase,
    digitsOnly,
    maxLength,
  }) => {
    const [val, setVal] = useState<string>(() => formRef.current[name] || '');
    const hadValueRef = useRef<boolean>(Boolean((formRef.current[name] || '').trim()));

    const handleChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
      let next = e.target.value;
      if (uppercase) next = next.toUpperCase();
      if (digitsOnly) next = next.replace(/\D/g, '');
      if (maxLength) next = next.slice(0, maxLength);
      formRef.current[name] = next;
      setVal(next);

      const hasValueNow = next.trim().length > 0;
      if (hadValueRef.current !== hasValueNow) {
        hadValueRef.current = hasValueNow;
        onFieldPresenceChange?.();
      }
    };

    return (
      <FormInput
        label={label}
        name={name}
        type={type}
        value={val}
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
      />
    );
  }
);

const FastFormSelect: React.FC<{
  label: string;
  name: keyof RegisterFormValues;
  formRef: React.MutableRefObject<RegisterFormValues>;
  onFieldPresenceChange?: () => void;
  options: string[];
  required?: boolean;
  onValueChange?: (value: string) => boolean | void;
}> = React.memo(
  ({ label, name, formRef, onFieldPresenceChange, options, required, onValueChange }) => {
    const [val, setVal] = useState<string>(() => formRef.current[name] || '');
    const hadValueRef = useRef<boolean>(Boolean((formRef.current[name] || '').trim()));

    const handleChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
      const next = e.target.value;
      if (onValueChange && onValueChange(next) === false) {
        return;
      }
      formRef.current[name] = next;
      setVal(next);

      const hasValueNow = next.trim().length > 0;
      if (hadValueRef.current !== hasValueNow) {
        hadValueRef.current = hasValueNow;
        onFieldPresenceChange?.();
      }
    };

    return (
      <FormSelect
        label={label}
        name={name}
        value={val}
        onChange={handleChange}
        options={options}
        required={required}
      />
    );
  }
);

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<number>(1);
  const [formKey, setFormKey] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('Memulai pendaftaran...');
  const [petugasLain, setPetugasLain] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [jenisKelamin, setJenisKelamin] = useState('');
  const [jurusan1, setJurusan1] = useState('');
  const [stats, setStats] = useState(() => getRegisterStats(createInitialForm(), false));

  const [popup, setPopup] = useState<PopupState>({
    open: false,
    type: 'warning',
    title: '',
    message: '',
  });

  const formRef = useRef<RegisterFormValues>(createInitialForm());

  const syncProgress = useCallback(
    (overridePetugasLain?: boolean) => {
      const isLain = overridePetugasLain !== undefined ? overridePetugasLain : petugasLain;
      setStats(getRegisterStats(formRef.current, isLain));
    },
    [petugasLain]
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        formRef.current = { ...createInitialForm(), ...parsed };
        const isLain = formRef.current.petugasPendaftaran === 'Yang lain';
        setJenisKelamin(formRef.current.jenisKelamin || '');
        setJurusan1(formRef.current.pilihanJurusan1 || '');
        setPetugasLain(isLain);
        setDraftSaved(true);
        setStats(getRegisterStats(formRef.current, isLain));
        setFormKey((k) => k + 1);
      }
    } catch {
      // Abaikan jika localStorage diblokir
    }
  }, []);

  useEffect(() => {
    if (!popup.open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || (e.key === 'Enter' && popup.type !== 'confirm')) {
        e.preventDefault();
        setPopup((p) => ({ ...p, open: false }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [popup.open, popup.type]);

  const showAlertPopup = useCallback(
    (title: string, message: string, type: 'warning' | 'error' = 'warning') => {
      setPopup({ open: true, type, title, message });
    },
    []
  );

  const persistDraft = useCallback(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(formRef.current));
      setDraftSaved(true);
    } catch {
      // Abaikan error quota
    }
  }, []);

  const validateStep = (targetStep: number): boolean => {
    const d = formRef.current;
    if (targetStep === 1) {
      if (!d.nama.trim()) {
        showAlertPopup('Data Belum Lengkap', 'Nama Lengkap wajib diisi.');
        return false;
      }
      if (!d.jenisKelamin) {
        showAlertPopup('Data Belum Lengkap', 'Jenis Kelamin wajib dipilih.');
        return false;
      }
      if (!d.agama) {
        showAlertPopup('Data Belum Lengkap', 'Agama wajib dipilih.');
        return false;
      }
      if (!d.tempatLahir.trim()) {
        showAlertPopup('Data Belum Lengkap', 'Tempat Lahir wajib diisi.');
        return false;
      }
      if (!d.tanggalLahir.trim()) {
        showAlertPopup('Data Belum Lengkap', 'Tanggal Lahir wajib diisi.');
        return false;
      }
    }

    if (targetStep === 2) {
      if (!d.alamat.trim()) {
        showAlertPopup('Data Belum Lengkap', 'Alamat wajib diisi.');
        return false;
      }
      if (!d.desa.trim()) {
        showAlertPopup('Data Belum Lengkap', 'Desa/Kelurahan wajib diisi.');
        return false;
      }
      if (!d.rT.trim() || !d.rW.trim()) {
        showAlertPopup('Data Belum Lengkap', 'RT dan RW wajib diisi.');
        return false;
      }
      if (!d.kecamatan.trim()) {
        showAlertPopup('Data Belum Lengkap', 'Kecamatan wajib diisi.');
        return false;
      }
      if (!d.kabupatenKota.trim()) {
        showAlertPopup('Data Belum Lengkap', 'Kabupaten/Kota wajib diisi.');
        return false;
      }
      if (!d.provinsi.trim()) {
        showAlertPopup('Data Belum Lengkap', 'Provinsi wajib diisi.');
        return false;
      }
      if (!d.teleponSiswa.trim()) {
        showAlertPopup('Data Belum Lengkap', 'No. HP/WA Siswa wajib diisi.');
        return false;
      }
      if (!d.asalSekolah.trim()) {
        showAlertPopup('Data Belum Lengkap', 'Asal Sekolah/SMP/MTs/Sederajat wajib diisi.');
        return false;
      }
      if (!String(d.tahunLulus).trim()) {
        showAlertPopup('Data Belum Lengkap', 'Tahun Lulus wajib diisi.');
        return false;
      }
    }

    if (targetStep === 3) {
      if (!d.pilihanJurusan1) {
        showAlertPopup('Data Belum Lengkap', 'Pilihan Jurusan ke 1 wajib dipilih.');
        return false;
      }
      if (!d.pilihanJurusan2) {
        showAlertPopup('Data Belum Lengkap', 'Pilihan Jurusan ke 2 wajib dipilih.');
        return false;
      }
      if (d.pilihanJurusan1 === d.pilihanJurusan2) {
        showAlertPopup('Pilihan Jurusan Sama', 'Pilihan Jurusan ke 1 dan ke 2 tidak boleh sama.');
        return false;
      }
      if (!d.sumberInformasi) {
        showAlertPopup('Data Belum Lengkap', 'Sumber Informasi SPMB wajib dipilih.');
        return false;
      }
      if (!d.namaOrtuWali.trim()) {
        showAlertPopup('Data Belum Lengkap', 'Nama Orangtua/Wali Murid wajib diisi.');
        return false;
      }
      if (!d.teleponOrtuWali.trim()) {
        showAlertPopup('Data Belum Lengkap', 'No. HP/WA Orangtua/Wali Murid wajib diisi.');
        return false;
      }
      if (petugasLain && !d.petugasLainnya.trim()) {
        showAlertPopup('Data Belum Lengkap', 'Nama Petugas Lainnya wajib diisi.');
        return false;
      }
    }

    return true;
  };

  const goToStep = (next: number) => {
    if (next > step && !validateStep(step)) return;
    persistDraft();
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleResetConfirm = () => {
    setPopup({
      open: true,
      type: 'confirm',
      title: 'Kosongkan Formulir?',
      message: 'Semua isian pada formulir pendaftaran akan dihapus dan kembali ke langkah awal.',
      onConfirm: () => {
        localStorage.removeItem(DRAFT_KEY);
        const fresh = createInitialForm();
        formRef.current = fresh;
        setJenisKelamin('');
        setJurusan1('');
        setPetugasLain(false);
        setDraftSaved(false);
        setStats(getRegisterStats(fresh, false));
        setStep(1);
        setFormKey((k) => k + 1);
        setPopup((p) => ({ ...p, open: false }));
      },
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;

    const d = formRef.current;
    setLoading(true);
    setLoadingStatus('Mengirim data pendaftaran...');
    const statusTimer = setTimeout(
      () => setLoadingStatus('Menyusun bukti pendaftaran...'),
      2000
    );

    try {
      const petugasFinal = petugasLain
        ? d.petugasLainnya.trim()
        : d.petugasPendaftaran === '-- Tidak Didampingi Petugas --'
        ? ''
        : d.petugasPendaftaran;

      const payload = {
        nama: d.nama.trim().replace(/\s+/g, ' ').toUpperCase(),
        jenisKelamin: d.jenisKelamin,
        agama: d.agama,
        tempatLahir: d.tempatLahir.trim(),
        tanggalLahir: d.tanggalLahir,
        alamat: d.alamat.trim(),
        desa: d.desa.trim(),
        rT: d.rT.trim(),
        rW: d.rW.trim(),
        kecamatan: d.kecamatan.trim(),
        kabupatenKota: d.kabupatenKota.trim(),
        provinsi: d.provinsi.trim(),
        teleponSiswa: d.teleponSiswa.trim(),
        email: d.email.trim(),
        asalSekolah: d.asalSekolah.trim(),
        tahunLulus: String(d.tahunLulus).trim(),
        pilihanJurusan1: d.pilihanJurusan1,
        pilihanJurusan2: d.pilihanJurusan2,
        sumberInformasi: d.sumberInformasi,
        namaOrtuWali: d.namaOrtuWali.trim(),
        teleponOrtuWali: d.teleponOrtuWali.trim(),
        petugasPendaftaran: petugasFinal,
      };

      const result = await api.submitRegistration(payload);
      clearTimeout(statusTimer);

      if (result.success) {
        localStorage.removeItem(DRAFT_KEY);
        navigate('/success', { state: { data: result } });
      } else {
        setLoading(false);
        showAlertPopup(
          'Gagal Mengirim Pendaftaran',
          result.error || 'Terjadi kesalahan saat menyimpan data.',
          'error'
        );
      }
    } catch (error) {
      clearTimeout(statusTimer);
      console.error('Submission error:', error);
      setLoading(false);
      showAlertPopup(
        'Koneksi Bermasalah',
        'Terjadi kesalahan koneksi ke server. Silakan coba beberapa saat lagi.',
        'error'
      );
    }
  };

  return (
    <div className="py-5 sm:py-8 md:py-12 bg-slate-50 min-h-screen relative">
      <NotificationModal
        popup={popup}
        onClose={() => setPopup((p) => ({ ...p, open: false }))}
      />

      {loading && (
        <div className="fixed inset-0 z-[100] bg-slate-900/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-8 sm:p-10 max-w-sm w-full text-center shadow-2xl">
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

      <div className="container mx-auto px-3 sm:px-4 max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4 sm:mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-blue-600 bg-white border border-slate-200 px-3.5 sm:px-4 py-2 rounded-xl shadow-xs"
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
              onClick={handleResetConfirm}
              className="text-xs font-semibold text-slate-500 hover:text-red-600 bg-white border border-slate-200 px-3 py-2 rounded-xl"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-blue-900 px-5 sm:px-10 py-6 sm:py-10 text-white border-b-4 border-blue-500">
            <div className="inline-block px-3 py-1 bg-blue-500/20 border border-blue-400/30 text-sky-200 rounded-lg text-xs font-extrabold uppercase tracking-widest mb-2.5">
              Pendaftaran Online
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight">
              FORMULIR SPMB {TAHUN_AJARAN}
            </h2>
            <p className="text-blue-100/90 mt-1.5 sm:mt-2 text-xs sm:text-sm">
              SMK Dwija Praja Kota Pekalongan — Tanda{' '}
              <span className="text-red-400 font-bold">*</span> menunjukkan pertanyaan yang wajib diisi.
            </p>
          </div>

          <div className="bg-slate-50 border-b border-slate-200/80 px-4 sm:px-10 py-4 sm:py-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
                Langkah {step} dari 3
              </span>
              <span className="text-xs font-bold text-slate-600">
                {stats.percent}% ({stats.filled}/{stats.total} isian wajib)
              </span>
            </div>
            <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden mb-3.5 sm:mb-4">
              <div
                className={`h-full transition-all duration-200 ${
                  stats.percent === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                }`}
                style={{ width: `${stats.percent}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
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
                    className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-1.5 sm:px-2 rounded-xl text-[11px] sm:text-xs font-bold border ${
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

          <form key={formKey} onSubmit={handleSubmit} className="p-5 sm:p-8 md:p-11">
            {step === 1 && (
              <div className="space-y-6">
                <SectionTitle number="01" title="Data Calon Peserta Didik" />

                <div>
                  <FastFormInput
                    label="Nama Lengkap"
                    name="nama"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    placeholder="CONTOH: AHMAD FAUZI"
                    uppercase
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
                      const selected = jenisKelamin === jk;
                      return (
                        <button
                          key={jk}
                          type="button"
                          onClick={() => {
                            formRef.current.jenisKelamin = jk;
                            setJenisKelamin(jk);
                            syncProgress();
                          }}
                          className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between ${
                            selected
                              ? 'border-blue-600 bg-blue-50 text-blue-950'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <span className="font-bold text-sm">{jk}</span>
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

                <FastFormSelect
                  label="Agama"
                  name="agama"
                  formRef={formRef}
                  onFieldPresenceChange={syncProgress}
                  options={AGAMA_OPTIONS}
                  required
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                  <FastFormInput
                    label="Tempat Lahir"
                    name="tempatLahir"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    placeholder="Contoh: Pekalongan"
                    required
                  />
                  <FastFormInput
                    label="Tanggal Lahir"
                    name="tanggalLahir"
                    type="date"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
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

                <FastFormInput
                  label="Alamat"
                  name="alamat"
                  formRef={formRef}
                  onFieldPresenceChange={syncProgress}
                  placeholder="Nama Jalan / Gang / Nomor Rumah"
                  required
                  type="textarea"
                  rows={2}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                  <FastFormInput
                    label="Desa/Kelurahan"
                    name="desa"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    placeholder="Contoh: Medono"
                    required
                  />
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <FastFormInput
                      label="RT"
                      name="rT"
                      type="tel"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      placeholder="001"
                      digitsOnly
                      maxLength={3}
                      required
                    />
                    <FastFormInput
                      label="RW"
                      name="rW"
                      type="tel"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      placeholder="002"
                      digitsOnly
                      maxLength={3}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                  <FastFormInput
                    label="Kecamatan"
                    name="kecamatan"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    placeholder="Contoh: Pekalongan Barat"
                    required
                  />
                  <div>
                    <FastFormInput
                      label="Kabupaten/Kota"
                      name="kabupatenKota"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      placeholder="Contoh: Kota Pekalongan"
                      required
                    />
                    <p className="text-xs text-slate-500 -mt-3">
                      Contoh: Kota Pekalongan atau Kabupaten Pekalongan, Kabupaten Batang dll.
                    </p>
                  </div>
                </div>

                <FastFormInput
                  label="Provinsi"
                  name="provinsi"
                  formRef={formRef}
                  onFieldPresenceChange={syncProgress}
                  placeholder="Contoh: Jawa Tengah"
                  required
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-100 items-start">
                  <div>
                    <FastFormInput
                      label="No. HP/WA Siswa"
                      name="teleponSiswa"
                      type="tel"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      placeholder="08xxxxxxxxxx"
                      digitsOnly
                      maxLength={15}
                      required
                    />
                    <p className="text-xs text-slate-500 -mt-3 leading-relaxed">
                      Usahakan belum pernah didaftarkan pada pendaftar lain, jika no HP sudah terdaftar maka hanya menerima formulir via email dan tidak dapat menerima formulir dari chat WA. Anda juga dapat mengunduh dan mencetak formulir di sekretariat PPDB SMK Dwija Praja secara langsung.
                    </p>
                  </div>
                  <FastFormInput
                    label="Alamat Email"
                    name="email"
                    type="email"
                    formRef={formRef}
                    placeholder="Opsional"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-100 items-end">
                  <FastFormInput
                    label="Asal Sekolah/SMP/MTs/Sederajat"
                    name="asalSekolah"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    placeholder="Contoh: SMP Negeri 1 Pekalongan"
                    required
                  />
                  <FastFormInput
                    label="Tahun Lulus"
                    name="tahunLulus"
                    type="number"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    placeholder={`Contoh: ${TAHUN_1}`}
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
                          const selected = jurusan1 === jur;
                          return (
                            <button
                              key={jur}
                              type="button"
                              onClick={() => {
                                if (jur === formRef.current.pilihanJurusan2) {
                                  showAlertPopup(
                                    'Pilihan Jurusan Sama',
                                    'Pilihan Jurusan ke 1 tidak boleh sama dengan Pilihan ke 2.'
                                  );
                                  return;
                                }
                                formRef.current.pilihanJurusan1 = jur;
                                setJurusan1(jur);
                                syncProgress();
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

                    <FastFormSelect
                      label="Pilihan Jurusan ke 2 (Alternatif)"
                      name="pilihanJurusan2"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={JURUSAN_OPTIONS}
                      required
                      onValueChange={(val) => {
                        if (val && val === formRef.current.pilihanJurusan1) {
                          showAlertPopup(
                            'Pilihan Jurusan Sama',
                            'Pilihan Jurusan ke 2 tidak boleh sama dengan Pilihan ke 1.'
                          );
                          return false;
                        }
                      }}
                    />
                  </div>
                </section>

                <section>
                  <SectionTitle number="04" title="Informasi Pendaftaran" />
                  <FastFormSelect
                    label="Dari mana Anda mendapatkan info SPMB SMK Dwija Praja"
                    name="sumberInformasi"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    options={INFO_SOURCES}
                    required
                  />
                </section>

                <section>
                  <SectionTitle number="05" title="Data Orang Tua / Wali Murid" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                    <FastFormInput
                      label="Nama Orangtua/Wali Murid"
                      name="namaOrtuWali"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      required
                    />
                    <FastFormInput
                      label="No. HP/WA Orangtua/Wali Murid"
                      name="teleponOrtuWali"
                      type="tel"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      placeholder="08xxxxxxxxxx"
                      digitsOnly
                      maxLength={15}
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
                    <FastFormSelect
                      label="Petugas Pendaftaran"
                      name="petugasPendaftaran"
                      formRef={formRef}
                      options={PETUGAS_REGISTER_LIST}
                      onValueChange={(val) => {
                        const isLain = val === 'Yang lain';
                        setPetugasLain(isLain);
                        syncProgress(isLain);
                      }}
                    />

                    {petugasLain && (
                      <FastFormInput
                        label="Nama Petugas Lainnya"
                        name="petugasLainnya"
                        formRef={formRef}
                        onFieldPresenceChange={syncProgress}
                        uppercase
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

const NotificationModal: React.FC<{
  popup: PopupState;
  onClose: () => void;
}> = React.memo(({ popup, onClose }) => {
  if (!popup.open) return null;

  const isError = popup.type === 'error';
  const isConfirm = popup.type === 'confirm';

  return (
    <div
      className="fixed inset-0 z-[110] bg-slate-900/65 flex items-center justify-center p-4"
      onClick={() => {
        if (!isConfirm) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-100 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center ${
            isError
              ? 'bg-red-100 text-red-600'
              : isConfirm
              ? 'bg-slate-100 text-slate-700'
              : 'bg-amber-100 text-amber-600'
          }`}
        >
          {isError ? (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
              />
            </svg>
          )}
        </div>

        <h3 className="text-lg sm:text-xl font-black text-slate-900">{popup.title}</h3>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{popup.message}</p>

        <div className="mt-6 flex items-center justify-center gap-3">
          {isConfirm && (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm"
            >
              Batal
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (popup.onConfirm) popup.onConfirm();
              else onClose();
            }}
            className={`flex-1 py-3 px-5 rounded-xl font-bold text-sm text-white shadow-md ${
              isError || isConfirm
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isConfirm ? 'Ya, Kosongkan' : 'Mengerti'}
          </button>
        </div>
      </div>
    </div>
  );
});

const SectionTitle: React.FC<{ number: string; title: string }> = React.memo(({ number, title }) => (
  <h3 className="text-base sm:text-lg font-bold text-slate-800 mb-5 flex items-center border-b border-slate-100 pb-3">
    <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mr-3 text-sm font-bold shrink-0">
      {number}
    </span>
    {title}
  </h3>
));

export default Register;
