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
  TEMPAT_TINGGAL_OPTIONS,
  YA_TIDAK_OPTIONS,
} from '../constants';
import { api } from '../services/api';

const Wawancara: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [petugasLain, setPetugasLain] = useState(false);
  const [successResult, setSuccessResult] = useState<{
    nomorPendaftaran: string;
    namaSiswa?: string;
    tanggalCetak: string;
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
    const upperFields = ['namaAyah', 'namaIbu', 'namaWali', 'namaKIP', 'petugasLainnya'];
    const formattedValue = upperFields.includes(name) ? value.toUpperCase() : value;
    setFormData((prev) => ({ ...prev, [name]: formattedValue }));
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nomorPendaftaran.trim()) {
      return alert('NOMOR PENDAFTARAN wajib diisi (tulis angkanya saja).');
    }
    if (!formData.nik.trim()) {
      return alert('Nomor Induk Kependudukan (NIK) wajib diisi.');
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
        const tanggalSekarang = new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });

        setSuccessResult({
          nomorPendaftaran: res.nomorPendaftaran || formData.nomorPendaftaran,
          namaSiswa: res.namaSiswa,
          tanggalCetak: tanggalSekarang,
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        alert('Gagal menyimpan data wawancara: ' + (res.error || 'Terjadi kesalahan'));
      }
    } catch (err) {
      console.error(err);
      alert('Terjadi kesalahan koneksi ke server.');
    } finally {
      setLoading(false);
    }
  };

  const handleCetakBukti = () => {
    if (!successResult) return;

    const escapeHtml = (text: string) =>
      text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const petugasFinal = petugasLain
      ? formData.petugasLainnya.trim()
      : formData.petugasWawancara;

    const noDaftar = escapeHtml(successResult.nomorPendaftaran || '-');
    const namaSiswa = escapeHtml(successResult.namaSiswa || '-');
    const nik = escapeHtml(formData.nik || '-');
    const nisn = escapeHtml(formData.nisn || '-');
    const namaOrtu = escapeHtml(
      formData.sumberPembiayaan === 'Wali Murid' && formData.namaWali
        ? formData.namaWali
        : formData.namaAyah || formData.namaIbu || '-'
    );
    const noHpOrtu = escapeHtml(formData.teleponOrtuWali || '-');
    const tbBb =
      formData.tinggiBadan || formData.beratBadan
        ? `${escapeHtml(formData.tinggiBadan || '-')} cm / ${escapeHtml(formData.beratBadan || '-')} kg`
        : '-';
    const butaWarna = escapeHtml(formData.butaWarna || '-');
    const ekskul =
      formData.ekstrakurikuler.length > 0
        ? escapeHtml(formData.ekstrakurikuler.join(', '))
        : '-';
    const petugas = escapeHtml(petugasFinal || '-');
    const tanggal = escapeHtml(successResult.tanggalCetak);

    const printWindow = window.open('', '_blank', 'width=850,height=900');
    if (!printWindow) {
      window.print();
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Bukti Tes Wawancara - ${noDaftar}</title>
        <style>
          @page { size: A4; margin: 16mm; }
          body {
            font-family: 'Segoe UI', Arial, sans-serif;
            color: #0f172a;
            margin: 0;
            padding: 20px;
            line-height: 1.5;
          }
          .card {
            border: 2px solid #0f172a;
            border-radius: 10px;
            padding: 24px 28px;
            max-width: 720px;
            margin: 0 auto;
          }
          .header {
            text-align: center;
            border-bottom: 3px double #0f172a;
            padding-bottom: 14px;
            margin-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            font-size: 18px;
            letter-spacing: 0.5px;
            text-transform: uppercase;
          }
          .header h2 {
            margin: 4px 0 0;
            font-size: 15px;
            font-weight: 700;
          }
          .header p {
            margin: 4px 0 0;
            font-size: 12px;
            color: #475569;
          }
          .badge {
            display: inline-block;
            margin-top: 10px;
            padding: 5px 14px;
            background: #fef3c7;
            border: 1px solid #f59e0b;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            font-size: 13px;
          }
          td {
            padding: 7px 6px;
            vertical-align: top;
            border-bottom: 1px dashed #cbd5e1;
          }
          td.label {
            width: 38%;
            font-weight: 600;
            color: #334155;
          }
          td.sep {
            width: 3%;
          }
          td.val {
            font-weight: 600;
            color: #0f172a;
          }
          .ttd-wrap {
            display: flex;
            justify-content: space-between;
            margin-top: 34px;
            font-size: 13px;
            text-align: center;
          }
          .ttd-box {
            width: 44%;
          }
          .ttd-space {
            height: 64px;
          }
          .note {
            margin-top: 24px;
            padding: 10px 12px;
            background: #f8fafc;
            border-left: 3px solid #2563eb;
            font-size: 11.5px;
            color: #475569;
          }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="header">
            <h1>PANITIA SPMB TAHUN AJARAN 2026/2027</h1>
            <h2>SMK DWIJA PRAJA KOTA PEKALONGAN</h2>
            <p>Jl. Sriwijaya No. 9 Kota Pekalongan | Telp/WA: 085641333370</p>
            <div class="badge">BUKTI TELAH MENGIKUTI TES WAWANCARA</div>
          </div>

          <table>
            <tr>
              <td class="label">Nomor Pendaftaran</td>
              <td class="sep">:</td>
              <td class="val">${noDaftar}</td>
            </tr>
            <tr>
              <td class="label">Nama Calon Peserta Didik</td>
              <td class="sep">:</td>
              <td class="val">${namaSiswa}</td>
            </tr>
            <tr>
              <td class="label">NIK / NISN</td>
              <td class="sep">:</td>
              <td class="val">${nik} / ${nisn}</td>
            </tr>
            <tr>
              <td class="label">Nama Orang Tua / Wali</td>
              <td class="sep">:</td>
              <td class="val">${namaOrtu} (${noHpOrtu})</td>
            </tr>
            <tr>
              <td class="label">Tinggi / Berat Badan</td>
              <td class="sep">:</td>
              <td class="val">${tbBb}</td>
            </tr>
            <tr>
              <td class="label">Hasil Tes Buta Warna</td>
              <td class="sep">:</td>
              <td class="val">${butaWarna}</td>
            </tr>
            <tr>
              <td class="label">Minat Ekstrakurikuler</td>
              <td class="sep">:</td>
              <td class="val">${ekskul}</td>
            </tr>
            <tr>
              <td class="label">Status Wawancara</td>
              <td class="sep">:</td>
              <td class="val">SELESAI / TERVERIFIKASI</td>
            </tr>
          </table>

          <div class="ttd-wrap">
            <div class="ttd-box">
              <div>Calon Peserta Didik,</div>
              <div class="ttd-space"></div>
              <div><strong>( ${namaSiswa} )</strong></div>
            </div>
            <div class="ttd-box">
              <div>Pekalongan, ${tanggal}<br/>Petugas Wawancara,</div>
              <div class="ttd-space"></div>
              <div><strong>( ${petugas} )</strong></div>
            </div>
          </div>

          <div class="note">
            Simpan bukti wawancara ini sebagai tanda sah telah mengikuti tahapan Tes Wawancara SPMB 2026/2027 SMK Dwija Praja Kota Pekalongan.
          </div>
        </div>
        <script>
          window.onload = function() {
            window.focus();
            window.print();
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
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
                Data wawancara SPMB 2026/2027 telah tersimpan.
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

  return (
    <div className="py-12 bg-slate-50 min-h-screen relative">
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
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-slate-900 px-8 py-10 text-white border-b-4 border-amber-500">
            <div className="inline-block px-3 py-1 bg-amber-500 text-slate-950 rounded-lg text-xs font-black uppercase tracking-widest mb-3">
              Tahap Seleksi
            </div>
            <h2 className="text-2xl md:text-3xl font-black">TES WAWANCARA SPMB 2026/2027</h2>
            <p className="text-slate-300 mt-2 text-sm">
              SMK Dwija Praja Kota Pekalongan — Tanda <span className="text-red-400 font-bold">*</span> menunjukkan pertanyaan yang wajib diisi.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-10">
            {/* BAGIAN 1: DATA CALON SISWA BARU */}
            <section>
              <SectionTitle number="01" title="DATA CALON SISWA BARU" />

              <div className="space-y-5">
                <div>
                  <FormInput
                    label="NOMOR PENDAFTARAN"
                    name="nomorPendaftaran"
                    value={formData.nomorPendaftaran}
                    onChange={handleChange}
                    placeholder="Contoh: 250"
                    required
                  />
                  <p className="text-xs text-slate-500 -mt-3">
                    Tulis angkanya saja (cth No.Pend 250/XX ditulis: 250)
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormInput
                    label="Nomor Induk Kependudukan (NIK)"
                    name="nik"
                    value={formData.nik}
                    onChange={handleChange}
                    placeholder="16 digit NIK"
                    maxLength={16}
                    required
                  />

                  <div>
                    <FormInput
                      label="NISN (Nomor Induk Siswa Nasional)"
                      name="nisn"
                      value={formData.nisn}
                      onChange={handleChange}
                      placeholder="10 digit NISN"
                      maxLength={10}
                    />
                    <p className="text-xs text-slate-500 -mt-3 leading-relaxed">
                      Bila tidak tahu NISN bisa dicari disini (Siapkan Nama Lengkap, Tempat, Tanggal Lahir dan Nama Ibu Kandung){' '}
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
                      Jumlah saudara kandung yang dimiliki calon peserta didik. Jumlah saudara kandung dihitung tanpa menyertakan peserta didik dengan rumus jumlah kakak ditambah jumlah adik. Isikan 0 apabila anak tunggal.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* BAGIAN 2: DATA AYAH KANDUNG */}
            <section>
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

            {/* BAGIAN 3: DATA IBU KANDUNG */}
            <section>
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

            {/* BAGIAN 4: SUMBER PEMBIAYAAN & WALI MURID */}
            <section>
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
                  Lengkapi data Wali Murid jika sumber pembiayaan dari Wali Murid (Selain orangtua kandung)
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
                  />
                </div>
              </div>
            </section>

            {/* BAGIAN 5: BANTUAN SOSIAL (KKS / PKH / KIP) */}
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
              <FormInput
                label="Nama tertera di KIP (Bagi yang memiliki)"
                name="namaKIP"
                value={formData.namaKIP}
                onChange={handleChange}
              />
            </section>

            {/* BAGIAN 6: MINAT EKSTRAKURIKULER */}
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
                      className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                        checked
                          ? 'bg-blue-50 border-blue-500 text-blue-900 font-semibold'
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

            {/* BAGIAN 7: DATA FISIK, JARAK, MOTIVASI & KESEHATAN */}
            <section>
              <SectionTitle number="07" title="Data Periodik, Motivasi & Pemeriksaan" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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

            {/* BAGIAN 8: PETUGAS WAWANCARA */}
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

            <div className="pt-6 border-t border-slate-200">
              <button
                type="submit"
                className="w-full md:w-auto px-12 py-4 bg-amber-500 text-slate-950 rounded-xl font-black hover:bg-amber-400 transition shadow-lg flex items-center justify-center gap-3 mx-auto"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                </svg>
                Simpan Data Wawancara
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
    <span className="w-8 h-8 bg-amber-100 text-amber-800 rounded-lg flex items-center justify-center mr-3 text-sm font-bold">
      {number}
    </span>
    {title}
  </h3>
);

export default Wawancara;
