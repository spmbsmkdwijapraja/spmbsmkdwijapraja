
/**
 * BACKEND GOOGLE APPS SCRIPT (SPMB 2026/2027 - SMK DWIJA PRAJA)
 */

const SPREADSHEET_ID = '17_33_slf7dnusMRILQJT54vk5y_1Y126a23PsWa6SHc';
const FOLDER_ID_DRIVE = '1a1tTO1XqksEA0Udck95NV4yVTw8uNTKX';
const TEMPLATE_DOC_ID = '17ph6ZALiRqh8fXaNHLYQzHc8uo5mSITPcMDf_AP8Hns';

function getJadwalKonfigurasi(group) {
  const daftarJadwal = {
    "1": "Senin, 13 Juli 2026 - 08:00 WIB",
    "2": "Selasa, 14 Juli 2026 - 08:00 WIB",
    "3": "Rabu, 15 Juli 2026 - 08:00 WIB",
    "4": "Kamis, 16 Juli 2026 - 08:00 WIB",
    "5": "Jumat, 17 Juli 2026 - 08:00 WIB"
  };
  return daftarJadwal[group.toString()] || "Akan diumumkan melalui WhatsApp";
}

function ensureHeader(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Timestamp',
      'No Pendaftaran',
      'Nama Lengkap',
      'Jenis Kelamin',
      'Agama',
      'Tempat Lahir',
      'Tanggal Lahir',
      'Alamat',
      'Desa/Kelurahan',
      'RT',
      'RW',
      'Kecamatan',
      'Kabupaten/Kota',
      'Provinsi',
      'No. HP/WA Siswa',
      'Alamat Email',
      'Asal Sekolah/SMP/MTs/Sederajat',
      'Tahun Lulus',
      'Pilihan Jurusan ke 1',
      'Pilihan Jurusan ke 2',
      'Sumber Informasi',
      'Nama Orangtua/Wali Murid',
      'No. HP/WA Orangtua/Wali Murid',
      'Petugas Pendaftaran',
      'Jadwal Seleksi',
      'Link Bukti PDF'
    ]);
  }
}

function doGet() {
  return responseSuccess({ status: 'SPMB Backend Active' });
}

function doPost(e) {
  try {
    const requestData = JSON.parse(e.postData.contents);
    const action = requestData.action;
    const payload = requestData.payload;

    if (action === 'register') return handleRegistration(payload);
    if (action === 'list') return getRegistrations();

    return responseSuccess({ message: 'Action not found' });
  } catch (err) {
    return responseError(err.toString());
  }
}

function handleRegistration(data) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheets()[0];
  ensureHeader(sheet);

  const folder = DriveApp.getFolderById(FOLDER_ID_DRIVE);
  const lastRow = sheet.getLastRow();
  const nextNumber = lastRow;
  const regNo = "SPMB-2026-" + ("000" + nextNumber).slice(-4);

  const group = Math.floor((nextNumber - 1) / 200) + 1;
  const jadwal = getJadwalKonfigurasi(group);

  const namaKapital = (data.nama || "").toString().trim().toUpperCase();
  const noHpSiswa = (data.teleponSiswa || data.telepon || "").toString().trim();
  const noHpOrtu = (data.teleponOrtuWali || "").toString().trim();
  const petugas = (data.petugasPendaftaran || "").toString().trim() || "-";

  const pdfUrl = generatePdf(
    regNo,
    {
      ...data,
      nama: namaKapital,
      teleponSiswa: noHpSiswa,
      petugasPendaftaran: petugas
    },
    jadwal,
    folder
  );

  const rowData = [
    new Date(),                   // 0: Timestamp
    regNo,                        // 1: No Pendaftaran
    namaKapital,                  // 2: Nama Lengkap
    data.jenisKelamin || "",      // 3: Jenis Kelamin
    data.agama || "",             // 4: Agama
    data.tempatLahir || "",       // 5: Tempat Lahir
    data.tanggalLahir || "",      // 6: Tanggal Lahir
    data.alamat || "",            // 7: Alamat
    data.desa || "",              // 8: Desa/Kelurahan
    data.rT || "",                // 9: RT
    data.rW || "",                // 10: RW
    data.kecamatan || "",         // 11: Kecamatan
    data.kabupatenKota || "",     // 12: Kabupaten/Kota
    data.provinsi || "",          // 13: Provinsi
    "'" + noHpSiswa,              // 14: No. HP/WA Siswa
    data.email || "-",            // 15: Alamat Email
    data.asalSekolah || "",       // 16: Asal Sekolah
    data.tahunLulus || "",        // 17: Tahun Lulus
    data.pilihanJurusan1 || "",   // 18: Pilihan Jurusan ke 1
    data.pilihanJurusan2 || "",   // 19: Pilihan Jurusan ke 2
    data.sumberInformasi || "",   // 20: Sumber Informasi
    data.namaOrtuWali || "",      // 21: Nama Orangtua/Wali Murid
    "'" + noHpOrtu,               // 22: No. HP/WA Orangtua/Wali Murid
    petugas,                      // 23: Petugas Pendaftaran
    jadwal,                       // 24: Jadwal Seleksi
    pdfUrl                        // 25: Link Bukti PDF
  ];

  sheet.appendRow(rowData);

  return responseSuccess({
    nomorPendaftaran: regNo,
    jadwalSeleksi: jadwal,
    pdfUrl: pdfUrl
  });
}

