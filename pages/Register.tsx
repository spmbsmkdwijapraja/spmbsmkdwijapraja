import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormInput, FormSelect } from '../components/FormComponents';
import {
  AGAMA_OPTIONS,
  INFO_SOURCES,
  JURUSAN_OPTIONS,
  PETUGAS_OPTIONS,
} from '../constants';
import { api } from '../services/api';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('Memulai pendaftaran...');
  const [petugasLain, setPetugasLain] = useState(false);

  const [formData, setFormData] = useState({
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
    tahunLulus: '2026',
    pilihanJurusan1: '',
    pilihanJurusan2: '',
    sumberInformasi: '',
    namaOrtuWali: '',
    teleponOrtuWali: '',
    petugasPendaftaran: '',
    petugasLainnya: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const formattedValue = name === 'nama' || name === 'petugasLainnya' ? value.toUpperCase() : value;
    setFormData(prev => ({ ...prev, [name]: formattedValue }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nama.trim()) return alert('Nama Lengkap wajib diisi.');
    if (!formData.jenisKelamin) return alert('Jenis Kelamin wajib dipilih.');
    if (!formData.agama) return alert('Agama wajib dipilih.');
    if (!formData.tempatLahir.trim()) return alert('Tempat Lahir wajib diisi.');
    if (!formData.tanggalLahir.trim()) return alert('Tanggal Lahir wajib diisi.');
    if (!formData.alamat.trim()) return alert('Alamat wajib diisi.');
    if (!formData.desa.trim()) return alert('Desa/Kelurahan wajib diisi.');
    if (!formData.rT.trim()) return alert('RT wajib diisi.');
    if (!formData.rW.trim()) return alert('RW wajib diisi.');
    if (!formData.kecamatan.trim()) return alert('Kecamatan wajib diisi.');
    if (!formData.kabupatenKota.trim()) return alert('Kabupaten/Kota wajib diisi.');
    if (!formData.provinsi.trim()) return alert('Provinsi wajib diisi.');
    if (!formData.teleponSiswa.trim()) return alert('No. HP/WA Siswa wajib diisi.');
    if (!formData.asalSekolah.trim()) return alert('Asal Sekolah wajib diisi.');
    if (!formData.tahunLulus.trim()) return alert('Tahun Lulus wajib diisi.');
    if (!formData.pilihanJurusan1) return alert('Pilihan Jurusan ke 1 wajib dipilih.');
    if (!formData.pilihanJurusan2) return alert('Pilihan Jurusan ke 2 wajib dipilih.');
    if (formData.pilihanJurusan1 === formData.pilihanJurusan2) {
      return alert('Pilihan Jurusan ke 1 dan ke 2 tidak boleh sama.');
    }
    if (!formData.sumberInformasi) return alert('Sumber Informasi wajib dipilih.');
    if (!formData.namaOrtuWali.trim()) return alert('Nama Orangtua/Wali Murid wajib diisi.');
    if (!formData.teleponOrtuWali.trim()) return alert('No. HP/WA Orangtua/Wali Murid wajib diisi.');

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
        nama: formData.nama.trim().toUpperCase(),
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
        tahunLulus: formData.tahunLulus.trim(),
        pilihanJurusan1: formData.pilihanJurusan1,
        pilihanJurusan2: formData.pilihanJurusan2,
        sumberInformasi: formData.sumberInformasi,
        namaOrtuWali: formData.namaOrtuWali.trim(),
        teleponOrtuWali: formData.teleponOrtuWali.trim(),
        petugasPendaftaran: petugasFinal,
      };

      const result = await api.submitRegistration(payload);
      if (result.success) {
        navigate('/success', { state: { data: result } });
      } else {
        alert('Gagal mengirim pendaftaran: ' + result.error);
        setLoading(false);
      }
    } catch (error) {
      console.error('Submission error:', error);
      alert('Terjadi kesalahan koneksi ke server.');
      setLoading(false);
    }
  };

  return (
    <div className="py-12 bg-slate-50 min-h-screen relative">
      {loading && (
        <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full text-center shadow-2xl animate-scaleIn">
            <div className="mb-8 relative">
              <div className="w-20 h-20 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto" />
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
              </div>
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">Sedang Diproses</h3>
            <p className="text-slate-500 text-sm font-medium animate-pulse">{loadingStatus}</p>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 max-w-3xl">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-blue-600 px-8 py-10 text-white">
            <h2 className="text-2xl font-bold">FORMULIR SPMB 2026/2027</h2>
            <p className="text-blue-100 mt-2">SMK Dwija Praja Kota Pekalongan — Tanda * menunjukkan pertanyaan yang wajib diisi.</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-10">
            <section>
              <SectionTitle number="01" title="Data Calon Peserta Didik" />

              <div className="space-y-5">
                <div>
                  <FormInput
                    label="Nama Lengkap"
                    name="nama"
                    value={formData.nama}
                    onChange={handleChange}
                    placeholder="CONTOH: AHMAD FAUZI"
                    required
                  />
                  <p className="text-xs text-slate-500 -mt-3">Tulis dengan huruf besar/kapital</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormSelect
                    label="Jenis Kelamin"
                    name="jenisKelamin"
                    value={formData.jenisKelamin}
                    onChange={handleChange}
                    options={['Laki-laki', 'Perempuan']}
                    required
                  />
                  <FormSelect
                    label="Agama"
                    name="agama"
                    value={formData.agama}
                    onChange={handleChange}
                    options={AGAMA_OPTIONS}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormInput
                    label="Tempat Lahir"
                    name="tempatLahir"
                    value={formData.tempatLahir}
                    onChange={handleChange}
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

                <FormInput
                  label="Alamat"
                  name="alamat"
                  value={formData.alamat}
                  onChange={handleChange}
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
                      required
                    />
                    <FormInput
                      label="RW"
                      name="rW"
                      value={formData.rW}
                      onChange={handleChange}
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <FormInput
                      label="No. HP/WA Siswa"
                      name="teleponSiswa"
                      type="tel"
                      value={formData.teleponSiswa}
                      onChange={handleChange}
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
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormInput
                    label="Asal Sekolah/SMP/MTs/Sederajat"
                    name="asalSekolah"
                    value={formData.asalSekolah}
                    onChange={handleChange}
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
              </div>
            </section>

            <section>
              <SectionTitle number="02" title="Pilihan Jurusan / Kompetensi Keahlian" />
              <p className="text-sm text-slate-500 mb-4 -mt-2">Pilihlah jurusan yang sesuai minat dan bakat anda</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormSelect
                  label="Pilihan Jurusan ke 1"
                  name="pilihanJurusan1"
                  value={formData.pilihanJurusan1}
                  options={JURUSAN_OPTIONS}
                  required
                  onChange={e => {
                    if (e.target.value && e.target.value === formData.pilihanJurusan2) {
                      alert('Pilihan Jurusan ke 1 tidak boleh sama dengan ke 2');
                      return;
                    }
                    handleChange(e);
                  }}
                />
                <FormSelect
                  label="Pilihan Jurusan ke 2"
                  name="pilihanJurusan2"
                  value={formData.pilihanJurusan2}
                  options={JURUSAN_OPTIONS}
                  required
                  onChange={e => {
                    if (e.target.value && e.target.value === formData.pilihanJurusan1) {
                      alert('Pilihan Jurusan ke 2 tidak boleh sama dengan ke 1');
                      return;
                    }
                    handleChange(e);
                  }}
                />
              </div>
            </section>

            <section>
              <SectionTitle number="03" title="Informasi Pendaftaran" />
              <FormSelect
                label="Dari mana Anda mendapat Informasi tentang Pendaftaran Peserta Didik Baru SMK Dwija Praja"
                name="sumberInformasi"
                value={formData.sumberInformasi}
                options={INFO_SOURCES}
                required
                onChange={handleChange}
              />
            </section>

            <section>
              <SectionTitle number="04" title="Data Orang Tua / Wali Murid" />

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
                  required
                />
              </div>
            </section>

            <section>
              <SectionTitle number="05" title="Petugas Pendaftaran" />
              <p className="text-sm text-slate-500 mb-4 -mt-2">
                Kosongi jika calon peserta didik baru mengisi form tidak didampingi petugas pendaftaran atau mengisi form di rumah.
              </p>

              <div className="space-y-4">
                <FormSelect
                  label="Petugas Pendaftaran"
                  name="petugasPendaftaran"
                  value={formData.petugasPendaftaran}
                  options={['-- Tidak Didampingi Petugas --', ...PETUGAS_OPTIONS, 'Yang lain']}
                  onChange={e => {
                    if (e.target.value === 'Yang lain') {
                      setPetugasLain(true);
                      setFormData(prev => ({ ...prev, petugasPendaftaran: 'Yang lain' }));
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

            <div className="pt-6 border-t border-slate-200">
              <button
                type="submit"
                className="w-full md:w-auto px-12 py-4 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition shadow-lg flex items-center justify-center gap-3 mx-auto"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Selesaikan Pendaftaran
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const SectionTitle: React.FC<{ number: string; title: string }> = ({ number, title }) => (
  <h3 className="text-lg font-bold text-slate-800 mb-5 flex items-center border-b border-slate-100 pb-3">
    <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mr-3 text-sm font-bold">
      {number}
    </span>
    {title}
  </h3>
);

export default Register;
