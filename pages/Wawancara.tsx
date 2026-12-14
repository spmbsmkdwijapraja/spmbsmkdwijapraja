import React, { useCallback, useEffect, useRef, useState } from 'react';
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

const BANTUAN_OPTIONS = ['Ya', 'Tidak'];
const PETUGAS_WAW_LIST = [...PETUGAS_WAWANCARA_OPTIONS, 'Yang lain'];

interface WawancaraFormValues {
  nomorPendaftaran: string;
  nik: string;
  nisn: string;
  kewarganegaraan: string;
  berkebutuhanKhusus: string;
  tempatTinggal: string;
  modaTransportasi: string;
  anakKe: string;
  jumlahSaudara: string;
  keberadaanAyah: string;
  namaAyah: string;
  pendidikanAyah: string;
  pekerjaanAyah: string;
  penghasilanAyah: string;
  keberadaanIbu: string;
  namaIbu: string;
  pendidikanIbu: string;
  pekerjaanIbu: string;
  penghasilanIbu: string;
  sumberPembiayaan: string;
  namaWali: string;
  pendidikanWali: string;
  pekerjaanWali: string;
  penghasilanWali: string;
  teleponOrtuWali: string;
  penerimaKKS: string;
  penerimaKPS: string;
  penerimaKIP: string;
  namaKIP: string;
  tinggiBadan: string;
  beratBadan: string;
  jarakSekolah: string;
  waktuTempuh: string;
  motivasiSekolah: string;
  butaWarna: string;
  petugasWawancara: string;
  petugasLainnya: string;
}

// 30 kolom utama + ekstrakurikuler (1) = 31 isian inti (ditambah kolom kondisional jika relevan)
const CORE_WAWANCARA_FIELDS: (keyof WawancaraFormValues)[] = [
  'nomorPendaftaran',
  'nik',
  'kewarganegaraan',
  'berkebutuhanKhusus',
  'tempatTinggal',
  'modaTransportasi',
  'anakKe',
  'jumlahSaudara',
  'keberadaanAyah',
  'namaAyah',
  'pendidikanAyah',
  'pekerjaanAyah',
  'penghasilanAyah',
  'keberadaanIbu',
  'namaIbu',
  'pendidikanIbu',
  'pekerjaanIbu',
  'penghasilanIbu',
  'sumberPembiayaan',
  'teleponOrtuWali',
  'penerimaKKS',
  'penerimaKPS',
  'penerimaKIP',
  'tinggiBadan',
  'beratBadan',
  'jarakSekolah',
  'waktuTempuh',
  'motivasiSekolah',
  'butaWarna',
  'petugasWawancara',
];

const getWawancaraStats = (
  values: WawancaraFormValues,
  ekskulCount: number,
  isPetugasLain: boolean
) => {
  const fields: (keyof WawancaraFormValues)[] = [...CORE_WAWANCARA_FIELDS];

  if (values.sumberPembiayaan && values.sumberPembiayaan !== 'Orangtua Kandung') {
    fields.push('namaWali', 'pendidikanWali', 'pekerjaanWali', 'penghasilanWali');
  }
  if (values.penerimaKIP === 'Ya') {
    fields.push('namaKIP');
  }
  if (isPetugasLain) {
    fields.push('petugasLainnya');
  }

  let filled = ekskulCount > 0 ? 1 : 0;
  for (const key of fields) {
    if (String(values[key] || '').trim().length > 0) {
      filled++;
    }
  }

  const total = fields.length + 1; // +1 untuk Ekstrakurikuler
  return {
    filled,
    total,
    percent: Math.round((filled / total) * 100),
  };
};

const createInitialWawancara = (): WawancaraFormValues => ({
  nomorPendaftaran: '',
  nik: '',
  nisn: '',
  kewarganegaraan: '',
  berkebutuhanKhusus: '',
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
  sumberPembiayaan: '',
  namaWali: '',
  pendidikanWali: '',
  pekerjaanWali: '',
  penghasilanWali: '',
  teleponOrtuWali: '',
  penerimaKKS: '',
  penerimaKPS: '',
  penerimaKIP: '',
  namaKIP: '',
  tinggiBadan: '',
  beratBadan: '',
  jarakSekolah: '',
  waktuTempuh: '',
  motivasiSekolah: '',
  butaWarna: '',
  petugasWawancara: '',
  petugasLainnya: '',
});

