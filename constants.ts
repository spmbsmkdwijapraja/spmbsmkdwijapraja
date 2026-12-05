export const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwGnej9wVNeKr3JtI2rQfLG3KkE__7-6Yas1FkKOWIZYZlHrDaD_y9UwD8xPZ9YVkBh/exec';

export const SPREADSHEET_URL =
  'https://docs.google.com/spreadsheets/d/17_33_slf7dnusMRILQJT54vk5y_1Y126a23PsWa6SHc/edit';

export const getTahunAjaranInfo = () => {
  const now = new Date();
  const month = now.getMonth() + 1; // 1 - 12
  const year = now.getFullYear();

  // Mulai Oktober (bulan >= 10), tahun ajaran maju ke tahun berikutnya
  const tahun1 = month >= 10 ? year + 1 : year;
  const tahun2 = tahun1 + 1;

  return {
    tahun1: String(tahun1),
    tahun2: String(tahun2),
    tahunAjaran: `${tahun1}/${tahun2}`,
  };
};

export const {
  tahun1: TAHUN_1,
  tahun2: TAHUN_2,
  tahunAjaran: TAHUN_AJARAN,
} = getTahunAjaranInfo();

export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'password123',
};

export const AGAMA_OPTIONS = [
  'Islam',
  'Kristen',
  'Katolik',
  'Hindu',
  'Buddha',
  'Konghucu',
];

export const JURUSAN_OPTIONS = [
  'Desain Komunikasi Visual (DKV)',
  'Teknik Ketenagalistrikan (TKL)',
  'Teknik Pengelasan dan Fabrikasi Logam (TPFL)',
  'Teknik Otomotif (TO)',
];

export const INFO_SOURCES = [
  'Media Sosial (Whatsapp, Facebook, Instagram, Twitter, Youtube dll)',
  'Radio',
  'Koran/Majalah',
  'Sosialisasi SMK Dwija Praja di SMP/MTs',
  'Teman/Saudara/Kerabat/Tetangga/Alumni SMK Dwija Praja',
  'Petugas SMK Dwija Praja yang datang ke rumah',
];

export const PETUGAS_OPTIONS = [
  'HERBUDI MISTIANTO, S.Pd.',
  'SETYORINI, S.E.',
  'M. ZAENAL ARIFIN, S.T.',
  "I'IN PARSIYANI, S.Pd.",
  'ENY SUSILOWATI, S.Ag.',
  'KASIH PUTRI P., S.Kom.',
  'ANIS FITRI ALIMAH, S.Pd.',
];

export const KEWARGANEGARAAN_OPTIONS = [
  'WNI (Warga Negara Indonesia)',
  'WNA (Warga Negara Asing)',
];

export const YA_TIDAK_OPTIONS = ['Tidak', 'Ya'];

export const TEMPAT_TINGGAL_OPTIONS = [
  'Bersama orang tua',
  'Wali',
  'Kos',
  'Asrama',
  'Panti Asuhan',
  'Pesantren',
  'Lainnya',
];

export const MODA_TRANSPORTASI_OPTIONS = [
  'Jalan kaki',
  'Kendaraan pribadi',
  'Kendaraan Umum/angkot/Pete-pete',
  'Jemputan Sekolah',
  'Kereta Api',
  'Andong/Bendi/Sado/ Dokar/Delman/Becak',
  'Perahu penyebrangan/Rakit/Getek',
  'Lainnya',
];

export const ANAK_KE_OPTIONS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

export const JUMLAH_SAUDARA_OPTIONS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '0'];

export const KEBERADAAN_ORTU_OPTIONS = ['Masih hidup', 'Meninggal dunia'];

export const PENDIDIKAN_OPTIONS = [
  'SD',
  'SMP',
  'SMA sederajat',
  'D1 s.d S1',
  'Tidak Sekolah',
];

export const PEKERJAAN_OPTIONS = [
  'Tidak bekerja',
  'Nelayan',
  'Petani',
  'Peternak',
  'PNS/TNI/POLRI',
  'Karyawan Swasta',
  'Pedagang Kecil',
  'Pedagang Besar',
  'Wiraswasta',
  'Wirausaha',
  'Buruh',
  'Pensiunan',
  'Meninggal Dunia',
  'Lain-lain',
];

export const PENGHASILAN_OPTIONS = [
  'Kurang dari Rp. 500,000',
  'Rp. 500.000 - Rp. 999.9999',
  '1 juta - Rp. 1.999.999',
  '2 juta - Rp. 4.999.999',
  '5 juta - 20 juta',
  'lebih dari 20 juta',
  'Tidak Berpenghasilan',
];

export const SUMBER_PEMBIAYAAN_OPTIONS = [
  'Orangtua Kandung',
  'Wali Murid',
];

export const EKSKUL_OPTIONS = [
  'Bahasa',
  'Karya Ilmiah Remaja/Sains KIR',
  'Kerohanian',
  'Komputer dan Teknologi',
  'Olahaga/Beladiri',
  'Otomotif/Bengkel/Bikers',
  'Palang Merah Remaja(PMR)',
  'Paskibra',
  'Palang Keamanan Sekolah (PKS)',
  'Pencinta Alam',
  'Pramuka',
  'Seni Media, Jurnalistik, Fotografi',
  'Seni Musik',
  'Seni Tari dan Peran',
  'Unit Kesehatan Sekolah(UKS)',
  'Wirausaha/Koperasi/keterampilan',
];

export const JARAK_SEKOLAH_OPTIONS = [
  'Kurang dari 1 km',
  'lebih dari 1 km',
];

export const MOTIVASI_OPTIONS = [
  'Keinginan Sendiri',
  'Diajak Teman',
  'Disuruh Orangtua',
  'Ingin Cepat Bekerja di Industri',
  'Ingin Cepat Bekerja sebagai Wiraswasta',
  'Ingin melanjutkan ke Perguruan Tinggi',
];

export const BUTA_WARNA_OPTIONS = [
  'Ya',
  'Tidak',
  'Parsial',
];

export const PETUGAS_WAWANCARA_OPTIONS = [
  'TAWARNO, S.Pd.',
  'BAYU BIMANTORO, S.Ag.',
  'M. UBAIDILLAH, A.Md.T.',
  'WILDAN TAMAMI, S.Ag.',
  'SYAHROJI ARIF, S.Sos.',
  'HERLAMBANG EKO BUDI P., S.Pd.',
];
