export interface RegistrationPayload {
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
}

export interface StudentRegistration extends RegistrationPayload {
  id?: number;
  timestamp?: string;
  nomorPendaftaran: string;
  telepon?: string;
  jadwalSeleksi: string;
  pdfUrl: string;
}

export interface WawancaraPayload {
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
  ekstrakurikuler: string[];
  tinggiBadan: string;
  beratBadan: string;
  jarakSekolah: string;
  waktuTempuh: string;
  motivasiSekolah: string;
  butaWarna: string;
  petugasWawancara: string;
}

export interface WawancaraRecord extends Omit<WawancaraPayload, 'ekstrakurikuler'> {
  id?: number;
  timestamp?: string;
  namaSiswa?: string;
  ekstrakurikuler: string;
}
