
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