function generatePdf(regNo, data, jadwal, folder) {
  try {
    const templateFile = DriveApp.getFileById(TEMPLATE_DOC_ID);
    const copy = templateFile.makeCopy("BUKTI-" + regNo + "-" + data.nama, folder);
    const doc = DocumentApp.openById(copy.getId());
    const body = doc.getBody();

    const alamatLengkap =
      data.alamat +
      ", Desa/Kel. " + data.desa +
      ", RT " + data.rT + "/RW " + data.rW +
      ", Kec. " + data.kecamatan +
      ", " + data.kabupatenKota +
      ", Prov. " + data.provinsi;

    const replacements = {
      '{{Nomor_Pendaftaran}}': regNo,
      '{{Nama}}': data.nama,
      '{{Jenis_Kelamin}}': data.jenisKelamin,
      '{{Agama}}': data.agama,
      '{{Tempat_Tanggal_Lahir}}': data.tempatLahir + ", " + data.tanggalLahir,
      '{{Nomor_Telepon}}': data.teleponSiswa,
      '{{Email}}': data.email || "-",
      '{{Asal_Sekolah}}': data.asalSekolah,
      '{{Tahun_Lulus}}': data.tahunLulus,
      '{{Pilihan_Jurusan_1}}': data.pilihanJurusan1,
      '{{Pilihan_Jurusan_2}}': data.pilihanJurusan2,
      '{{Alamat_Lengkap}}': alamatLengkap,
      '{{Nama_Ortu_Wali}}': data.namaOrtuWali,
      '{{Telepon_Ortu_Wali}}': data.teleponOrtuWali,
      '{{Petugas_Pendaftaran}}': data.petugasPendaftaran,
      '{{Jadwal_Seleksi}}': jadwal
    };

    for (let key in replacements) {
      body.replaceText(key, replacements[key]);
    }

    doc.saveAndClose();
    const pdf = copy.getAs(MimeType.PDF);
    const pdfFile = folder.createFile(pdf);
    pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    copy.setTrashed(true);
    return pdfFile.getUrl();
  } catch (e) {
    return "Error PDF: " + e.toString();
  }
}

function getRegistrations() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheets()[0];
  if (sheet.getLastRow() <= 1) {
    return responseSuccess({ list: [] });
  }

  const data = sheet.getDataRange().getValues();
  const list = data.slice(1).map((row, i) => ({
    id: i,
    timestamp: row[0],
    nomorPendaftaran: row[1],
    nama: row[2],
    jenisKelamin: row[3],
    agama: row[4],
    tempatLahir: row[5],
    tanggalLahir: row[6],
    alamat: row[7],
    desa: row[8],
    rT: row[9],
    rW: row[10],
    kecamatan: row[11],
    kabupatenKota: row[12],
    provinsi: row[13],
    teleponSiswa: row[14],
    telepon: row[14],
    email: row[15],
    asalSekolah: row[16],
    tahunLulus: row[17],
    pilihanJurusan1: row[18],
    pilihanJurusan2: row[19],
    sumberInformasi: row[20],
    namaOrtuWali: row[21],
    teleponOrtuWali: row[22],
    petugasPendaftaran: row[23],
    jadwalSeleksi: row[24],
    pdfUrl: row[25]
  }));

  return responseSuccess({ list });
}

function responseSuccess(data) {
  return ContentService.createTextOutput(JSON.stringify({ success: true, ...data }))
    .setMimeType(ContentService.MimeType.JSON);
}

function responseError(msg) {
  return ContentService.createTextOutput(JSON.stringify({ success: false, error: msg }))
    .setMimeType(ContentService.MimeType.JSON);
}