interface PopupState {
  open: boolean;
  type: 'warning' | 'error' | 'success';
  title: string;
  message: string;
  subInfo?: string;
}

const FastInput: React.FC<{
  label: string;
  name: keyof WawancaraFormValues;
  formRef: React.MutableRefObject<WawancaraFormValues>;
  onFieldPresenceChange?: () => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  uppercase?: boolean;
  digitsOnly?: boolean;
  maxLength?: number;
  helperText?: (val: string) => React.ReactNode;
}> = React.memo(
  ({
    label,
    name,
    formRef,
    onFieldPresenceChange,
    type,
    placeholder,
    required,
    uppercase,
    digitsOnly,
    maxLength,
    helperText,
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
      <div>
        <FormInput
          label={label}
          name={name}
          type={type}
          value={val}
          onChange={handleChange}
          placeholder={placeholder}
          maxLength={maxLength}
          required={required}
        />
        {helperText && helperText(val)}
      </div>
    );
  }
);

const FastSelect: React.FC<{
  label: string;
  name: keyof WawancaraFormValues;
  formRef: React.MutableRefObject<WawancaraFormValues>;
  onFieldPresenceChange?: () => void;
  options: string[];
  required?: boolean;
  onValueChange?: (value: string) => void;
}> = React.memo(
  ({ label, name, formRef, onFieldPresenceChange, options, required, onValueChange }) => {
    const [val, setVal] = useState<string>(() => formRef.current[name] || '');
    const hadValueRef = useRef<boolean>(Boolean((formRef.current[name] || '').trim()));

    const handleChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
      const next = e.target.value;
      formRef.current[name] = next;
      setVal(next);
      if (onValueChange) onValueChange(next);

      const hasValueNow = next.trim().length > 0;
      if (hadValueRef.current !== hasValueNow || onValueChange) {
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

const PeriodicBodyFields: React.FC<{
  formRef: React.MutableRefObject<WawancaraFormValues>;
  onFieldPresenceChange?: () => void;
}> = React.memo(({ formRef, onFieldPresenceChange }) => {
  const [tb, setTb] = useState<string>(() => formRef.current.tinggiBadan || '');
  const [bb, setBb] = useState<string>(() => formRef.current.beratBadan || '');
  const hadTbRef = useRef<boolean>(Boolean((formRef.current.tinggiBadan || '').trim()));
  const hadBbRef = useRef<boolean>(Boolean((formRef.current.beratBadan || '').trim()));

  const numTb = parseFloat(tb);
  const numBb = parseFloat(bb);
  let imtLabel = 'Isi TB & BB';
  if (numTb > 50 && numBb > 15) {
    const imt = numBb / Math.pow(numTb / 100, 2);
    let kategori = 'Normal';
    if (imt < 18.5) kategori = 'Kurus';
    else if (imt >= 25 && imt < 30) kategori = 'Berlebih';
    else if (imt >= 30) kategori = 'Obesitas';
    imtLabel = `${imt.toFixed(1)} (${kategori})`;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end mb-5">
      <FormInput
        label="Tinggi Badan (dalam cm)"
        name="tinggiBadan"
        type="number"
        value={tb}
        onChange={(e) => {
          const next = e.target.value;
          formRef.current.tinggiBadan = next;
          setTb(next);
          const hasNow = next.trim().length > 0;
          if (hadTbRef.current !== hasNow) {
            hadTbRef.current = hasNow;
            onFieldPresenceChange?.();
          }
        }}
        placeholder="Contoh: 165"
      />
      <FormInput
        label="Berat Badan (dalam kg)"
        name="beratBadan"
        type="number"
        value={bb}
        onChange={(e) => {
          const next = e.target.value;
          formRef.current.beratBadan = next;
          setBb(next);
          const hasNow = next.trim().length > 0;
          if (hadBbRef.current !== hasNow) {
            hadBbRef.current = hasNow;
            onFieldPresenceChange?.();
          }
        }}
        placeholder="Contoh: 52"
      />
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center mb-1">
        <span className="text-[11px] font-semibold text-slate-400 block">
          Indeks Massa Tubuh (IMT)
        </span>
        <span className="text-sm font-black text-blue-700">{imtLabel}</span>
      </div>
    </div>
  );
});

const Wawancara: React.FC = () => {
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [checkingSiswa, setCheckingSiswa] = useState(false);
  const [petugasLain, setPetugasLain] = useState(false);
  const [ekskulList, setEkskulList] = useState<string[]>([]);
  const [stats, setStats] = useState(() =>
    getWawancaraStats(createInitialWawancara(), 0, false)
  );

  const [popup, setPopup] = useState<PopupState>({
    open: false,
    type: 'warning',
    title: '',
    message: '',
  });

  const [siswaPreview, setSiswaPreview] = useState<{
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

  const formRef = useRef<WawancaraFormValues>(createInitialWawancara());
  const lookupInputRef = useRef<HTMLInputElement | null>(null);
  const hadLookupRef = useRef<boolean>(false);

  const syncProgress = useCallback(
    (overrideEkskulCount?: number, overridePetugasLain?: boolean) => {
      const count = overrideEkskulCount !== undefined ? overrideEkskulCount : ekskulList.length;
      const isLain = overridePetugasLain !== undefined ? overridePetugasLain : petugasLain;
      setStats(getWawancaraStats(formRef.current, count, isLain));
    },
    [ekskulList.length, petugasLain]
  );

  useEffect(() => {
    if (!popup.open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();
        setPopup((p) => ({ ...p, open: false }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [popup.open]);

  const showPopup = useCallback(
    (
      title: string,
      message: string,
      type: 'warning' | 'error' | 'success' = 'warning',
      subInfo?: string
    ) => {
      setPopup({ open: true, type, title, message, subInfo });
    },
    []
  );

  const handleCekSiswa = async () => {
    const q = (lookupInputRef.current?.value || formRef.current.nomorPendaftaran || '').trim();
    formRef.current.nomorPendaftaran = q;

    if (!q) {
      showPopup('Nomor Pendaftaran Kosong', 'Masukkan Nomor Pendaftaran terlebih dahulu (contoh: 250).');
      return;
    }

    setCheckingSiswa(true);
    try {
      const res = await api.lookupSiswa(q);
      if (res.success && res.found && res.student) {
        const foundData = {
          nomorPendaftaran: res.student.nomorPendaftaran,
          nama: res.student.nama,
          asalSekolah: res.student.asalSekolah,
          pilihanJurusan1: res.student.pilihanJurusan1,
          pilihanJurusan2: res.student.pilihanJurusan2,
          sudahWawancara: res.sudahWawancara,
        };
        setSiswaPreview(foundData);
        showPopup(
          'Data Siswa Ditemukan',
          `${res.student.nama} (${res.student.nomorPendaftaran})`,
          'success',
          `${res.student.asalSekolah || '-'} • Pilihan 1: ${res.student.pilihanJurusan1 || '-'}${
            res.sudahWawancara ? ' (Catatan: Sudah Pernah Wawancara)' : ''
          }`
        );
      } else {
        setSiswaPreview(null);
        showPopup(
          'Siswa Tidak Ditemukan',
          `Nomor pendaftaran "${q}" belum ditemukan di data pendaftaran online. Periksa kembali angkanya.`,
          'error'
        );
      }
    } catch {
      showPopup(
        'Gagal Memeriksa Data',
        'Terjadi kesalahan koneksi saat mencari data siswa. Periksa internet Anda.',
        'error'
      );
    } finally {
      setCheckingSiswa(false);
    }
  };

  const toggleEkskul = (item: string) => {
    setEkskulList((prev) => {
      const next = prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item];
      if ((prev.length > 0) !== (next.length > 0)) {
        syncProgress(next.length);
      }
      return next;
    });
  };

  const validateStep = (targetStep: number): boolean => {
    const d = formRef.current;
    if (targetStep === 1) {
      const noPend = (lookupInputRef.current?.value || d.nomorPendaftaran || '').trim();
      d.nomorPendaftaran = noPend;

      if (!noPend) {
        showPopup(
          'Nomor Pendaftaran Kosong',
          'NOMOR PENDAFTARAN wajib diisi (tulis angkanya saja, contoh: 250).'
        );
        return false;
      }
      if (d.nik.trim().length !== 16) {
        showPopup(
          'NIK Belum Valid',
          `Nomor Induk Kependudukan (NIK) wajib berjumlah tepat 16 digit angka (saat ini terisi ${d.nik.trim().length} digit).`
        );
        return false;
      }
      if (d.nisn.trim() && d.nisn.trim().length !== 10) {
        showPopup(
          'NISN Belum Valid',
          `NISN wajib berjumlah tepat 10 digit angka (saat ini terisi ${d.nisn.trim().length} digit), atau kosongkan jika belum tahu.`
        );
        return false;
      }
    }
    return true;
  };

  const goToStep = (next: number) => {
    if (next > step && !validateStep(step)) return;
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(1)) {
      setStep(1);
      return;
    }

    const d = formRef.current;
    setLoading(true);
    try {
      const petugasFinal = petugasLain
        ? d.petugasLainnya.trim()
        : d.petugasWawancara;

      const payload = {
        nomorPendaftaran: d.nomorPendaftaran.trim(),
        nik: d.nik.trim(),
        nisn: d.nisn.trim(),
        kewarganegaraan: d.kewarganegaraan,
        berkebutuhanKhusus: d.berkebutuhanKhusus,
        tempatTinggal: d.tempatTinggal,
        modaTransportasi: d.modaTransportasi,
        anakKe: d.anakKe,
        jumlahSaudara: d.jumlahSaudara,
        keberadaanAyah: d.keberadaanAyah,
        namaAyah: d.namaAyah.trim(),
        pendidikanAyah: d.pendidikanAyah,
        pekerjaanAyah: d.pekerjaanAyah,
        penghasilanAyah: d.penghasilanAyah,
        keberadaanIbu: d.keberadaanIbu,
        namaIbu: d.namaIbu.trim(),
        pendidikanIbu: d.pendidikanIbu,
        pekerjaanIbu: d.pekerjaanIbu,
        penghasilanIbu: d.penghasilanIbu,
        sumberPembiayaan: d.sumberPembiayaan,
        namaWali: d.namaWali.trim(),
        pendidikanWali: d.pendidikanWali,
        pekerjaanWali: d.pekerjaanWali,
        penghasilanWali: d.penghasilanWali,
        teleponOrtuWali: d.teleponOrtuWali.trim(),
        penerimaKKS: d.penerimaKKS,
        penerimaKPS: d.penerimaKPS,
        penerimaKIP: d.penerimaKIP,
        namaKIP: d.namaKIP.trim(),
        ekstrakurikuler: ekskulList,
        tinggiBadan: d.tinggiBadan.trim(),
        beratBadan: d.beratBadan.trim(),
        jarakSekolah: d.jarakSekolah,
        waktuTempuh: d.waktuTempuh.trim(),
        motivasiSekolah: d.motivasiSekolah,
        butaWarna: d.butaWarna,
        petugasWawancara: petugasFinal,
      };

      const res = await api.submitWawancara(payload);
      if (res.success) {
        setSuccessResult({
          nomorPendaftaran: res.nomorPendaftaran || d.nomorPendaftaran,
          namaSiswa: res.namaSiswa,
          studentData: res.studentData || null,
          tanggalWawancara: res.tanggalWawancara,
          batasRegistrasi: res.batasRegistrasi,
        });
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      } else {
        showPopup(
          'Gagal Menyimpan Wawancara',
          res.error || 'Terjadi kesalahan saat menyimpan data.',
          'error'
        );
      }
    } catch (err) {
      console.error(err);
      showPopup(
        'Koneksi Bermasalah',
        'Terjadi kesalahan koneksi ke server. Silakan coba lagi.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCetakBukti = () => {
    if (!successResult) return;
    const d = formRef.current;
    const petugasFinal = petugasLain
      ? d.petugasLainnya.trim()
      : d.petugasWawancara;

    cetakBuktiWawancara(
      {
        ...d,
        nomorPendaftaran: successResult.nomorPendaftaran,
        namaSiswa: successResult.namaSiswa,
        ekstrakurikuler: ekskulList.join(', '),
        petugasWawancara: petugasFinal,
      },
      successResult.studentData,
      successResult.tanggalWawancara,
      successResult.batasRegistrasi
    );
  };

  if (successResult) {
    return (
      <div className="py-10 sm:py-16 bg-slate-50 min-h-screen flex items-center">
        <div className="container mx-auto px-4 max-w-xl">
          <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100">
            <div className="bg-amber-500 p-8 sm:p-10 text-center text-slate-950">
              <div className="w-20 h-20 bg-white/40 rounded-full flex items-center justify-center mx-auto mb-5">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black mb-1">Tes Wawancara Selesai!</h2>
              <p className="font-semibold text-slate-900/80 text-sm sm:text-base">
                Data wawancara SPMB {TAHUN_AJARAN} telah tersimpan.
              </p>
            </div>

            <div className="p-6 sm:p-10 text-center space-y-6">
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
                  className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-600/30 flex items-center justify-center gap-3"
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
                  className="w-full py-3.5 text-slate-400 font-bold text-sm text-center hover:text-slate-600"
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

  return (
    <div className="py-5 sm:py-8 md:py-12 bg-slate-50 min-h-screen relative">
      <WawancaraPopupModal
        popup={popup}
        onClose={() => setPopup((p) => ({ ...p, open: false }))}
      />

      {loading && (
        <div className="fixed inset-0 z-[100] bg-slate-900/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-8 sm:p-10 max-w-sm w-full text-center shadow-2xl">
            <div className="w-20 h-20 border-4 border-amber-100 border-t-amber-500 rounded-full animate-spin mx-auto mb-6" />
            <h3 className="text-xl font-black text-slate-800 mb-2">Menyimpan Data</h3>
            <p className="text-slate-500 text-sm font-medium">
              Mengirim hasil tes wawancara ke database...
            </p>
          </div>
        </div>
      )}

      <div className="container mx-auto px-3 sm:px-4 max-w-3xl">
        <div className="flex items-center justify-between gap-3 mb-4 sm:mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-blue-600 bg-white border border-slate-200 px-3.5 sm:px-4 py-2 rounded-xl shadow-xs"
          >
            <span>←</span> Beranda
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 px-5 sm:px-10 py-6 sm:py-10 text-white border-b-4 border-amber-500">
            <div className="inline-block px-3 py-1 bg-amber-500 text-slate-950 rounded-lg text-xs font-black uppercase tracking-widest mb-2.5">
              Tahap Seleksi
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black">
              TES WAWANCARA SPMB {TAHUN_AJARAN}
            </h2>
            <p className="text-slate-300 mt-1.5 sm:mt-2 text-xs sm:text-sm">
              SMK Dwija Praja Kota Pekalongan — Tanda{' '}
              <span className="text-red-400 font-bold">*</span> menunjukkan pertanyaan yang wajib diisi.
            </p>

            <div className="mt-5 sm:mt-6 p-4 sm:p-5 rounded-2xl bg-slate-800/90 border border-slate-700">
              <label
                htmlFor="nomorPendaftaran"
                className="block text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-2"
              >
                NOMOR PENDAFTARAN <span className="text-red-400">*</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  ref={lookupInputRef}
                  id="nomorPendaftaran"
                  name="nomorPendaftaran"
                  type="text"
                  inputMode="numeric"
                  defaultValue=""
                  onChange={(e) => {
                    const val = e.target.value;
                    formRef.current.nomorPendaftaran = val;
                    if (siswaPreview) setSiswaPreview(null);

                    const hasNow = val.trim().length > 0;
                    if (hadLookupRef.current !== hasNow) {
                      hadLookupRef.current = hasNow;
                      syncProgress();
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCekSiswa();
                    }
                  }}
                  placeholder="Tulis angkanya saja, contoh: 250"
                  required
                  className="flex-1 px-4 py-3 rounded-xl bg-white text-slate-900 text-base sm:text-sm font-bold placeholder:font-normal placeholder:text-slate-400 focus:ring-4 focus:ring-amber-400/30 outline-none"
                />
                <button
                  type="button"
                  onClick={handleCekSiswa}
                  disabled={checkingSiswa}
                  className="w-full sm:w-auto px-6 py-3 bg-amber-500 text-slate-950 rounded-xl font-black hover:bg-amber-400 shadow-md disabled:opacity-60 flex items-center justify-center gap-2 shrink-0"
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
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Tulis angkanya saja (cth No.Pend 250/XX ditulis: <strong>250</strong>), lalu klik{' '}
                <strong>Cek Siswa</strong> untuk memastikan nama cocok.
              </p>

              {siswaPreview && (
                <div className="mt-4 p-4 rounded-2xl bg-emerald-950/90 border border-emerald-500/50 text-white space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
                      ✓ Data Terverifikasi ({siswaPreview.nomorPendaftaran})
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
            </div>
          </div>

          <div className="bg-slate-50 border-b border-slate-200/80 px-4 sm:px-10 py-4 sm:py-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
                Tahap {step} dari 4
              </span>
              <span className="text-xs font-bold text-slate-600">
                {stats.percent}% ({stats.filled}/{stats.total} isian)
              </span>
            </div>
            <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden mb-3.5 sm:mb-4">
              <div
                className={`h-full transition-all duration-200 ${
                  stats.percent === 100 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${stats.percent}%` }}
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border text-center leading-tight ${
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

          <form onSubmit={handleSubmit} className="p-5 sm:p-8 md:p-11">
            {step === 1 && (
              <div className="space-y-6">
                <SectionTitle number="01" title="DATA CALON SISWA BARU" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                  <FastInput
                    label="Nomor Induk Kependudukan (NIK)"
                    name="nik"
                    type="tel"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    placeholder="16 digit angka NIK"
                    digitsOnly
                    maxLength={16}
                    required
                    helperText={(v) => (
                      <p className="text-xs text-slate-600 -mt-3 font-medium">
                        Terisi: <strong>{v.length}/16</strong> digit angka
                      </p>
                    )}
                  />

                  <FastInput
                    label="NISN (Nomor Induk Siswa Nasional)"
                    name="nisn"
                    type="tel"
                    formRef={formRef}
                    placeholder="10 digit angka NISN"
                    digitsOnly
                    maxLength={10}
                    helperText={(v) => (
                      <p className="text-xs text-slate-500 -mt-3 leading-relaxed">
                        Terisi: <strong>{v.length}/10</strong> digit. Bila tidak tahu NISN bisa
                        dicari disini{' '}
                        <a
                          href="https://nisn.data.kemdikbud.go.id/index.php/Cindex/formcaribynama"
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 font-bold underline hover:text-blue-800"
                        >
                          KLIK DISINI UNTUK CARI NISN
                        </a>
                      </p>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                  <FastSelect
                    label="Kewarga Negaraan"
                    name="kewarganegaraan"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    options={KEWARGANEGARAAN_OPTIONS}
                  />
                  <FastSelect
                    label="Berkebutuhan Khusus"
                    name="berkebutuhanKhusus"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    options={YA_TIDAK_OPTIONS}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                  <FastSelect
                    label="Tempat Tinggal"
                    name="tempatTinggal"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    options={TEMPAT_TINGGAL_OPTIONS}
                  />
                  <FastSelect
                    label="Moda Transportasi"
                    name="modaTransportasi"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    options={MODA_TRANSPORTASI_OPTIONS}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                  <FastSelect
                    label="Anak keberapa"
                    name="anakKe"
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                    options={ANAK_KE_OPTIONS}
                  />
                  <div>
                    <FastSelect
                      label="Jumlah Saudara Kandung"
                      name="jumlahSaudara"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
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
                    className="w-full sm:w-auto px-8 py-3.5 bg-amber-500 text-slate-950 rounded-xl font-black hover:bg-amber-400 shadow-md flex items-center justify-center gap-2"
                  >
                    <span>Lanjut: Data Orang Tua &amp; Wali</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8">
                <section className="p-4 sm:p-6 rounded-2xl border border-sky-200 bg-sky-50/50">
                  <SectionTitle number="02" title="Data Ayah Kandung" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                    <FastSelect
                      label="Keberadaan Ayah"
                      name="keberadaanAyah"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={KEBERADAAN_ORTU_OPTIONS}
                    />
                    <FastInput
                      label="Nama Ayah Kandung"
                      name="namaAyah"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      uppercase
                    />
                    <FastSelect
                      label="Pendidikan Ayah"
                      name="pendidikanAyah"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={PENDIDIKAN_OPTIONS}
                    />
                    <FastSelect
                      label="Pekerjaan Ayah"
                      name="pekerjaanAyah"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={PEKERJAAN_OPTIONS}
                    />
                    <div className="md:col-span-2">
                      <FastSelect
                        label="Penghasilan bulanan Ayah"
                        name="penghasilanAyah"
                        formRef={formRef}
                        onFieldPresenceChange={syncProgress}
                        options={PENGHASILAN_OPTIONS}
                      />
                    </div>
                  </div>
                </section>

                <section className="p-4 sm:p-6 rounded-2xl border border-pink-200 bg-pink-50/50">
                  <SectionTitle number="03" title="Data Ibu Kandung" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                    <FastSelect
                      label="Keberadaan Ibu"
                      name="keberadaanIbu"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={KEBERADAAN_ORTU_OPTIONS}
                    />
                    <FastInput
                      label="Nama Ibu Kandung"
                      name="namaIbu"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      uppercase
                    />
                    <FastSelect
                      label="Pendidikan Ibu"
                      name="pendidikanIbu"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={PENDIDIKAN_OPTIONS}
                    />
                    <FastSelect
                      label="Pekerjaan Ibu"
                      name="pekerjaanIbu"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={PEKERJAAN_OPTIONS}
                    />
                    <div className="md:col-span-2">
                      <FastSelect
                        label="Penghasilan bulanan Ibu"
                        name="penghasilanIbu"
                        formRef={formRef}
                        onFieldPresenceChange={syncProgress}
                        options={PENGHASILAN_OPTIONS}
                      />
                    </div>
                  </div>
                </section>

                <section className="p-4 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50">
                  <SectionTitle number="04" title="Sumber Pembiayaan & Data Wali" />
                  <div className="mb-4">
                    <FastSelect
                      label="Sumber Pembiayaan"
                      name="sumberPembiayaan"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={SUMBER_PEMBIAYAAN_OPTIONS}
                    />
                    <p className="text-xs text-slate-500 -mt-3">
                      Lengkapi data Wali Murid jika sumber pembiayaan dari Wali Murid (Selain
                      orangtua kandung).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4 items-end">
                    <FastInput
                      label="Nama Wali"
                      name="namaWali"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      uppercase
                    />
                    <FastSelect
                      label="Pendidikan Wali"
                      name="pendidikanWali"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={PENDIDIKAN_OPTIONS}
                    />
                    <FastSelect
                      label="Pekerjaan Wali"
                      name="pekerjaanWali"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={PEKERJAAN_OPTIONS}
                    />
                    <FastSelect
                      label="Penghasilan bulanan Wali"
                      name="penghasilanWali"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={PENGHASILAN_OPTIONS}
                    />
                    <div className="md:col-span-2">
                      <FastInput
                        label="No. HP/WA Orangtua/Wali"
                        name="teleponOrtuWali"
                        type="tel"
                        formRef={formRef}
                        onFieldPresenceChange={syncProgress}
                        placeholder="08xxxxxxxxxx"
                        digitsOnly
                        maxLength={15}
                      />
                    </div>
                  </div>
                </section>

                <div className="pt-4 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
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
                    className="w-full sm:w-auto px-8 py-3.5 bg-amber-500 text-slate-950 rounded-xl font-black hover:bg-amber-400 shadow-md flex items-center justify-center gap-2"
                  >
                    <span>Lanjut: Bantuan &amp; Ekstrakurikuler</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8">
                <section>
                  <SectionTitle number="05" title="Program Bantuan Pemerintah" />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
                    <FastSelect
                      label="Penerima KKS (Kartu Keluarga Sejahtera)"
                      name="penerimaKKS"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={BANTUAN_OPTIONS}
                    />
                    <FastSelect
                      label="Penerima KPS/PKH (Kartu Perlindungan Sosial/Program Keluarga Harapan)"
                      name="penerimaKPS"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={BANTUAN_OPTIONS}
                    />
                    <FastSelect
                      label="Penerima KIP (Kartu Indonesia Pintar)"
                      name="penerimaKIP"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={BANTUAN_OPTIONS}
                    />
                  </div>
                  <div className="mt-4">
                    <FastInput
                      label="Nama tertera di KIP (Bagi yang memiliki)"
                      name="namaKIP"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      uppercase
                      placeholder="Isi sesuai nama di kartu KIP (jika ada)"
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
                      const checked = ekskulList.includes(item);
                      return (
                        <label
                          key={item}
                          className={`flex items-center gap-3 p-3.5 rounded-2xl border-2 cursor-pointer ${
                            checked
                              ? 'bg-blue-50 border-blue-600 text-blue-950 font-bold'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleEkskul(item)}
                            className="w-4 h-4 text-blue-600 rounded border-slate-300 shrink-0"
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
                    className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200"
                  >
                    ← Kembali
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(4)}
                    className="w-full sm:w-auto px-8 py-3.5 bg-amber-500 text-slate-950 rounded-xl font-black hover:bg-amber-400 shadow-md flex items-center justify-center gap-2"
                  >
                    <span>Lanjut: Data Fisik &amp; Petugas</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-8">
                <section>
                  <SectionTitle number="07" title="Data Periodik, Motivasi & Pemeriksaan" />

                  <PeriodicBodyFields
                    formRef={formRef}
                    onFieldPresenceChange={syncProgress}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                    <FastSelect
                      label="Jarak tempat tinggal ke sekolah"
                      name="jarakSekolah"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={JARAK_SEKOLAH_OPTIONS}
                    />
                    <FastInput
                      label="Perkiraan Waktu Tempuh ke sekolah (dalam menit)"
                      name="waktuTempuh"
                      type="number"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      placeholder="Contoh: 15"
                    />
                    <FastSelect
                      label="Motivasi Sekolah di SMK Dwija Praja"
                      name="motivasiSekolah"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={MOTIVASI_OPTIONS}
                    />
                    <FastSelect
                      label="Buta Warna"
                      name="butaWarna"
                      formRef={formRef}
                      onFieldPresenceChange={syncProgress}
                      options={BUTA_WARNA_OPTIONS}
                    />
                  </div>
                </section>

                <section>
                  <SectionTitle number="08" title="Petugas Wawancara" />
                  <div className="space-y-4">
                    <FastSelect
                      label="Petugas Wawancara"
                      name="petugasWawancara"
                      formRef={formRef}
                      options={PETUGAS_WAW_LIST}
                      onValueChange={(val) => {
                        const isLain = val === 'Yang lain';
                        setPetugasLain(isLain);
                        syncProgress(undefined, isLain);
                      }}
                    />

                    {petugasLain && (
                      <FastInput
                        label="Nama Petugas Wawancara (Yang lain)"
                        name="petugasLainnya"
                        formRef={formRef}
                        onFieldPresenceChange={syncProgress}
                        uppercase
                        placeholder="Masukkan nama petugas wawancara"
                      />
                    )}
                  </div>
                </section>

                <div className="pt-6 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="w-full sm:w-auto px-6 py-4 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200"
                  >
                    ← Kembali
                  </button>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-10 py-4 bg-amber-500 text-slate-950 rounded-xl font-black hover:bg-amber-400 shadow-lg shadow-amber-500/25 flex items-center justify-center gap-3"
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

const WawancaraPopupModal: React.FC<{
  popup: PopupState;
  onClose: () => void;
}> = React.memo(({ popup, onClose }) => {
  if (!popup.open) return null;

  const isError = popup.type === 'error';
  const isSuccess = popup.type === 'success';

  return (
    <div
      className="fixed inset-0 z-[110] bg-slate-900/65 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-100 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center ${
            isSuccess
              ? 'bg-emerald-100 text-emerald-600'
              : isError
              ? 'bg-red-100 text-red-600'
              : 'bg-amber-100 text-amber-600'
          }`}
        >
          {isSuccess ? (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
            </svg>
          ) : isError ? (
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
        <p className="text-sm font-bold text-slate-700 mt-2 leading-relaxed">{popup.message}</p>
        {popup.subInfo && (
          <p className="text-xs text-slate-500 mt-1.5 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            {popup.subInfo}
          </p>
        )}

        <div className="mt-6">
          <button
            type="button"
            onClick={onClose}
            className={`w-full py-3 px-5 rounded-xl font-bold text-sm text-white shadow-md ${
              isSuccess
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : isError
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-amber-500 hover:bg-amber-600 text-slate-950'
            }`}
          >
            {isSuccess ? 'Lanjut Isi Form' : 'Mengerti'}
          </button>
        </div>
      </div>
    </div>
  );
});

const SectionTitle: React.FC<{ number: string; title: string }> = React.memo(({ number, title }) => (
  <h3 className="text-base sm:text-lg font-bold text-slate-800 mb-5 flex items-center border-b border-slate-100 pb-3">
    <span className="w-8 h-8 bg-amber-100 text-amber-800 rounded-lg flex items-center justify-center mr-3 text-sm font-bold shrink-0">
      {number}
    </span>
    {title}
  </h3>
));

export default Wawancara;
