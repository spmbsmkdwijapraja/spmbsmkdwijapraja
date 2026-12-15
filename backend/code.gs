// ============================================================================
// KONFIGURASI TERPUSAT (WEB APP + AUTO PDF + ANTI DUPLIKAT + AUTO SYNC)
// ============================================================================
const CONFIG = {
  SPREADSHEET_ID: '10zz1-o3W-KNZHDp-DiJugVUu4G2gxxF-GnQgWqj5p7s',
  SHEET_PENDAFTARAN: 'PENDAFTARAN',
  SHEET_WAWANCARA: 'WAWANCARA',
  SHEET_AFIRMASI: 'AFIRMASI',
  SHEET_DU: 'DU',
  SHEET_MUNDUR: 'MUNDUR',
  HEADER_ROW: 1,
  FIRST_DATA_ROW: 2,

  // Template Google Docs
  TEMPLATE_PENDAFTARAN_ID: '1_t74fhedLp8DPKegcSB5w_tZX79dp_gCrzhNVfzKwIQ',
  TEMPLATE_WAWANCARA_ID: '1cnjeFy4mxc9VtYAoz9EZa62S6g_6UeXrnoAlFJS1Ink',

  // Folder Google Drive Output PDF
  FOLDER_BUKTI_PENDAFTARAN: '1j4SVvkwh4K8kNzQohO5de1uXylkVzWz2',
  FOLDER_BUKTI_WAWANCARA: '1Mn-htcrxM6vt0vsWa3ETw6Z6z7yMUHb-',

  // Konfigurasi Anti Duplikat (Google Form Submit & Cek Manual)
  CHECK_COLUMNS: ['Nama Lengkap', 'No. HP/WA Siswa'],
  MIN_MATCH: 1,
  ADMIN_EMAIL: 'ppdbsmkdwijapraja@gmail.com',

  // Batch limit untuk Generate All agar tidak timeout Google Apps Script (6 menit)
  BATCH_LIMIT: 50
};

// Alias konstanta agar kompatibel penuh dengan seluruh fungsi
const SPREADSHEET_ID = CONFIG.SPREADSHEET_ID;
const SHEET_PENDAFTARAN = CONFIG.SHEET_PENDAFTARAN;
const SHEET_WAWANCARA = CONFIG.SHEET_WAWANCARA;
const SHEET_AFIRMASI = CONFIG.SHEET_AFIRMASI;
const SHEET_DU = CONFIG.SHEET_DU;
const SHEET_MUNDUR = CONFIG.SHEET_MUNDUR;
const TEMPLATE_PENDAFTARAN_ID = CONFIG.TEMPLATE_PENDAFTARAN_ID;
const TEMPLATE_WAWANCARA_ID = CONFIG.TEMPLATE_WAWANCARA_ID;
const FOLDER_BUKTI_PENDAFTARAN = CONFIG.FOLDER_BUKTI_PENDAFTARAN;
const FOLDER_BUKTI_WAWANCARA = CONFIG.FOLDER_BUKTI_WAWANCARA;

const PENDAFTARAN_TAG_MAP = {
  '<<NP>>': 'NO. PENDAFTARAN',
  '<<Nama Lengkap>>': 'Nama Lengkap',
  '<<Tempat Lahir>>': 'Tempat Lahir',
  '<<Tanggal Lahir>>': 'Tanggal Lahir Text',
  '<<Jenis Kelamin>>': 'Jenis Kelamin',
  '<<Agama>>': 'Agama',
  '<<Desa/Kelurahan>>': 'Desa/Kelurahan',
  '<<RT>>': 'RT',
  '<<RW>>': 'RW',
  '<<Kecamatan>>': 'Kecamatan',
  '<<Kabupaten/Kota>>': 'Kabupaten/Kota',
  '<<No. HP/WA>>': 'No. HP/WA Siswa',
  '<<Nama Orangtua/Wali>>': 'Nama Orangtua/Wali Murid',
  '<<No. HP/WA Orangtua/Wali>>': 'No. HP/WA Orangtua/Wali Murid',
  '<<Asal Sekolah/SMP/MTs/Sederajat>>': 'Asal Sekolah/SMP/MTs/Sederajat',
  '<<Tahun Lulus>>': 'Tahun Lulus',
  '<<Pilihan Jurusan ke 1>>': 'Pilihan Jurusan ke 1',
  '<<Pilihan Jurusan ke 2>>': 'Pilihan Jurusan ke 2',
  '<<Petugas Pendaftaran>>': 'Petugas Pendaftaran',
  '<<tgl-daftar>>': 'TANGGAL PENDAFTARAN',
  '<<Tahun 1>>': 'TAHUN 1',
  '<<Tahun 2>>': 'TAHUN 2'
};

const WAWANCARA_TAG_MAP = {
  '<<No Pend>>': 'No Pendaf',
  '<<Nama>>': 'Nama',
  '<<TL>>': 'TL',
  '<<tang lah>>': 'tang lah',
  '<<NIK>>': 'Nomor Induk Kependudukan (NIK)',
  '<<Tempat Tinggal>>': 'Tempat Tinggal',
  '<<alamat>>': 'alamat',
  '<<desa>>': 'desa',
  '<<RT>>': 'RT',
  '<<RW>>': 'RW',
  '<<Kecamatan>>': 'Kecamatan',
  '<<Kab/Kota>>': 'Kab/Kota',
  '<<Prov>>': 'Prov',
  '<<smp>>': 'smp',
  '<<LULUSAN>>': 'LULUSAN',
  '<<NISN>>': 'NISN (Nomor Induk Siswa Nasional)',
  '<<Agama>>': 'agama',
  '<<Kewarga Negaraan>>': 'Kewarga Negaraan',
  '<<no hp>>': 'no hp',
  '<<Nama Ayah Kandung>>': 'Nama Ayah Kandung',
  '<<Keberadaan Ayah>>': 'Keberadaan Ayah',
  '<<Pekerjaan Ayah>>': 'Pekerjaan Ayah',
  '<<Penghasilan Ayah>>': 'Penghasilan bulanan Ayah',
  '<<Pendidikan Ayah>>': 'Pendidikan Ayah',
  '<<Nama Ibu Kandung>>': 'Nama Ibu Kandung',
  '<<Keberadaan Ibu>>': 'Keberadaan Ibu',
  '<<Pekerjaan ibu>>': 'Pekerjaan Ibu',
  '<<Penghasilan bulanan ibu>>': 'Penghasilan bulanan Ibu',
  '<<Pendidikan ibu>>': 'Pendidikan Ibu',
  '<<Anak keberapa>>': 'Anak keberapa',
  '<<Jumlah Saudara Kandung>>': 'Jumlah Saudara Kandung',
  '<<Sumber Pembiayaan>>': 'Sumber Pembiayaan',
  '<<No. HP/WA Orantua/Wali>>': 'No. HP/WA Orangtua/Wali',
  '<<KKS>>': 'Penerima KKS (Kartu Keluarga Sejahtera)',
  '<<KPS/PKH>>': 'Penerima KPS/PKH (Kartu Perlindungan Sosial/Program Keluarga Harapan)',
  '<<KIP>>': 'Penerima KIP (Kartu Indonesia Pintar)',
  '<<Nama KIP>>': 'Nama tertera di KIP (Bagi yang memiliki)',
  '<<PIL1>>': 'PIL1',
  '<<PIL2>>': 'PIL2',
  '<<Berkebutuhan Khusus>>': 'Berkebutuhan Khusus',
  '<<Buta Warna>>': 'Buta Warna',
  '<<KM Per>>': 'Jarak tempat tinggal ke sekolah',
  '<<Waktu Tempuh>>': 'Perkiraan Waktu Tempuh ke sekolah (dalam menit)',
  '<<Moda>>': 'Moda Transportasi',
  '<<Motivasi>>': 'Motivasi Sekolah di SMK Dwija Praja',
  '<<TANGGAL>>': 'TANGGAL',
  '<<Petugas Wawancara>>': 'Petugas Wawancara',
  '<<BATAS REG>>': 'BATAS REG',
  '<<TAHUN 1>>': 'TAHUN 1'
};

// ============================================================================
// MENU CUSTOM & SETUP TRIGGER
// ============================================================================
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('SPMB SMK DP')
    .addItem('🔄 Sinkron & Pulihkan PDF Pendaftaran (AP-AS)', 'pulihkanPdfPendaftaran')
    .addItem('🔄 Sinkron & Pulihkan PDF Wawancara (BZ-CC)', 'pulihkanPdfWawancara')
    .addSeparator()
    .addItem('📝 Generate PDF Pendaftaran (Input Baris)', 'generatePdfPendaftaranByInput')
    .addItem('📝 Generate PDF Wawancara (Input Baris)', 'generatePdfWawancaraByInput')
    .addSeparator()
    .addItem('📄 Generate All PDF Pendaftaran', 'generateAllPdfPendaftaran')
    .addItem('📄 Generate All PDF Wawancara', 'generateAllPdfWawancara')
    .addSeparator()
    .addItem('📋 Generate Both (Input Baris)', 'generateBothPdfByInput')
    .addItem('📋 Generate All Both', 'generateAllBoth')
    .addSeparator()
    .addItem('🔍 Cek Duplikat Manual', 'manualDuplicateCheck')
    .addItem('🗑️ Hapus Duplikat Lama', 'removeExistingDuplicates')
    .addSeparator()
    .addItem('⚙️ Setup Trigger Otomatis', 'setup')
    .addItem('🔧 Test Mappings', 'testMappings')
    .addToUi();
}

function setup() {
  try {
    removeAllTriggers();
    const ss = getSpreadsheet();

    ScriptApp.newTrigger('handleFormSubmit')
      .forSpreadsheet(ss)
      .onFormSubmit()
      .create();
    Logger.log('✅ Trigger handleFormSubmit aktif');

    ScriptApp.newTrigger('handleEdit')
      .forSpreadsheet(ss)
      .onEdit()
      .create();
    Logger.log('✅ Trigger handleEdit aktif (Auto Regenerate saat sel diedit)');

    ScriptApp.newTrigger('handleChange')
      .forSpreadsheet(ss)
      .onChange()
      .create();
    Logger.log('✅ Trigger handleChange aktif (Auto Regenerate saat baris dihapus/disisipkan)');

    try {
      SpreadsheetApp.getUi().alert(
        '✅ Setup Berhasil!',
        'Fitur aktif:\n\n' +
        '1. Anti Duplikat otomatis saat Google Form submit\n' +
        '2. Auto PDF Pendaftaran saat Form / Web App submit\n' +
        '3. Auto Regenerate PDF + Hapus file lama saat data diedit (tanpa hapus AP-AS/BZ-CC)\n' +
        '4. Auto Regenerate PDF + Hapus file lama saat baris dihapus / nomor urut bergeser\n' +
        '5. Auto pulihkan link & PDF jika kolom AP-AS atau BZ-CC terhapus',
        SpreadsheetApp.getUi().ButtonSet.OK
      );
    } catch (e) {}
  } catch (error) {
    Logger.log('ERROR setup: ' + error.toString());
  }
}

function removeAllTriggers() {
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    ScriptApp.deleteTrigger(triggers[i]);
  }
  Logger.log('Trigger lama dihapus: ' + triggers.length);
}

function checkTriggerStatus() {
  const triggers = ScriptApp.getProjectTriggers();
  Logger.log('=== STATUS TRIGGER ===');
  Logger.log('Total: ' + triggers.length);
  for (let i = 0; i < triggers.length; i++) {
    Logger.log((i + 1) + '. ' + triggers[i].getHandlerFunction());
  }
}

// ============================================================================
// HELPER UMUM
// ============================================================================
function getSpreadsheet() {
  return SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
}

function getTahunAjaranInfo() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const tahun1 = month >= 10 ? year + 1 : year;
  const tahun2 = tahun1 + 1;

  return {
    tahun1: tahun1.toString(),
    tahun2: tahun2.toString(),
    tahunAjaran: tahun1 + "/" + tahun2
  };
}

function getKodeJurusan(jurusan) {
  const j = (jurusan || "").toString().trim().toUpperCase();
  if (!j) return "UMUM";

  const matchParen = j.match(/\(([A-Z0-9]+)\)/);
  if (matchParen) return matchParen[1];

  if (j.indexOf("DKV") !== -1 || j.indexOf("DESAIN KOMUNIKASI VISUAL") !== -1) return "DKV";
  if (j.indexOf("TKL") !== -1 || j.indexOf("KETENAGALISTRIKAN") !== -1) return "TKL";
  if (j.indexOf("TPFL") !== -1 || j.indexOf("PENGELASAN") !== -1) return "TPFL";
  if (j.indexOf("TO") !== -1 || j.indexOf("OTOMOTIF") !== -1) return "TO";

  return j.replace(/[^A-Z0-9]/g, '').slice(0, 6) || "UMUM";
}

function formatSeqThreeDigits(num) {
  const n = parseInt(num, 10);
  if (isNaN(n) || n <= 0) return "001";
  return n < 1000 ? ("00" + n).slice(-3) : n.toString();
}

function extractRegSequenceInt(str) {
  const s = (str || "").toString().trim();
  if (!s) return null;
  const match = s.match(/^0*(\d+)(?:\s*[\/\-_]|$)/) || s.match(/-0*(\d+)$/);
  return match ? parseInt(match[1], 10) : null;
}

function getJadwalKonfigurasi(urutNumber) {
  const { tahun1 } = getTahunAjaranInfo();
  const group = Math.floor((Math.max(1, urutNumber) - 1) / 200) + 1;
  const daftarJadwal = {
    "1": "Senin, 13 Juli " + tahun1 + " - 08:00 WIB",
    "2": "Selasa, 14 Juli " + tahun1 + " - 08:00 WIB",
    "3": "Rabu, 15 Juli " + tahun1 + " - 08:00 WIB",
    "4": "Kamis, 16 Juli " + tahun1 + " - 08:00 WIB",
    "5": "Jumat, 17 Juli " + tahun1 + " - 08:00 WIB"
  };
  return daftarJadwal[group.toString()] || "Akan diumumkan melalui WhatsApp";
}

function formatTanggalIndonesia(dateInput) {
  const bulan = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const d = dateInput instanceof Date ? dateInput : (dateInput ? new Date(dateInput) : new Date());
  if (isNaN(d.getTime())) return (dateInput || "").toString();
  const dayStr = d.getDate() < 10 ? "0" + d.getDate() : d.getDate().toString();
  return dayStr + " " + bulan[d.getMonth()] + " " + d.getFullYear();
}

function formatDateIndonesian(date) {
  if (!date || date === '') return '';
  return formatTanggalIndonesia(date);
}

function findNextEmptyRowByCol(sheet, colIndex) {
  const maxRows = Math.max(sheet.getLastRow(), 1);
  const colValues = sheet.getRange(1, colIndex, maxRows, 1).getValues();
  for (let r = colValues.length - 1; r >= 1; r--) {
    if (colValues[r][0] !== "" && colValues[r][0] !== null && String(colValues[r][0]).trim() !== "") {
      return r + 2;
    }
  }
  return 2;
}

function responseSuccess(data) {
  return ContentService.createTextOutput(JSON.stringify({ success: true, ...data }))
    .setMimeType(ContentService.MimeType.JSON);
}

function responseError(msg) {
  return ContentService.createTextOutput(JSON.stringify({ success: false, error: msg }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getFolderById(folderId) {
  if (folderId && folderId !== '' && folderId.indexOf('PASTE_ID') < 0) {
    try {
      return DriveApp.getFolderById(folderId);
    } catch (e) {
      Logger.log('Folder ID tidak valid: ' + folderId);
    }
  }
  return DriveApp.getRootFolder();
}

function getPendaftaranFolder() {
  return getFolderById(CONFIG.FOLDER_BUKTI_PENDAFTARAN);
}

function getWawancaraFolder() {
  return getFolderById(CONFIG.FOLDER_BUKTI_WAWANCARA);
}

function getColumnIndex(sheet, headerName, headerRow) {
  if (!sheet || !headerName) return -1;
  try {
    const lastCol = sheet.getLastColumn();
    if (lastCol === 0) return -1;
    const headers = sheet.getRange(headerRow, 1, 1, lastCol).getValues()[0];
    const target = String(headerName).toLowerCase().trim();
    for (let i = 0; i < headers.length; i++) {
      if (headers[i] == null) continue;
      if (String(headers[i]).toLowerCase().trim() === target) return i + 1;
    }
  } catch (e) {
    Logger.log('Error getColumnIndex: ' + e.message);
  }
  return -1;
}

function getValueByHeader(sheet, row, headerName, headerRow) {
  if (!sheet || !headerName || row < 1) return '';
  const colIndex = getColumnIndex(sheet, headerName, headerRow);
  if (colIndex > 0) {
    try {
      return sheet.getRange(row, colIndex).getValue();
    } catch (e) {
      return '';
    }
  }
  return '';
}

function findRowByValue(sheet, headerName, searchValue, headerRow) {
  if (!sheet || !headerName || !searchValue) return -1;
  const colIndex = getColumnIndex(sheet, headerName, headerRow);
  if (colIndex < 1) return -1;

  const lastRow = sheet.getLastRow();
  if (lastRow < CONFIG.FIRST_DATA_ROW) return -1;
  const values = sheet.getRange(CONFIG.FIRST_DATA_ROW, colIndex, lastRow - CONFIG.HEADER_ROW, 1).getValues();

  const target = String(searchValue).toLowerCase().trim();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]).toLowerCase().trim() === target) {
      return CONFIG.FIRST_DATA_ROW + i;
    }
  }
  return -1;
}

/**
 * Membuang file PDF lama di Google Drive ke Sampah berdasarkan File ID atau URL.
 */
function trashFileByIdOrUrl_(fileId, fileUrl, excludeFileId) {
  let targetId = (fileId || "").toString().trim();
  if (!targetId && fileUrl) {
    const match = String(fileUrl).match(/\/d\/([a-zA-Z0-9_-]+)|[?&]id=([a-zA-Z0-9_-]+)/);
    if (match) targetId = match[1] || match[2] || "";
  }
  if (!targetId || targetId === excludeFileId) return;

  try {
    const oldFile = DriveApp.getFileById(targetId);
    if (!oldFile.isTrashed()) {
      oldFile.setTrashed(true);
      Logger.log('🗑️ File PDF lama dihapus ke Sampah: ' + oldFile.getName() + ' (' + targetId + ')');
    }
  } catch (e) {
    Logger.log('Info hapus file lama (' + targetId + '): ' + e.message);
  }
}

// ============================================================================
// PEMBUATAN & PENCARIAN PDF BUKTI PENDAFTARAN & WAWANCARA
// ============================================================================
function escapeRegexForReplaceText(tag) {
  return tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function generatePdfFromTemplate(templateId, folderId, outputFileName, replacementsMap) {
  const folder = DriveApp.getFolderById(folderId);
  const templateFile = DriveApp.getFileById(templateId);
  const tempDocFile = templateFile.makeCopy("TEMP_" + outputFileName, folder);
  const tempDocId = tempDocFile.getId();

  try {
    const doc = DocumentApp.openById(tempDocId);
    const body = doc.getBody();
    const header = doc.getHeader();
    const footer = doc.getFooter();

    Object.keys(replacementsMap).forEach(function (tag) {
      const pattern = escapeRegexForReplaceText(tag);
      const val = (replacementsMap[tag] !== undefined && replacementsMap[tag] !== null)
        ? replacementsMap[tag].toString()
        : "";
      body.replaceText(pattern, val);
      if (header) header.replaceText(pattern, val);
      if (footer) footer.replaceText(pattern, val);
    });

    doc.saveAndClose();

    const pdfName = outputFileName + ".pdf";
    try {
      const oldFiles = folder.getFilesByName(pdfName);
      while (oldFiles.hasNext()) {
        oldFiles.next().setTrashed(true);
      }
    } catch (cleanErr) {}

    const pdfBlob = DriveApp.getFileById(tempDocId).getAs(MimeType.PDF);
    pdfBlob.setName(pdfName);
    const pdfFile = folder.createFile(pdfBlob);

    try {
      pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (permErr) {}

    return {
      fileId: pdfFile.getId(),
      fileUrl: pdfFile.getUrl(),
      fileName: outputFileName
    };
  } finally {
    try {
      DriveApp.getFileById(tempDocId).setTrashed(true);
    } catch (trashErr) {}
  }
}

function buildPendaftaranPdf(savedRow, fallbackData, urutNumber) {
  const { tahun1, tahun2 } = getTahunAjaranInfo();
  const seqStr = (savedRow[4] || formatSeqThreeDigits(urutNumber)).toString().trim();
  const kodeJur = (savedRow[36] || getKodeJurusan(fallbackData.pilihanJurusan1)).toString().trim();
  const regNo = (savedRow[38] || (seqStr + "/" + kodeJur)).toString().trim();
  const namaLengkap = (savedRow[6] || fallbackData.nama || "").toString().trim().toUpperCase();

  const tglLahirText = (savedRow[10] || "").toString().trim() ||
    (savedRow[9] instanceof Date ? formatTanggalIndonesia(savedRow[9]) : formatTanggalIndonesia(fallbackData.tanggalLahir));
  const tglDaftarText = (savedRow[35] || "").toString().trim() ||
    (savedRow[3] instanceof Date ? formatTanggalIndonesia(savedRow[3]) : formatTanggalIndonesia(new Date()));

  const desaClean = (savedRow[16] || fallbackData.desa || "").toString().trim();
  const rtClean = (savedRow[13] || fallbackData.rT || "").toString().trim();
  const rwClean = (savedRow[14] || fallbackData.rW || "").toString().trim();
  const kecClean = (savedRow[17] || fallbackData.kecamatan || "").toString().trim();
  const kabClean = (savedRow[18] || fallbackData.kabupatenKota || "").toString().trim();
  const noHpSiswa = (savedRow[22] || fallbackData.teleponSiswa || "").toString().replace(/^'/, '').trim();
  const namaOrtu = (savedRow[27] || fallbackData.namaOrtuWali || "").toString().trim();
  const noHpOrtu = (savedRow[28] || fallbackData.teleponOrtuWali || "").toString().replace(/^'/, '').trim();
  const asalSekolah = (savedRow[21] || fallbackData.asalSekolah || "").toString().trim();
  const tahunLulus = (savedRow[23] || fallbackData.tahunLulus || "").toString().trim();
  const pil1 = (savedRow[24] || fallbackData.pilihanJurusan1 || "").toString().trim();
  const pil2 = (savedRow[25] || fallbackData.pilihanJurusan2 || "").toString().trim();
  const petugas = (savedRow[29] || fallbackData.petugasPendaftaran || "-").toString().trim() || "-";

  const t1Cell = (savedRow[39] || "").toString().trim();
  const t2Cell = (savedRow[40] || "").toString().trim();
  const tahun1Final = (t1Cell && t1Cell !== "1905") ? t1Cell : tahun1;
  const tahun2Final = (t2Cell && t2Cell !== "1905") ? t2Cell : tahun2;

  const replacements = {
    "<<NP>>": regNo,
    "<<Tahun 1>>": tahun1Final,
    "<<Tahun 2>>": tahun2Final,
    "<<Nama Lengkap>>": namaLengkap,
    "<<Tempat Lahir>>": (savedRow[8] || fallbackData.tempatLahir || "").toString().trim(),
    "<<Tanggal Lahir>>": tglLahirText,
    "<<Jenis Kelamin>>": (savedRow[7] || fallbackData.jenisKelamin || "").toString().trim(),
    "<<Agama>>": (savedRow[11] || fallbackData.agama || "").toString().trim(),
    "<< Desa/Kelurahan>>": desaClean,
    "<<Desa/Kelurahan>>": desaClean,
    "<<RT>>": rtClean,
    "<<RW>>": rwClean,
    "<<Kecamatan>>": kecClean,
    "<<Kabupaten/Kota>>": kabClean,
    "<<No. HP/WA>>": noHpSiswa,
    "<<Nama Orangtua/Wali>>": namaOrtu,
    "<<No. HP/WA Orangtua/Wali>>": noHpOrtu,
    "<<Asal Sekolah/SMP/MTs/Sederajat>>": asalSekolah,
    "<<Tahun Lulus>>": tahunLulus,
    "<<Pilihan Jurusan ke 1>>": pil1,
    "<<Pilihan Jurusan ke 2>>": pil2,
    "<<Petugas Pendaftaran>>": petugas,
    "<<tgl-daftar>>": tglDaftarText
  };

  const fileName = namaLengkap + " - " + regNo;
  return generatePdfFromTemplate(
    TEMPLATE_PENDAFTARAN_ID,
    FOLDER_BUKTI_PENDAFTARAN,
    fileName,
    replacements
  );
}

function buildWawancaraPdf(savedRow, fallbackData, studentMatched, nowDate) {
  const { tahun1 } = getTahunAjaranInfo();
  const regNoFull = (savedRow[76] || (studentMatched ? studentMatched.nomorPendaftaran : savedRow[1])).toString().trim();
  const namaSiswa = (savedRow[56] || (studentMatched ? studentMatched.nama : "")).toString().trim().toUpperCase();

  const tglWawancara = (savedRow[74] || formatTanggalIndonesia(nowDate)).toString().trim();
  const batasReg = (savedRow[75] || formatTanggalIndonesia(new Date(nowDate.getTime() + 6 * 24 * 60 * 60 * 1000))).toString().trim();

  const tempatLahir = (savedRow[58] || (studentMatched ? studentMatched.tempatLahir : "")).toString().trim();
  const tglLahir = (savedRow[60] || savedRow[59] || (studentMatched ? studentMatched.tanggalLahir : "")).toString().trim();
  const jenisKelamin = (savedRow[57] || (studentMatched ? studentMatched.jenisKelamin : "")).toString().trim();
  const agama = (savedRow[61] || savedRow[5] || (studentMatched ? studentMatched.agama : "")).toString().trim();
  const alamat = (savedRow[62] || (studentMatched ? studentMatched.alamat : "")).toString().trim();
  const rt = (savedRow[63] || (studentMatched ? studentMatched.rT : "")).toString().trim();
  const rw = (savedRow[64] || (studentMatched ? studentMatched.rW : "")).toString().trim();
  const desa = (savedRow[65] || (studentMatched ? studentMatched.desa : "")).toString().trim();
  const kecamatan = (savedRow[66] || (studentMatched ? studentMatched.kecamatan : "")).toString().trim();
  const kabKota = (savedRow[67] || (studentMatched ? studentMatched.kabupatenKota : "")).toString().trim();
  const prov = (savedRow[68] || (studentMatched ? studentMatched.provinsi : "")).toString().trim();
  const smp = (savedRow[69] || (studentMatched ? studentMatched.asalSekolah : "")).toString().trim();
  const noHpSiswa = (savedRow[70] || (studentMatched ? studentMatched.teleponSiswa : "")).toString().replace(/^'/, '').trim();
  const lulusan = (savedRow[71] || (studentMatched ? studentMatched.tahunLulus : "")).toString().trim();
  const pil1 = (savedRow[72] || (studentMatched ? studentMatched.pilihanJurusan1 : "")).toString().trim();
  const pil2 = (savedRow[73] || (studentMatched ? studentMatched.pilihanJurusan2 : "")).toString().trim();

  const nisn = (savedRow[2] || fallbackData.nisn || "-").toString().replace(/^'/, '').trim();
  const nik = (savedRow[3] || fallbackData.nik || "-").toString().replace(/^'/, '').trim();
  const kewarganegaraan = (savedRow[6] || fallbackData.kewarganegaraan || "").toString().trim();
  const berkebutuhanKhusus = (savedRow[7] || fallbackData.berkebutuhanKhusus || "").toString().trim();
  const tempatTinggal = (savedRow[8] || fallbackData.tempatTinggal || "").toString().trim();
  const moda = (savedRow[9] || fallbackData.modaTransportasi || "").toString().trim();
  const anakKe = (savedRow[11] || fallbackData.anakKe || "").toString().trim();
  const penerimaKPS = (savedRow[12] || fallbackData.penerimaKPS || "").toString().trim();
  const penerimaKIP = (savedRow[14] || fallbackData.penerimaKIP || "").toString().trim();
  const namaKIP = (savedRow[16] || fallbackData.namaKIP || "-").toString().trim() || "-";

  const keberadaanAyah = (savedRow[18] || fallbackData.keberadaanAyah || "").toString().trim();
  const namaAyah = (savedRow[19] || fallbackData.namaAyah || "").toString().trim();
  const pendidikanAyah = (savedRow[22] || fallbackData.pendidikanAyah || "").toString().trim();
  const pekerjaanAyah = (savedRow[23] || fallbackData.pekerjaanAyah || "").toString().trim();
  const penghasilanAyah = (savedRow[24] || fallbackData.penghasilanAyah || "").toString().trim();

  const keberadaanIbu = (savedRow[26] || fallbackData.keberadaanIbu || "").toString().trim();
  const namaIbu = (savedRow[27] || fallbackData.namaIbu || "").toString().trim();
  const pendidikanIbu = (savedRow[30] || fallbackData.pendidikanIbu || "").toString().trim();
  const pekerjaanIbu = (savedRow[31] || fallbackData.pekerjaanIbu || "").toString().trim();
  const penghasilanIbu = (savedRow[32] || fallbackData.penghasilanIbu || "").toString().trim();

  const noHpOrtuWali = (savedRow[40] || fallbackData.teleponOrtuWali || "").toString().replace(/^'/, '').trim();
  const jarakSekolah = (savedRow[45] || fallbackData.jarakSekolah || "").toString().trim();
  const waktuTempuh = (savedRow[47] || fallbackData.waktuTempuh || "").toString().trim();
  const jumlahSaudara = (savedRow[48] || fallbackData.jumlahSaudara || "0").toString().trim();
  const motivasi = (savedRow[49] || fallbackData.motivasiSekolah || "").toString().trim();
  const sumberPembiayaan = (savedRow[51] || fallbackData.sumberPembiayaan || "").toString().trim();
  const penerimaKKS = (savedRow[52] || fallbackData.penerimaKKS || "").toString().trim();
  const petugasWawancara = (savedRow[53] || fallbackData.petugasWawancara || "-").toString().trim() || "-";
  const butaWarna = (savedRow[54] || fallbackData.butaWarna || "").toString().trim();

  const t1Cell = (savedRow[55] || "").toString().trim();
  const tahun1Final = (t1Cell && t1Cell !== "1905") ? t1Cell : tahun1;

  const replacements = {
    "<<No Pend>>": regNoFull,
    "<<Nama>>": namaSiswa,
    "<<KELAMIN>>": jenisKelamin,
    "<<TL>>": tempatLahir,
    "<<tang lah>>": tglLahir,
    "<<NIK>>": nik,
    "<<Tempat Tinggal>>": tempatTinggal,
    "<<alamat>>": alamat,
    "<<desa>>": desa,
    "<<RT>>": rt,
    "<<RW>>": rw,
    "<<Kecamatan>>": kecamatan,
    "<<Kab/Kota>>": kabKota,
    "<<Prov>>": prov,
    "<<smp>>": smp,
    "<<LULUSAN>>": lulusan,
    "<<NISN>>": nisn,
    "<<Agama>>": agama,
    "<<Kewarga Negaraan>>": kewarganegaraan,
    "<<no hp>>": noHpSiswa,
    "<<Nama Ayah Kandung>>": namaAyah,
    "<<Keberadaan Ayah>>": keberadaanAyah,
    "<<Pekerjaan Ayah>>": pekerjaanAyah,
    "<<Penghasilan Ayah>>": penghasilanAyah,
    "<<Pendidikan Ayah>>": pendidikanAyah,
    "<<Nama Ibu Kandung>>": namaIbu,
    "<<Keberadaan Ibu>>": keberadaanIbu,
    "<<Pekerjaan ibu>>": pekerjaanIbu,
    "<<Penghasilan bulanan ibu>>": penghasilanIbu,
    "<<Pendidikan ibu>>": pendidikanIbu,
    "<<Anak keberapa>>": anakKe,
    "<<Jumlah Saudara Kandung>>": jumlahSaudara,
    "<<Sumber Pembiayaan>>": sumberPembiayaan,
    "<<No. HP/WA Orantua/Wali>>": noHpOrtuWali,
    "<<No. HP/WA Orangtua/Wali>>": noHpOrtuWali,
    "<<KKS>>": penerimaKKS,
    "<<KPS/PKH>>": penerimaKPS,
    "<<KIP>>": penerimaKIP,
    "<<Nama KIP>>": namaKIP,
    "<<PIL1>>": pil1,
    "<<PIL2>>": pil2,
    "<<Berkebutuhan Khusus>>": berkebutuhanKhusus,
    "<<Buta Warna>>": butaWarna,
    "<<KM Per>>": jarakSekolah,
    "<<Waktu Tempuh>>": waktuTempuh,
    "<<Moda>>": moda,
    "<<Motivasi>>": motivasi,
    "<<TANGGAL>>": tglWawancara,
    "<<Petugas Wawancara>>": petugasWawancara,
    "<<BATAS REG>>": batasReg,
    "<<TAHUN 1>>": tahun1Final
  };

  const fileName = namaSiswa + " - " + regNoFull;
  return generatePdfFromTemplate(
    TEMPLATE_WAWANCARA_ID,
    FOLDER_BUKTI_WAWANCARA,
    fileName,
    replacements
  );
}

/**
 * Regenerate 1 baris PENDAFTARAN, hapus file lama di Drive jika ada, dan update kolom AP-AS.
 */
function regeneratePdfPendaftaranRow_(sheet, rowNum, statusPrefix) {
  const maxCol = Math.max(sheet.getLastColumn(), 45);
  const row = sheet.getRange(rowNum, 1, 1, maxCol).getValues()[0];
  const oldFileId = (row[41] || "").toString().trim();
  const oldFileUrl = (row[42] || "").toString().trim();

  // Jika data baris dikosongkan user, hapus PDF lama dan bersihkan kolom AP-AS
  if (!row[3] || !row[6] || String(row[6]).trim() === "") {
    trashFileByIdOrUrl_(oldFileId, oldFileUrl, "");
    sheet.getRange(rowNum, 42, 1, 4).clearContent();
    return null;
  }

  const urutNumber = parseInt(row[5], 10) || extractRegSequenceInt(row[4]) || (rowNum - 1);
  const pdfInfo = buildPendaftaranPdf(row, {}, urutNumber);

  // Hapus file PDF lama dari Drive jika ID-nya berbeda
  trashFileByIdOrUrl_(oldFileId, oldFileUrl, pdfInfo.fileId);

  const safeLabel = pdfInfo.fileName.replace(/"/g, '');
  const prefix = statusPrefix || "PDF auto-updated at ";
  sheet.getRange(rowNum, 42, 1, 4).setValues([[
    pdfInfo.fileId,
    pdfInfo.fileUrl,
    '=HYPERLINK("' + pdfInfo.fileUrl + '";"' + safeLabel + '")',
    prefix + new Date().toLocaleString('id-ID')
  ]]);

  return pdfInfo;
}

/**
 * Regenerate 1 baris WAWANCARA, hapus file lama di Drive jika ada, dan update kolom BZ-CC.
 */
function regeneratePdfWawancaraRow_(sheet, rowNum, statusPrefix) {
  const maxCol = Math.max(sheet.getLastColumn(), 81);
  const row = sheet.getRange(rowNum, 1, 1, maxCol).getValues()[0];
  const oldFileId = (row[77] || "").toString().trim();
  const oldFileUrl = (row[78] || "").toString().trim();

  // Jika data baris dikosongkan user, hapus PDF lama dan bersihkan kolom BZ-CC
  if (!row[0] || !row[56] || String(row[56]).trim() === "") {
    trashFileByIdOrUrl_(oldFileId, oldFileUrl, "");
    sheet.getRange(rowNum, 78, 1, 4).clearContent();
    return null;
  }

  const nowDate = row[0] instanceof Date ? row[0] : new Date();
  const pdfInfo = buildWawancaraPdf(row, {}, null, nowDate);

  // Hapus file PDF lama dari Drive jika ID-nya berbeda
  trashFileByIdOrUrl_(oldFileId, oldFileUrl, pdfInfo.fileId);

  const safeLabel = pdfInfo.fileName.replace(/"/g, '');
  const prefix = statusPrefix || "PDF auto-updated at ";
  sheet.getRange(rowNum, 78, 1, 4).setValues([[
    pdfInfo.fileId,
    pdfInfo.fileUrl,
    '=HYPERLINK("' + pdfInfo.fileUrl + '";"' + safeLabel + '")',
    prefix + new Date().toLocaleString('id-ID')
  ]]);

  return pdfInfo;
}

// Helper berbasis Header Mapping (untuk Generate Manual)
function processTemplate(templateId, tagMap, dataRow, sheet, headerRow) {
  if (!templateId || templateId.indexOf('PASTE_ID') >= 0) {
    throw new Error('Template ID belum di-setting!');
  }

  const lastCol = sheet.getLastColumn();
  const headers = sheet.getRange(headerRow, 1, 1, lastCol).getValues()[0];
  const rowData = sheet.getRange(dataRow, 1, 1, lastCol).getValues()[0];

  const headerIndexMap = {};
  for (let i = 0; i < headers.length; i++) {
    if (headers[i] != null) {
      headerIndexMap[String(headers[i]).toLowerCase().trim()] = i;
    }
  }

  const rowValues = {};
  for (const tag in tagMap) {
    const colKey = String(tagMap[tag]).toLowerCase().trim();
    const idx = headerIndexMap[colKey];
    let val = idx !== undefined ? rowData[idx] : '';
    if (val instanceof Date) val = formatDateIndonesian(val);
    if (val == null || val === '') val = '-';
    rowValues[tag] = String(val);
  }

  const templateFile = DriveApp.getFileById(templateId);
  const copyFile = templateFile.makeCopy('TEMP_' + new Date().getTime());
  const copyId = copyFile.getId();
  const doc = DocumentApp.openById(copyId);
  const body = doc.getBody();
  const header = doc.getHeader();
  const footer = doc.getFooter();

  for (const tag in tagMap) {
    const pattern = escapeRegexForReplaceText(tag);
    body.replaceText(pattern, rowValues[tag]);
    if (header) header.replaceText(pattern, rowValues[tag]);
    if (footer) footer.replaceText(pattern, rowValues[tag]);
  }

  doc.saveAndClose();
  return copyId;
}

function convertToPdf(docId, fileName, folder) {
  const pdfName = fileName + '.pdf';
  try {
    const files = folder.getFilesByName(pdfName);
    while (files.hasNext()) {
      const existingFile = files.next();
      existingFile.setTrashed(true);
      Logger.log('File PDF lama dihapus: ' + pdfName);
    }
  } catch (e) {
    Logger.log('Tidak ada file lama: ' + pdfName);
  }

  try {
    const doc = DriveApp.getFileById(docId);
    const pdfBlob = doc.getAs('application/pdf');
    pdfBlob.setName(pdfName);
    const pdfFile = folder.createFile(pdfBlob);

    try {
      pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (permErr) {}

    return pdfFile;
  } finally {
    try {
      DriveApp.getFileById(docId).setTrashed(true);
    } catch (trashErr) {}
  }
}

function cariFilePdfDiFolder(folderId, regNo, namaSiswa) {
  if (!folderId) return null;
  try {
    const folder = DriveApp.getFolderById(folderId);
    const files = folder.getFiles();
    const regLower = (regNo || "").toString().trim().toLowerCase();
    const altDash = regLower.replace(/\//g, '-');
    const altUnderscore = regLower.replace(/\//g, '_');
    const seqInt = extractRegSequenceInt(regNo);
    const seqPadded = seqInt !== null ? formatSeqThreeDigits(seqInt) : "";
    const namaLower = (namaSiswa || "").toString().trim().toLowerCase();

    if (!namaLower || namaLower.length < 3) return null;

    let bestFile = null;
    let bestScore = 0;
    let latestTime = 0;

    while (files.hasNext()) {
      const file = files.next();
      if (file.isTrashed()) continue;

      const fileName = file.getName().toLowerCase();
      if (fileName.indexOf("temp_") === 0) continue;
      if (fileName.indexOf(namaLower) === -1) continue;

      const matchExactReg =
        (regLower && fileName.indexOf(regLower) !== -1) ||
        (altDash && fileName.indexOf(altDash) !== -1) ||
        (altUnderscore && fileName.indexOf(altUnderscore) !== -1);
      const matchSeqReg =
        seqPadded &&
        new RegExp("(^|[^0-9])" + seqPadded + "([^0-9]|$)").test(fileName);

      // Wajib cocok nomor pendaftaran/urutan jika regNo tersedia agar file nomor lama tidak terpakai
      let score = 0;
      if (matchExactReg) score = 3;
      else if (matchSeqReg) score = 2;
      else if (!regLower) score = 1;

      if (score === 0) continue;

      const updated = file.getLastUpdated().getTime();
      if (score > bestScore || (score === bestScore && updated >= latestTime)) {
        bestScore = score;
        latestTime = updated;
        bestFile = file;
      }
    }
    return bestFile;
  } catch (e) {
    return null;
  }
}

function resolveAutocratPdfUrl(rowValues, urlColZeroIdx, folderId, regNo, namaSiswa) {
  if (rowValues && rowValues[urlColZeroIdx]) {
    const directUrl = rowValues[urlColZeroIdx].toString().trim();
    if (directUrl.indexOf("http") === 0) {
      return directUrl;
    }
  }

  const bestFile = cariFilePdfDiFolder(folderId, regNo, namaSiswa);
  if (bestFile) {
    try {
      bestFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (permErr) {}
    return bestFile.getUrl();
  }

  return "";
}

// ============================================================================
// ENDPOINT WEB APP (doGet & doPost)
// ============================================================================
function doGet(e) {
  const action = e && e.parameter ? e.parameter.action : '';
  if (action === 'list') return getRegistrations();
  if (action === 'list_wawancara') return getWawancaraList();
  if (action === 'list_afirmasi') return getStatusSheetList(SHEET_AFIRMASI);
  if (action === 'list_du') return getStatusSheetList(SHEET_DU);
  if (action === 'list_mundur') return getStatusSheetList(SHEET_MUNDUR);
  if (action === 'lookup') return handleLookup(e.parameter.q || '');
  return responseSuccess({
    status: 'SPMB Backend Active (Instant PDF Mode)',
    ...getTahunAjaranInfo()
  });
}

function doPost(e) {
  try {
    const requestData = JSON.parse(e.postData.contents);
    const action = requestData.action;
    const payload = requestData.payload;

    if (action === 'register') return handleRegistration(payload);
    if (action === 'list') return getRegistrations();
    if (action === 'wawancara') return handleWawancara(payload);
    if (action === 'list_wawancara') return getWawancaraList();
    if (action === 'list_afirmasi') return getStatusSheetList(SHEET_AFIRMASI);
    if (action === 'list_du') return getStatusSheetList(SHEET_DU);
    if (action === 'list_mundur') return getStatusSheetList(SHEET_MUNDUR);
    if (action === 'add_status_sheet') return handleAddToStatusSheet(payload);
    if (action === 'lookup') return handleLookup(payload && payload.query ? payload.query : '');

    return responseSuccess({ message: 'Action not found' });
  } catch (err) {
    return responseError(err.toString());
  }
}

function handleRegistration(data) {
  const lock = LockService.getScriptLock();
  lock.tryLock(25000);

  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEET_PENDAFTARAN);
    if (!sheet) throw new Error("Sheet PENDAFTARAN tidak ditemukan.");

    const targetRow = findNextEmptyRowByCol(sheet, 4);
    const urutNumber = targetRow - 1;
    const seqStr = formatSeqThreeDigits(urutNumber);
    const kodeJurusan = getKodeJurusan(data.pilihanJurusan1);
    const regNo = seqStr + "/" + kodeJurusan;
    const jadwal = getJadwalKonfigurasi(urutNumber);

    const namaKapital = (data.nama || "").toString().trim().toUpperCase();
    const noHpSiswa = (data.teleponSiswa || data.telepon || "").toString().trim();
    const noHpOrtu = (data.teleponOrtuWali || "").toString().trim();
    const alamatAman = (data.alamat || "").toString().trim() || "-";
    const petugas = (data.petugasPendaftaran || "").toString().trim() || "-";

    sheet.getRange(targetRow, 4).setValue(new Date()); // D: Timestamp
    sheet.getRange(targetRow, 7, 1, 4).setValues([[
      namaKapital,              // G: Nama Lengkap
      data.jenisKelamin || "",  // H: Jenis Kelamin
      data.tempatLahir || "",   // I: Tempat Lahir
      data.tanggalLahir || ""   // J: Tanggal Lahir
    ]]);
    sheet.getRange(targetRow, 12, 1, 20).setValues([[
      data.agama || "",                                 // L: Agama
      alamatAman,                                       // M: Alamat
      data.rT || "",                                    // N: RT
      data.rW || "",                                    // O: RW
      data.namaDusun || "",                             // P: Nama Dusun
      data.desa || "",                                  // Q: Desa/Kelurahan
      data.kecamatan || "",                             // R: Kecamatan
      data.kabupatenKota || "",                         // S: Kabupaten/Kota
      data.provinsi || "",                              // T: Provinsi
      data.email || "-",                                // U: Alamat Email
      data.asalSekolah || "",                           // V: Asal Sekolah
      noHpSiswa ? "'" + noHpSiswa : "",                 // W: No. HP/WA Siswa
      data.tahunLulus || "",                            // X: Tahun Lulus
      data.pilihanJurusan1 || "",                       // Y: Pilihan Jurusan ke 1
      data.pilihanJurusan2 || "",                       // Z: Pilihan Jurusan ke 2
      data.sumberInformasi || "",                       // AA: Sumber Informasi
      data.namaOrtuWali || "",                          // AB: Nama Orangtua/Wali Murid
      noHpOrtu ? "'" + noHpOrtu : "",                   // AC: No. HP/WA Orangtua/Wali Murid
      petugas,                                          // AD: Petugas Pendaftaran
      data.kodeReferensi || ""                          // AE: KODE REFERENSI
    ]]);

    SpreadsheetApp.flush();

    const savedRow = sheet.getRange(targetRow, 1, 1, sheet.getLastColumn()).getValues()[0];
    const regNoFinal = (savedRow[38] || regNo).toString().trim();

    let pdfUrl = "";
    try {
      const pdfInfo = buildPendaftaranPdf(savedRow, data, urutNumber);
      pdfUrl = pdfInfo.fileUrl;
      const safeLabel = pdfInfo.fileName.replace(/"/g, '');
      sheet.getRange(targetRow, 42, 1, 4).setValues([[
        pdfInfo.fileId,
        pdfInfo.fileUrl,
        '=HYPERLINK("' + pdfInfo.fileUrl + '";"' + safeLabel + '")',
        'PDF created automatically via Web App at ' + new Date().toLocaleString('id-ID')
      ]]);
      SpreadsheetApp.flush();
    } catch (pdfErr) {
      sheet.getRange(targetRow, 45).setValue('PDF generation error: ' + pdfErr.toString());
    }

    return responseSuccess({
      nomorPendaftaran: regNoFinal,
      jadwalSeleksi: jadwal,
      pdfUrl: pdfUrl
    });
  } finally {
    lock.releaseLock();
  }
}

function findStudentByQuery(ss, queryInput) {
  const regSheet = ss.getSheetByName(SHEET_PENDAFTARAN);
  if (!regSheet || regSheet.getLastRow() <= 1) return null;

  const q = (queryInput || "").toString().trim();
  if (!q) return null;
  const qLower = q.toLowerCase();

  const isRegPattern = /^(\d+|\d+\s*[\/\-_]\s*[a-z0-9]+|spmb-\d{4}-\d+)$/i.test(q);
  const targetSeqInt = isRegPattern ? extractRegSequenceInt(q) : null;
  const slashPart = isRegPattern && qLower.indexOf("/") !== -1
    ? qLower.split("/")[1].trim()
    : "";

  const rows = regSheet.getDataRange().getValues();

  for (let i = rows.length - 1; i >= 1; i--) {
    if (!rows[i][3]) continue;

    const seqCell = (rows[i][4] || "").toString().trim();
    const regNoCell = (rows[i][38] || "").toString().trim() ||
      (seqCell ? seqCell + "/" + getKodeJurusan(rows[i][24]) : "");
    const regNoLower = regNoCell.toLowerCase();
    const namaCell = (rows[i][6] || "").toString().trim();

    let matchReg = regNoLower === qLower || seqCell.toLowerCase() === qLower;
    if (!matchReg && targetSeqInt !== null) {
      const cellSeqInt = extractRegSequenceInt(regNoCell) || extractRegSequenceInt(seqCell);
      if (cellSeqInt !== null && cellSeqInt === targetSeqInt) {
        if (!slashPart || regNoLower.indexOf(slashPart) !== -1) {
          matchReg = true;
        }
      }
    }

    const matchNama =
      !isRegPattern &&
      q.length >= 3 &&
      namaCell.toLowerCase().indexOf(qLower) !== -1;

    if (matchReg || matchNama) {
      const tglLahirText = (rows[i][10] || "").toString().trim();
      const tglLahirRaw = rows[i][9];
      const tglLahirClean = tglLahirText ||
        (tglLahirRaw instanceof Date ? formatTanggalIndonesia(tglLahirRaw) : (tglLahirRaw || "").toString());

      const urutInt = parseInt(rows[i][5], 10) || extractRegSequenceInt(seqCell) || 1;
      const pdfPendaftaranUrl = resolveAutocratPdfUrl(
        rows[i],
        42,
        FOLDER_BUKTI_PENDAFTARAN,
        regNoCell,
        namaCell
      );

      return {
        noUrut: seqCell || formatSeqThreeDigits(urutInt),
        nomorPendaftaran: regNoCell,
        nama: namaCell,
        jenisKelamin: (rows[i][7] || "").toString(),
        tempatLahir: (rows[i][8] || "").toString(),
        tanggalLahir: tglLahirClean,
        agama: (rows[i][11] || "").toString(),
        alamat: (rows[i][12] || "").toString(),
        rT: (rows[i][13] || "").toString(),
        rW: (rows[i][14] || "").toString(),
        namaDusun: (rows[i][15] || "").toString(),
        desa: (rows[i][16] || "").toString(),
        kecamatan: (rows[i][17] || "").toString(),
        kabupatenKota: (rows[i][18] || "").toString(),
        provinsi: (rows[i][19] || "").toString(),
        email: (rows[i][20] || "").toString(),
        asalSekolah: (rows[i][21] || "").toString(),
        teleponSiswa: (rows[i][22] || "").toString().replace(/^'/, ''),
        tahunLulus: (rows[i][23] || "").toString(),
        pilihanJurusan1: (rows[i][24] || "").toString(),
        pilihanJurusan2: (rows[i][25] || "").toString(),
        sumberInformasi: (rows[i][26] || "").toString(),
        namaOrtuWali: (rows[i][27] || "").toString(),
        teleponOrtuWali: (rows[i][28] || "").toString().replace(/^'/, ''),
        petugasPendaftaran: (rows[i][29] || "").toString(),
        jadwalSeleksi: getJadwalKonfigurasi(urutInt),
        pdfUrl: pdfPendaftaranUrl
      };
    }
  }
  return null;
}

function checkWawancaraByRegNo(ss, regNoTarget, namaSiswa) {
  const sheet = ss.getSheetByName(SHEET_WAWANCARA);
  if (!sheet || sheet.getLastRow() <= 1 || !regNoTarget) return null;

  const rows = sheet.getDataRange().getValues();
  const targetSeqInt = extractRegSequenceInt(regNoTarget);

  for (let i = rows.length - 1; i >= 1; i--) {
    if (!rows[i][0]) continue;

    const cellB = (rows[i][1] || "").toString().trim();
    const cellBY = (rows[i][76] || "").toString().trim();
    const cellSeqInt = extractRegSequenceInt(cellB) || extractRegSequenceInt(cellBY);

    const matchExact =
      cellBY.toLowerCase() === regNoTarget.toLowerCase() ||
      cellB.toLowerCase() === regNoTarget.toLowerCase();
    const matchSeq =
      targetSeqInt !== null && cellSeqInt !== null && targetSeqInt === cellSeqInt;

    if (matchExact || matchSeq) {
      const tglWawancara = (rows[i][74] || "").toString().trim() ||
        (rows[i][0] instanceof Date ? formatTanggalIndonesia(rows[i][0]) : "");

      const pdfWawancaraUrl = resolveAutocratPdfUrl(
        rows[i],
        78,
        FOLDER_BUKTI_WAWANCARA,
        cellBY || regNoTarget,
        (rows[i][56] || namaSiswa || "").toString()
      );

      return {
        tanggalWawancara: tglWawancara,
        batasRegistrasi: (rows[i][75] || "").toString().trim(),
        petugasWawancara: (rows[i][53] || "").toString(),
        pdfWawancaraUrl: pdfWawancaraUrl
      };
    }
  }
  return null;
}

function handleLookup(query) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const student = findStudentByQuery(ss, query);
  if (!student) {
    return responseSuccess({
      found: false,
      message: 'Data calon peserta didik tidak ditemukan.'
    });
  }

  const wawancaraInfo = checkWawancaraByRegNo(
    ss,
    student.nomorPendaftaran,
    student.nama
  );

  return responseSuccess({
    found: true,
    student: student,
    sudahWawancara: Boolean(wawancaraInfo),
    wawancara: wawancaraInfo,
    pdfPendaftaranUrl: student.pdfUrl || "",
    pdfWawancaraUrl: wawancaraInfo ? wawancaraInfo.pdfWawancaraUrl : ""
  });
}

function handleWawancara(data) {
  const lock = LockService.getScriptLock();
  lock.tryLock(25000);

  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheetWawancara = ss.getSheetByName(SHEET_WAWANCARA);
    if (!sheetWawancara) throw new Error("Sheet WAWANCARA tidak ditemukan.");

    const noDaftarInput = (data.nomorPendaftaran || "").toString().trim();
    const studentMatched = findStudentByQuery(ss, noDaftarInput);

    const seqInt = studentMatched
      ? extractRegSequenceInt(studentMatched.noUrut || studentMatched.nomorPendaftaran)
      : extractRegSequenceInt(noDaftarInput);
    const seqThreeDigits = seqInt !== null ? formatSeqThreeDigits(seqInt) : noDaftarInput;

    const ekskulJoined = Array.isArray(data.ekstrakurikuler)
      ? data.ekstrakurikuler.join(", ")
      : (data.ekstrakurikuler || "");

    const now = new Date();
    const targetRow = findNextEmptyRowByCol(sheetWawancara, 1);

    const inputRowAtoBC = [
      now,                                                        // A: Timestamp
      seqThreeDigits,                                             // B: NOMOR PENDAFTARAN ("002")
      data.nisn ? "'" + data.nisn : "-",                          // C: NISN
      data.nik ? "'" + data.nik : "",                             // D: NIK
      data.noAktaLahir || "",                                     // E: No Registasi Akta Lahir
      studentMatched ? studentMatched.agama : (data.agama || ""), // F: Agama Siswa
      data.kewarganegaraan || "",                                 // G: Kewarga Negaraan
      data.berkebutuhanKhusus || "",                              // H: Berkebutuhan Khusus
      data.tempatTinggal || "",                                   // I: Tempat Tinggal
      data.modaTransportasi || "",                                // J: Moda Transportasi
      data.nomorKKS || "",                                        // K: Nomor KKS
      data.anakKe || "",                                          // L: Anak keberapa
      data.penerimaKPS || "",                                     // M: Penerima KPS/PKH
      data.nomorKPS || "",                                        // N: No. KPS/PKH
      data.penerimaKIP || "",                                     // O: Penerima KIP
      data.nomorKIP || "",                                        // P: Nomor KIP
      data.namaKIP || "",                                         // Q: Nama tertera di KIP
      data.terimaFisikKIP || "",                                  // R: Terima fisik Kartu (KIP)
      data.keberadaanAyah || "",                                  // S: Keberadaan Ayah
      data.namaAyah || "",                                        // T: Nama Ayah Kandung
      data.nikAyah ? "'" + data.nikAyah : "",                     // U: NIK Ayah
      data.tanggalLahirAyah || "",                                // V: Tanggal Lahir Ayah
      data.pendidikanAyah || "",                                  // W: Pendidikan Ayah
      data.pekerjaanAyah || "",                                   // X: Pekerjaan Ayah
      data.penghasilanAyah || "",                                 // Y: Penghasilan bulanan Ayah
      data.berkebutuhanKhususAyah || "",                          // Z: Berkebutuhan Khusus Ayah
      data.keberadaanIbu || "",                                   // AA: Keberadaan Ibu
      data.namaIbu || "",                                         // AB: Nama Ibu Kandung
      data.nikIbu ? "'" + data.nikIbu : "",                       // AC: NIK Ibu
      data.tanggalLahirIbu || "",                                 // AD: Tanggal Tahun Lahir Ibu
      data.pendidikanIbu || "",                                   // AE: Pendidikan Ibu
      data.pekerjaanIbu || "",                                    // AF: Pekerjaan Ibu
      data.penghasilanIbu || "",                                  // AG: Penghasilan bulanan Ibu
      data.berkebutuhanKhususIbu || "",                           // AH: Berkebutuhan Khusus Ibu
      data.namaWali || "",                                        // AI: Nama Wali
      data.nikWali ? "'" + data.nikWali : "",                     // AJ: NIK Wali
      data.tanggalLahirWali || "",                                // AK: Tanggal Lahir Wali
      data.pendidikanWali || "",                                  // AL: Pendidikan Wali
      data.pekerjaanWali || "",                                   // AM: Pekerjaan Wali
      data.penghasilanWali || "",                                 // AN: Penghasilan bulanan Wali
      data.teleponOrtuWali ? "'" + data.teleponOrtuWali : "",     // AO: No. HP/WA Orangtua/Wali
      data.email || "",                                           // AP: Alamat Email
      ekskulJoined,                                               // AQ: Jenis Ekstrakurikuler
      data.tinggiBadan || "",                                     // AR: Tinggi Badan (cm)
      data.beratBadan || "",                                      // AS: Berat Badan (kg)
      data.jarakSekolah || "",                                    // AT: Jarak tempat tinggal
      data.perkiraanJarakKm || "",                                // AU: Perkiraan Jarak (km)
      data.waktuTempuh || "",                                     // AV: Perkiraan Waktu Tempuh
      data.jumlahSaudara || "",                                   // AW: Jumlah Saudara Kandung
      data.motivasiSekolah || "",                                 // AX: Motivasi Sekolah
      data.nomorReferensi || "",                                  // AY: Nomor Referensi
      data.sumberPembiayaan || "",                                // AZ: Sumber Pembiayaan
      data.penerimaKKS || "",                                     // BA: Penerima KKS
      data.petugasWawancara || "-",                               // BB: Petugas Wawancara
      data.butaWarna || ""                                        // BC: Buta Warna
    ];

    sheetWawancara.getRange(targetRow, 1, 1, inputRowAtoBC.length).setValues([inputRowAtoBC]);
    SpreadsheetApp.flush();

    const savedRow = sheetWawancara.getRange(targetRow, 1, 1, sheetWawancara.getLastColumn()).getValues()[0];
    const regNoFull = (savedRow[76] || (studentMatched ? studentMatched.nomorPendaftaran : seqThreeDigits)).toString().trim();
    const namaSiswaMatched = (savedRow[56] || (studentMatched ? studentMatched.nama : "")).toString().trim();
    const tglWawancara = (savedRow[74] || formatTanggalIndonesia(now)).toString().trim();
    const batasReg = (savedRow[75] || formatTanggalIndonesia(new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000))).toString().trim();

    let pdfWawancaraUrl = "";
    try {
      const pdfInfo = buildWawancaraPdf(savedRow, data, studentMatched, now);
      pdfWawancaraUrl = pdfInfo.fileUrl;
      const safeLabel = pdfInfo.fileName.replace(/"/g, '');
      sheetWawancara.getRange(targetRow, 78, 1, 4).setValues([[
        pdfInfo.fileId,
        pdfInfo.fileUrl,
        '=HYPERLINK("' + pdfInfo.fileUrl + '";"' + safeLabel + '")',
        'PDF created automatically via Web App at ' + new Date().toLocaleString('id-ID')
      ]]);
      SpreadsheetApp.flush();
    } catch (pdfErr) {
      sheetWawancara.getRange(targetRow, 81).setValue('PDF generation error: ' + pdfErr.toString());
    }

    return responseSuccess({
      nomorPendaftaran: regNoFull,
      namaSiswa: namaSiswaMatched,
      studentData: studentMatched,
      tanggalWawancara: tglWawancara,
      batasRegistrasi: batasReg,
      pdfWawancaraUrl: pdfWawancaraUrl
    });
  } finally {
    lock.releaseLock();
  }
}

function getWawancaraList() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(SHEET_WAWANCARA);
  if (!sheet || sheet.getLastRow() <= 1) {
    return responseSuccess({ list: [] });
  }

  const data = sheet.getDataRange().getValues();
  const list = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row[0]) continue;

    const regFull = (row[76] || row[1] || "").toString().trim();
    const namaSiswa = (row[56] || "").toString().trim();

    list.push({
      id: i,
      timestamp: row[0],
      noUrut: (row[1] || "").toString().trim(),
      nomorPendaftaran: regFull,
      namaSiswa: namaSiswa,
      nisn: row[2],
      nik: row[3],
      kewarganegaraan: row[6],
      berkebutuhanKhusus: row[7],
      tempatTinggal: row[8],
      modaTransportasi: row[9],
      anakKe: row[11],
      penerimaKPS: row[12],
      penerimaKIP: row[14],
      namaKIP: row[16],
      keberadaanAyah: row[18],
      namaAyah: row[19],
      pendidikanAyah: row[22],
      pekerjaanAyah: row[23],
      penghasilanAyah: row[24],
      keberadaanIbu: row[26],
      namaIbu: row[27],
      pendidikanIbu: row[30],
      pekerjaanIbu: row[31],
      penghasilanIbu: row[32],
      namaWali: row[34],
      pendidikanWali: row[37],
      pekerjaanWali: row[38],
      penghasilanWali: row[39],
      teleponOrtuWali: row[40],
      ekstrakurikuler: row[42],
      tinggiBadan: row[43],
      beratBadan: row[44],
      jarakSekolah: row[45],
      waktuTempuh: row[47],
      jumlahSaudara: row[48],
      motivasiSekolah: row[49],
      sumberPembiayaan: row[51],
      penerimaKKS: row[52],
      petugasWawancara: row[53],
      butaWarna: row[54],
      pdfWawancaraUrl: resolveAutocratPdfUrl(row, 78, FOLDER_BUKTI_WAWANCARA, regFull, namaSiswa)
    });
  }

  return responseSuccess({ list });
}

function getRegistrations() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(SHEET_PENDAFTARAN);
  if (!sheet || sheet.getLastRow() <= 1) {
    return responseSuccess({ list: [] });
  }

  const data = sheet.getDataRange().getValues();
  const list = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row[3]) continue;

    const seqCell = (row[4] || "").toString().trim();
    const regNo = (row[38] || "").toString().trim() ||
      (seqCell ? seqCell + "/" + getKodeJurusan(row[24]) : "");
    const nama = (row[6] || "").toString().trim();
    const urutInt = parseInt(row[5], 10) || extractRegSequenceInt(seqCell) || i;

    list.push({
      id: i,
      timestamp: row[3],
      noUrut: seqCell,
      nomorPendaftaran: regNo,
      nama: nama,
      jenisKelamin: row[7],
      tempatLahir: row[8],
      tanggalLahir: row[10] || row[9],
      agama: row[11],
      alamat: row[12],
      rT: row[13],
      rW: row[14],
      namaDusun: row[15],
      desa: row[16],
      kecamatan: row[17],
      kabupatenKota: row[18],
      provinsi: row[19],
      email: row[20],
      asalSekolah: row[21],
      teleponSiswa: row[22],
      telepon: row[22],
      tahunLulus: row[23],
      pilihanJurusan1: row[24],
      pilihanJurusan2: row[25],
      sumberInformasi: row[26],
      namaOrtuWali: row[27],
      teleponOrtuWali: row[28],
      petugasPendaftaran: row[29],
      jadwalSeleksi: getJadwalKonfigurasi(urutInt),
      pdfUrl: resolveAutocratPdfUrl(row, 42, FOLDER_BUKTI_PENDAFTARAN, regNo, nama)
    });
  }

  return responseSuccess({ list });
}

// ============================================================================
// ENDPOINT STATUS KHUSUS: AFIRMASI, DU (DAFTAR ULANG), & MUNDUR
// ============================================================================
function buildPendaftaranLookupMap_(ss) {
  const regSheet = ss.getSheetByName(SHEET_PENDAFTARAN);
  const map = {};
  if (!regSheet || regSheet.getLastRow() <= 1) return map;

  const data = regSheet.getDataRange().getDisplayValues();
  for (let i = 1; i < data.length; i++) {
    const r = data[i];
    if (!r[6]) continue;
    const seqInt = extractRegSequenceInt(r[4] || r[5]);
    if (seqInt === null) continue;
    const seq3 = formatSeqThreeDigits(seqInt);
    map[seq3] = {
      noUrut: seq3,
      nomorPendaftaran: (r[38] || (seq3 + "/" + getKodeJurusan(r[24]))).toString().trim(),
      nama: (r[6] || "").toString().trim(),
      jenisKelamin: (r[7] || "").toString().trim(),
      tempatLahir: (r[8] || "").toString().trim(),
      tanggalLahir: (r[10] || r[9] || "").toString().trim(),
      agama: (r[11] || "").toString().trim(),
      alamat: (r[12] || "").toString().trim(),
      rt: (r[13] || "").toString().trim(),
      rw: (r[14] || "").toString().trim(),
      desa: (r[16] || "").toString().trim(),
      kecamatan: (r[17] || "").toString().trim(),
      kabKota: (r[18] || "").toString().trim(),
      asalSekolah: (r[21] || "").toString().trim(),
      teleponSiswa: (r[22] || "").toString().trim(),
      tahunLulus: (r[23] || "").toString().trim(),
      jurusan: (r[24] || "").toString().trim(),
      pilihanKe2: (r[25] || "").toString().trim(),
      teleponOrtu: (r[28] || "").toString().trim()
    };
  }
  return map;
}

function getStatusSheetList(sheetName) {
  const allowed = [SHEET_AFIRMASI, SHEET_DU, SHEET_MUNDUR];
  if (allowed.indexOf(sheetName) === -1) {
    return responseError('Nama sheet status tidak valid.');
  }

  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() <= 1) {
    return responseSuccess({ list: [] });
  }

  const regMap = buildPendaftaranLookupMap_(ss);
  const data = sheet.getDataRange().getDisplayValues();
  const list = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const seqInt = extractRegSequenceInt(row[1]);
    if (seqInt === null) continue; // Lewati baris kosong sisa ArrayFormula

    const seq3 = formatSeqThreeDigits(seqInt);
    const fallback = regMap[seq3] || {};

    const cleanVal = function (cellVal, fallbackVal) {
      const v = (cellVal || "").toString().trim();
      if (!v || v === "#N/A" || v === "#REF!" || v === "#ERROR!") {
        return fallbackVal || "";
      }
      return v;
    };

    list.push({
      id: i + 1,
      timestamp: (row[0] || "").toString().trim(),
      noUrut: seq3,
      nama: cleanVal(row[2], fallback.nama),
      jenisKelamin: cleanVal(row[3], fallback.jenisKelamin),
      tempatLahir: cleanVal(row[4], fallback.tempatLahir),
      tanggalLahir: cleanVal(row[6] || row[5], fallback.tanggalLahir),
      agama: cleanVal(row[7], fallback.agama),
      alamat: cleanVal(row[8], fallback.alamat),
      rt: cleanVal(row[9], fallback.rt),
      rw: cleanVal(row[10], fallback.rw),
      desa: cleanVal(row[11], fallback.desa),
      kecamatan: cleanVal(row[12], fallback.kecamatan),
      kabKota: cleanVal(row[13], fallback.kabKota),
      asalSekolah: cleanVal(row[15], fallback.asalSekolah),
      teleponSiswa: cleanVal(row[16], fallback.teleponSiswa),
      tahunLulus: cleanVal(row[17], fallback.tahunLulus),
      jurusan: cleanVal(row[18], fallback.jurusan),
      pilihanKe2: cleanVal(row[19], fallback.pilihanKe2),
      tanggalDaftar: cleanVal(row[20], ""),
      batasReg: cleanVal(row[21], ""),
      nomorPendaftaran: cleanVal(row[22], fallback.nomorPendaftaran || seq3),
      teleponOrtu: sheetName === SHEET_DU ? cleanVal(row[23], fallback.teleponOrtu) : "",
      nisn: sheetName === SHEET_DU ? cleanVal(row[25], "") : "",
      nik: sheetName === SHEET_DU ? cleanVal(row[26], "") : ""
    });
  }

  return responseSuccess({ list });
}

function handleAddToStatusSheet(payload) {
  const lock = LockService.getScriptLock();
  lock.tryLock(20000);

  try {
    const targetSheet = ((payload && payload.targetSheet) || "").toString().trim().toUpperCase();
    const inputNomor = ((payload && payload.nomorPendaftaran) || "").toString().trim();

    if ([SHEET_AFIRMASI, SHEET_DU, SHEET_MUNDUR].indexOf(targetSheet) === -1) {
      return responseError('Target sheet harus AFIRMASI, DU, atau MUNDUR.');
    }
    if (!inputNomor) {
      return responseError('Nomor pendaftaran wajib diisi.');
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const student = findStudentByQuery(ss, inputNomor);
    if (!student || !student.noUrut) {
      return responseError('Nomor pendaftaran "' + inputNomor + '" tidak ditemukan di sheet PENDAFTARAN.');
    }

    const dstSheet = ss.getSheetByName(targetSheet);
    if (!dstSheet) {
      return responseError('Sheet ' + targetSheet + ' tidak ditemukan.');
    }

    const targetSeqInt = extractRegSequenceInt(student.noUrut);
    const dstLastRow = dstSheet.getLastRow();
    if (dstLastRow >= CONFIG.FIRST_DATA_ROW) {
      const existingColB = dstSheet.getRange(CONFIG.FIRST_DATA_ROW, 2, dstLastRow - CONFIG.HEADER_ROW, 1).getDisplayValues();
      for (let i = 0; i < existingColB.length; i++) {
        const existingSeqInt = extractRegSequenceInt(existingColB[i][0]);
        if (existingSeqInt !== null && existingSeqInt === targetSeqInt) {
          return responseError(
            'Siswa ' + student.nama + ' (' + student.nomorPendaftaran + ') sudah terdaftar di sheet ' + targetSheet + '.'
          );
        }
      }
    }

    // Tulis HANYA Kolom A (Timestamp) dan Kolom B (Nomor Urut 3 Digit sebagai teks '@')
    // Kolom C..AA akan otomatis terisi oleh rumus ARRAYFORMULA + VLOOKUP bawaan sheet!
    const targetRow = findNextEmptyRowByCol(dstSheet, 2);
    dstSheet.getRange(targetRow, 1).setValue(new Date());
    dstSheet.getRange(targetRow, 2).setNumberFormat('@').setValue(student.noUrut);
    SpreadsheetApp.flush();

    return responseSuccess({
      message: 'Berhasil menambahkan ' + student.nama + ' (' + student.nomorPendaftaran + ') ke sheet ' + targetSheet + '.',
      student: student
    });
  } finally {
    lock.releaseLock();
  }
}

// ============================================================================
// TRIGGER: FORM SUBMIT, ON EDIT (EDIT SEL), & ON CHANGE (HAPUS/SISIP BARIS)
// ============================================================================
function handleFormSubmit(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);

    Logger.log('\n=== FORM SUBMIT HANDLER (ROBUST) ===');
    Logger.log('Timestamp: ' + new Date().toISOString());

    const range = e.range;
    const sheetPendaftaran = range.getSheet();

    if (sheetPendaftaran.getName() !== CONFIG.SHEET_PENDAFTARAN) {
      Logger.log('Sheet bukan PENDAFTARAN, skip.');
      return;
    }

    const actualRow = range.getRow();
    const lastCol = sheetPendaftaran.getLastColumn();

    if (actualRow < CONFIG.FIRST_DATA_ROW) {
      Logger.log('Baris ' + actualRow + ' bukan baris data.');
      return;
    }

    const headers = sheetPendaftaran.getRange(CONFIG.HEADER_ROW, 1, 1, lastCol).getValues()[0];
    const colMap = {};
    for (let i = 0; i < headers.length; i++) {
      if (headers[i]) colMap[String(headers[i]).trim()] = i;
    }

    const newRowData = sheetPendaftaran.getRange(actualRow, 1, 1, lastCol).getValues()[0];
    const nama = newRowData[colMap['Nama Lengkap']] || 'Tidak diketahui';
    const noHp = newRowData[colMap['No. HP/WA Siswa']] || '-';

    Logger.log('Data baru di baris ' + actualRow + ': Nama = ' + nama + ', No. HP = ' + noHp);

    // STEP 1: CEK DUPLIKAT
    const totalDataRows = actualRow - CONFIG.HEADER_ROW - 1;
    if (totalDataRows > 0) {
      const allData = sheetPendaftaran.getRange(CONFIG.FIRST_DATA_ROW, 1, totalDataRows, lastCol).getValues();
      const duplicateInfo = checkDuplicateRobust(allData, newRowData, colMap);

      if (duplicateInfo.isDuplicate) {
        Logger.log('⚠️ DUPLIKAT TERDETEKSI di baris: ' + duplicateInfo.existingRow);
        try {
          sheetPendaftaran.deleteRow(actualRow);
          Logger.log('✅ Baris duplikat ' + actualRow + ' BERHASIL dihapus!');
          sendDuplicateNotification(newRowData, colMap, duplicateInfo);

          try {
            getSpreadsheet().toast(
              'Data duplikat dihapus otomatis!\nNama: ' + nama,
              '⚠️ Duplikat',
              15
            );
          } catch (toastErr) {}

          return;
        } catch (deleteError) {
          Logger.log('❌ GAGAL menghapus baris: ' + deleteError.toString());
          try {
            sheetPendaftaran.getRange(actualRow, 1, 1, lastCol).setBackground('#ffcccc');
          } catch (bgErr) {}
        }
      }
    }

    // STEP 2: GENERATE PDF PENDAFTARAN & ISI KOLOM AP-AS
    SpreadsheetApp.flush();
    try {
      const pdfInfo = regeneratePdfPendaftaranRow_(sheetPendaftaran, actualRow, 'PDF created via Form Submit at ');
      if (pdfInfo) Logger.log('✅ PDF Pendaftaran: ' + pdfInfo.fileName);
    } catch (pdfErr) {
      Logger.log('⚠️ PDF Pendaftaran gagal: ' + pdfErr.message);
    }

  } catch (error) {
    Logger.log('ERROR handleFormSubmit: ' + error.toString());
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/**
 * Trigger otomatis saat ada sel yang diedit manual:
 * - Edit kolom A-AO di PENDAFTARAN -> langsung regenerate PDF + hapus file lama di Drive
 * - Edit kolom A-BY di WAWANCARA (jika Petugas Wawancara terisi / PDF sudah ada) -> langsung regenerate PDF + hapus file lama
 * - Hapus kolom AP-AS atau BZ-CC -> pulihkan otomatis
 */
function handleEdit(e) {
  if (!e || !e.range) return;

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return;

  try {
    SpreadsheetApp.flush(); // Pastikan rumus seperti NO. PENDAFTARAN sudah terhitung ulang

    const range = e.range;
    const sheet = range.getSheet();
    const sheetName = sheet.getName();
    const startCol = range.getColumn();
    const endCol = startCol + range.getNumColumns() - 1;
    const startRow = Math.max(range.getRow(), CONFIG.FIRST_DATA_ROW);
    const endRow = range.getLastRow();

    if (endRow < CONFIG.FIRST_DATA_ROW) return;

    // ------------------------------------------------------------------------
    // 1. SHEET PENDAFTARAN
    // ------------------------------------------------------------------------
    if (sheetName === CONFIG.SHEET_PENDAFTARAN) {
      // Jika user mengedit data siswa (kolom A sampai AO / kolom 1..41)
      if (startCol <= 41) {
        let updatedCount = 0;
        for (let r = startRow; r <= endRow; r++) {
          const pdfInfo = regeneratePdfPendaftaranRow_(sheet, r, 'PDF auto-updated on edit at ');
          if (pdfInfo) updatedCount++;
        }
        SpreadsheetApp.flush();
        if (updatedCount > 0) {
          try {
            getSpreadsheet().toast(
              updatedCount + ' PDF Pendaftaran diperbarui otomatis & file lama dihapus!',
              '✅ Auto Update PDF',
              8
            );
          } catch (toastErr) {}
        }
      } else if (endCol >= 42 && startCol <= 45) {
        // Jika kolom AP-AS dihapus manual -> pulihkan otomatis
        pulihkanRentangPendaftaran(sheet, startRow, endRow);
      }
      return;
    }

    // ------------------------------------------------------------------------
    // 2. SHEET WAWANCARA
    // ------------------------------------------------------------------------
    if (sheetName === CONFIG.SHEET_WAWANCARA) {
      // Jika user mengedit data wawancara (kolom A sampai BY / kolom 1..77)
      if (startCol <= 77) {
        let updatedCount = 0;
        for (let r = startRow; r <= endRow; r++) {
          const petugas = (sheet.getRange(r, 54).getValue() || "").toString().trim();
          const existingDocId = (sheet.getRange(r, 78).getValue() || "").toString().trim();

          // Generate jika Petugas Wawancara sudah diisi ATAU baris ini sebelumnya memang sudah punya PDF
          if (petugas !== "" || existingDocId !== "") {
            const pdfInfo = regeneratePdfWawancaraRow_(sheet, r, 'PDF auto-updated on edit at ');
            if (pdfInfo) updatedCount++;
          }
        }
        SpreadsheetApp.flush();
        if (updatedCount > 0) {
          try {
            getSpreadsheet().toast(
              updatedCount + ' PDF Wawancara diperbarui otomatis & file lama dihapus!',
              '✅ Auto Update PDF',
              8
            );
          } catch (toastErr) {}
        }
      } else if (endCol >= 78 && startCol <= 81) {
        // Jika kolom BZ-CC dihapus manual -> pulihkan otomatis
        pulihkanRentangWawancara(sheet, startRow, endRow);
      }
    }
  } catch (error) {
    Logger.log('ERROR handleEdit: ' + error.toString());
  } finally {
    try { lock.releaseLock(); } catch (err) {}
  }
}

/**
 * Installable Trigger onChange:
 * Menangkap perubahan struktur baris seperti REMOVE_ROW (hapus baris) atau INSERT_ROW (sisip baris)
 * yang membuat rumus NO. PENDAFTARAN berubah (misal 111/DKV -> 001/DKV).
 */
function handleChange(e) {
  if (!e) return;
  const changeType = e.changeType || "";

  // EDIT sel tunggal sudah ditangani oleh handleEdit agar tidak dobel eksekusi
  if (changeType === "EDIT") return;

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;

  try {
    SpreadsheetApp.flush(); // Pastikan rumus NO. PENDAFTARAN / No Pendaf sudah berubah dulu
    const ss = getSpreadsheet();

    const sheetPendaftaran = ss.getSheetByName(CONFIG.SHEET_PENDAFTARAN);
    const updatedP = sinkronkanPdfPendaftaranBerubah_(sheetPendaftaran);

    const sheetWawancara = ss.getSheetByName(CONFIG.SHEET_WAWANCARA);
    const updatedW = sinkronkanPdfWawancaraBerubah_(sheetWawancara);

    const totalUpdated = updatedP + updatedW;
    if (totalUpdated > 0) {
      try {
        ss.toast(
          totalUpdated + ' PDF diperbarui otomatis setelah perubahan baris & file lama dihapus!',
          '✅ Auto Sync PDF',
          10
        );
      } catch (toastErr) {}
    }
  } catch (error) {
    Logger.log('ERROR handleChange: ' + error.toString());
  } finally {
    try { lock.releaseLock(); } catch (err) {}
  }
}

/**
 * Mengecek seluruh baris PENDAFTARAN: jika label di kolom AR (misal "JOHN - 111/DKV")
 * berbeda dengan Nama + NO. PENDAFTARAN terbaru (misal "JOHN - 001/DKV"),
 * otomatis generate PDF baru dan hapus file lama dari Drive.
 */
function sinkronkanPdfPendaftaranBerubah_(sheet) {
  if (!sheet) return 0;
  const lastRow = sheet.getLastRow();
  if (lastRow < CONFIG.FIRST_DATA_ROW) return 0;

  const numRows = lastRow - CONFIG.FIRST_DATA_ROW + 1;
  const maxCol = Math.max(sheet.getLastColumn(), 45);
  const values = sheet.getRange(CONFIG.FIRST_DATA_ROW, 1, numRows, maxCol).getValues();
  const displayValues = sheet.getRange(CONFIG.FIRST_DATA_ROW, 1, numRows, maxCol).getDisplayValues();
  let updated = 0;

  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const disp = displayValues[i];
    if (!row[3] || !row[6]) continue;

    const rowNum = CONFIG.FIRST_DATA_ROW + i;
    const urutNumber = parseInt(row[5], 10) || extractRegSequenceInt(row[4]) || (rowNum - 1);
    const seqStr = (disp[4] || row[4] || formatSeqThreeDigits(urutNumber)).toString().trim();
    const regNo = (disp[38] || row[38] || (seqStr + "/" + getKodeJurusan(row[24]))).toString().trim();
    const nama = (row[6] || "").toString().trim().toUpperCase();

    const expectedLabel = nama + " - " + regNo;
    const currentLabel = (disp[43] || "").toString().trim();
    const hasFileId = Boolean((row[41] || "").toString().trim());

    // Jika label tidak cocok dengan nomor pendaftaran terbaru ATAU link belum ada -> regenerate!
    if (!hasFileId || currentLabel !== expectedLabel) {
      const pdfInfo = regeneratePdfPendaftaranRow_(sheet, rowNum, 'PDF auto-synced on row change at ');
      if (pdfInfo) updated++;
    }
  }

  if (updated > 0) SpreadsheetApp.flush();
  return updated;
}

/**
 * Mengecek seluruh baris WAWANCARA: jika label di kolom CB berbeda dengan
 * Nama + No Pendaf terbaru, otomatis generate PDF baru dan hapus file lama dari Drive.
 */
function sinkronkanPdfWawancaraBerubah_(sheet) {
  if (!sheet) return 0;
  const lastRow = sheet.getLastRow();
  if (lastRow < CONFIG.FIRST_DATA_ROW) return 0;

  const numRows = lastRow - CONFIG.FIRST_DATA_ROW + 1;
  const maxCol = Math.max(sheet.getLastColumn(), 81);
  const values = sheet.getRange(CONFIG.FIRST_DATA_ROW, 1, numRows, maxCol).getValues();
  const displayValues = sheet.getRange(CONFIG.FIRST_DATA_ROW, 1, numRows, maxCol).getDisplayValues();
  let updated = 0;

  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const disp = displayValues[i];
    if (!row[0] || !row[56]) continue;

    const petugas = (row[53] || "").toString().trim();
    const hasFileId = Boolean((row[77] || "").toString().trim());
    if (!hasFileId && petugas === "") continue;

    const rowNum = CONFIG.FIRST_DATA_ROW + i;
    const regNoFull = (disp[76] || row[76] || disp[1] || row[1] || "").toString().trim();
    const namaSiswa = (row[56] || "").toString().trim().toUpperCase();

    const expectedLabel = namaSiswa + " - " + regNoFull;
    const currentLabel = (disp[79] || "").toString().trim();

    if (!hasFileId || currentLabel !== expectedLabel) {
      const pdfInfo = regeneratePdfWawancaraRow_(sheet, rowNum, 'PDF auto-synced on row change at ');
      if (pdfInfo) updated++;
    }
  }

  if (updated > 0) SpreadsheetApp.flush();
  return updated;
}

// ============================================================================
// ANTI DUPLIKAT (OTOMATIS & MANUAL)
// ============================================================================
function checkDuplicateRobust(allData, newRowData, colMap) {
  const result = {
    isDuplicate: false,
    existingRow: null,
    matchedWith: {},
    matchType: ''
  };

  for (let i = 0; i < allData.length; i++) {
    let matchCount = 0;
    const matchDetails = {};

    for (let j = 0; j < CONFIG.CHECK_COLUMNS.length; j++) {
      const colName = CONFIG.CHECK_COLUMNS[j];
      const colIdx = colMap[colName];
      if (colIdx === undefined) continue;

      const newValue = normalizeValue(newRowData[colIdx]);
      const existingValue = normalizeValue(allData[i][colIdx]);

      if (newValue && existingValue && newValue === existingValue) {
        matchCount++;
        matchDetails[colName] = newValue;
      }
    }

    if (matchCount >= CONFIG.MIN_MATCH) {
      result.isDuplicate = true;
      result.existingRow = CONFIG.FIRST_DATA_ROW + i;
      result.matchedWith = matchDetails;
      result.matchType = matchCount + ' dari ' + CONFIG.CHECK_COLUMNS.length + ' kolom';
      break;
    }
  }
  return result;
}

function normalizeValue(value) {
  if (!value) return null;
  let str = String(value).toLowerCase().trim().replace(/\s+/g, ' ');

  if (/^\+?\d/.test(str) || /\d{8,}/.test(str)) {
    str = str.replace(/\D/g, '');
    if (str.startsWith('62')) str = str.substring(2);
    else if (str.startsWith('0')) str = str.substring(1);
  }
  return str || null;
}

function sendDuplicateNotification(newRowData, colMap, dupInfo) {
  try {
    const nama = newRowData[colMap['Nama Lengkap']] || 'Tidak diketahui';
    const noHp = newRowData[colMap['No. HP/WA Siswa']] || '-';
    const email = newRowData[colMap['Alamat Email']] || '-';

    const subject = '⚠️ [PPDB SMKDP] Duplikat Dihapus - ' + nama;
    let body = '<h2>Duplikat Data PPDB - DIHAPUS OTOMATIS</h2>';
    body += '<p>Data duplikat telah dihapus otomatis oleh sistem.</p>';
    body += '<h3>Data Dihapus:</h3><ul>';
    body += '<li><b>Nama:</b> ' + nama + '</li>';
    body += '<li><b>No. HP:</b> ' + noHp + '</li>';
    body += '<li><b>Email:</b> ' + email + '</li></ul>';
    body += '<h3>Data Sudah Ada di Baris: ' + dupInfo.existingRow + '</h3>';
    body += '<p><i>Waktu: ' + new Date().toLocaleString('id-ID') + '</i></p>';

    const adminEmail = CONFIG.ADMIN_EMAIL;
    if (adminEmail && adminEmail.indexOf('@') > 0) {
      MailApp.sendEmail({
        to: adminEmail,
        subject: subject,
        htmlBody: body,
        name: 'Sistem PPDB SMKDP'
      });
    }
  } catch (e) {
    Logger.log('Gagal kirim email: ' + e);
  }
}

function manualDuplicateCheck() {
  const sheet = getSpreadsheet().getSheetByName(CONFIG.SHEET_PENDAFTARAN);
  if (!sheet) {
    SpreadsheetApp.getUi().alert('Sheet tidak ditemukan!');
    return;
  }

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < CONFIG.FIRST_DATA_ROW) {
    SpreadsheetApp.getUi().alert('Tidak ada data.');
    return;
  }

  const headers = sheet.getRange(CONFIG.HEADER_ROW, 1, 1, lastCol).getValues()[0];
  const colMap = {};
  for (let i = 0; i < headers.length; i++) {
    if (headers[i]) colMap[String(headers[i]).trim()] = i;
  }

  const allData = sheet.getRange(CONFIG.FIRST_DATA_ROW, 1, lastRow - CONFIG.HEADER_ROW, lastCol).getValues();
  const duplicates = [];

  for (let i = 0; i < allData.length; i++) {
    for (let j = i + 1; j < allData.length; j++) {
      let matchCount = 0;
      for (let k = 0; k < CONFIG.CHECK_COLUMNS.length; k++) {
        const colIdx = colMap[CONFIG.CHECK_COLUMNS[k]];
        if (colIdx === undefined) continue;
        const v1 = normalizeValue(allData[i][colIdx]);
        const v2 = normalizeValue(allData[j][colIdx]);
        if (v1 && v2 && v1 === v2) matchCount++;
      }
      if (matchCount >= CONFIG.MIN_MATCH) {
        duplicates.push({
          row1: CONFIG.FIRST_DATA_ROW + i,
          row2: CONFIG.FIRST_DATA_ROW + j,
          nama1: allData[i][colMap['Nama Lengkap']],
          nama2: allData[j][colMap['Nama Lengkap']]
        });
      }
    }
  }

  const msg = duplicates.length > 0
    ? '⚠️ ' + duplicates.length + ' duplikat ditemukan!\n\n' +
      duplicates.map(function (d) {
        return 'Baris ' + d.row1 + ' (' + d.nama1 + ') ↔ Baris ' + d.row2 + ' (' + d.nama2 + ')';
      }).join('\n')
    : '✅ Tidak ada duplikat!';

  SpreadsheetApp.getUi().alert('Hasil Cek Duplikat', msg, SpreadsheetApp.getUi().ButtonSet.OK);
  return duplicates;
}

function removeExistingDuplicates() {
  const sheet = getSpreadsheet().getSheetByName(CONFIG.SHEET_PENDAFTARAN);
  if (!sheet) {
    SpreadsheetApp.getUi().alert('Sheet tidak ditemukan!');
    return;
  }

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < CONFIG.FIRST_DATA_ROW) return;

  const headers = sheet.getRange(CONFIG.HEADER_ROW, 1, 1, lastCol).getValues()[0];
  const colMap = {};
  for (let i = 0; i < headers.length; i++) {
    if (headers[i]) colMap[String(headers[i]).trim()] = i;
  }

  const allData = sheet.getRange(CONFIG.FIRST_DATA_ROW, 1, lastRow - CONFIG.HEADER_ROW, lastCol).getValues();
  const rowsToDelete = [];
  const seen = [];

  for (let i = 0; i < allData.length; i++) {
    let isDup = false;
    for (let s = 0; s < seen.length; s++) {
      let matchCount = 0;
      for (let k = 0; k < CONFIG.CHECK_COLUMNS.length; k++) {
        const colIdx = colMap[CONFIG.CHECK_COLUMNS[k]];
        if (colIdx === undefined) continue;
        const v1 = normalizeValue(allData[i][colIdx]);
        const v2 = normalizeValue(seen[s][colIdx]);
        if (v1 && v2 && v1 === v2) matchCount++;
      }
      if (matchCount >= CONFIG.MIN_MATCH) {
        isDup = true;
        break;
      }
    }
    if (isDup) {
      rowsToDelete.push(CONFIG.FIRST_DATA_ROW + i);
    } else {
      seen.push(allData[i]);
    }
  }

  rowsToDelete.sort(function (a, b) { return b - a; });
  for (let d = 0; d < rowsToDelete.length; d++) {
    try {
      const oldId = (sheet.getRange(rowsToDelete[d], 42).getValue() || "").toString().trim();
      const oldUrl = (sheet.getRange(rowsToDelete[d], 43).getValue() || "").toString().trim();
      trashFileByIdOrUrl_(oldId, oldUrl, "");
      sheet.deleteRow(rowsToDelete[d]);
    } catch (e) {
      Logger.log('❌ Gagal hapus baris ' + rowsToDelete[d] + ': ' + e);
    }
  }

  SpreadsheetApp.flush();
  sinkronkanPdfPendaftaranBerubah_(sheet);

  SpreadsheetApp.getUi().alert('Hapus Duplikat', '✅ ' + rowsToDelete.length + ' baris duplikat dihapus & nomor urut PDF disinkronkan!', SpreadsheetApp.getUi().ButtonSet.OK);
}

// ============================================================================
// GENERATE PDF MANUAL & MASSAL (TERINTEGRASI DENGAN KOLOM AP-AS & BZ-CC)
// ============================================================================
function generatePdfPendaftaran(rowIndex) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEET_PENDAFTARAN);
  if (!sheet) throw new Error('Sheet PENDAFTARAN tidak ditemukan!');
  if (!CONFIG.TEMPLATE_PENDAFTARAN_ID || CONFIG.TEMPLATE_PENDAFTARAN_ID.indexOf('PASTE_ID') >= 0) {
    throw new Error('TEMPLATE_PENDAFTARAN_ID belum di-setting!');
  }
  if (rowIndex < CONFIG.FIRST_DATA_ROW) {
    throw new Error('Baris ' + rowIndex + ' bukan baris data (minimal baris ' + CONFIG.FIRST_DATA_ROW + ')');
  }

  const nama = getValueByHeader(sheet, rowIndex, 'Nama Lengkap', CONFIG.HEADER_ROW);
  const noPendaftaran = getValueByHeader(sheet, rowIndex, 'NO. PENDAFTARAN', CONFIG.HEADER_ROW);
  if (!nama || String(nama).trim() === '') return null;

  const oldFileId = (sheet.getRange(rowIndex, 42).getValue() || "").toString().trim();
  const oldFileUrl = (sheet.getRange(rowIndex, 43).getValue() || "").toString().trim();

  const tempDocId = processTemplate(CONFIG.TEMPLATE_PENDAFTARAN_ID, PENDAFTARAN_TAG_MAP, rowIndex, sheet, CONFIG.HEADER_ROW);
  const fileName = String(nama).trim().toUpperCase() + ' - ' + String(noPendaftaran).trim();
  const pdfFile = convertToPdf(tempDocId, fileName, getPendaftaranFolder());

  trashFileByIdOrUrl_(oldFileId, oldFileUrl, pdfFile.getId());

  // Sinkronkan link & status ke kolom AP–AS (kolom 42–45)
  const safeLabel = fileName.replace(/"/g, '');
  sheet.getRange(rowIndex, 42, 1, 4).setValues([[
    pdfFile.getId(),
    pdfFile.getUrl(),
    '=HYPERLINK("' + pdfFile.getUrl() + '";"' + safeLabel + '")',
    'PDF generated via Menu/Trigger at ' + new Date().toLocaleString('id-ID')
  ]]);
  SpreadsheetApp.flush();

  return pdfFile;
}

function generatePdfPendaftaranByInput() {
  try {
    const ui = SpreadsheetApp.getUi();
    const ss = getSpreadsheet();
    const sheetPendaftaran = ss.getSheetByName(CONFIG.SHEET_PENDAFTARAN);
    if (!sheetPendaftaran) {
      ui.alert('❌ Error', 'Sheet PENDAFTARAN tidak ditemukan!', ui.ButtonSet.OK);
      return;
    }

    const lastRow = sheetPendaftaran.getLastRow();
    const response = ui.prompt(
      '📝 Generate PDF Pendaftaran',
      'Masukkan nomor baris yang ingin di-generate PDF.\n' +
      'Baris data mulai dari ' + CONFIG.FIRST_DATA_ROW + '\n' +
      'Baris terakhir: ' + lastRow + '\n\nContoh: 5',
      ui.ButtonSet.OK_CANCEL
    );

    if (response.getSelectedButton() !== ui.Button.OK) return;

    const inputText = response.getResponseText().trim();
    const row = parseInt(inputText, 10);
    if (!inputText || isNaN(row) || row < CONFIG.FIRST_DATA_ROW || row > lastRow) {
      ui.alert('❌ Error', 'Nomor baris tidak valid (harus antara ' + CONFIG.FIRST_DATA_ROW + ' - ' + lastRow + ').', ui.ButtonSet.OK);
      return;
    }

    const nama = getValueByHeader(sheetPendaftaran, row, 'Nama Lengkap', CONFIG.HEADER_ROW);
    if (!nama || String(nama).trim() === '') {
      ui.alert('❌ Error', 'Baris ' + row + ' kosong atau tidak valid.', ui.ButtonSet.OK);
      return;
    }

    const pdfFile = generatePdfPendaftaran(row);
    if (pdfFile) {
      ui.alert(
        '✅ PDF Pendaftaran Berhasil!',
        'Baris: ' + row + '\nNama: ' + nama + '\n\nFile: ' + pdfFile.getName() + '\n\nLink: ' + pdfFile.getUrl(),
        ui.ButtonSet.OK
      );
    } else {
      ui.alert('❌ Error', 'Gagal generate PDF untuk baris ' + row, ui.ButtonSet.OK);
    }
  } catch (e) {
    SpreadsheetApp.getUi().alert('❌ Error: ' + e.message);
  }
}

function generateAllPdfPendaftaran() {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEET_PENDAFTARAN);
  if (!sheet) {
    SpreadsheetApp.getUi().alert('Sheet tidak ditemukan!');
    return;
  }

  const lastRow = sheet.getLastRow();
  const maxRow = Math.min(lastRow, CONFIG.FIRST_DATA_ROW + CONFIG.BATCH_LIMIT - 1);
  let count = 0;
  const errors = [];

  for (let row = CONFIG.FIRST_DATA_ROW; row <= maxRow; row++) {
    try {
      const pdfFile = generatePdfPendaftaran(row);
      if (pdfFile) count++;
      if (row % 5 === 0) Utilities.sleep(1000);
    } catch (e) {
      errors.push('Baris ' + row + ': ' + e.message);
    }
  }

  let msg = 'Generate PDF Pendaftaran selesai!\n\nBerhasil: ' + count + ' file\n';
  if (maxRow < lastRow) {
    msg += '⚠️ Hanya diproses baris ' + CONFIG.FIRST_DATA_ROW + ' sampai ' + maxRow +
           ' (limit ' + CONFIG.BATCH_LIMIT + ' per run).\n' +
           'Jalankan lagi untuk baris ' + (maxRow + 1) + ' sampai ' + lastRow + '.\n';
  }
  if (errors.length > 0) msg += 'Error: ' + errors.length + ' baris\n' + errors.join('\n');
  SpreadsheetApp.getUi().alert(msg);
}

function generatePdfWawancara(rowIndex) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEET_WAWANCARA);
  if (!sheet) throw new Error('Sheet WAWANCARA tidak ditemukan!');
  if (!CONFIG.TEMPLATE_WAWANCARA_ID || CONFIG.TEMPLATE_WAWANCARA_ID.indexOf('PASTE_ID') >= 0) {
    throw new Error('TEMPLATE_WAWANCARA_ID belum di-setting!');
  }
  if (rowIndex < CONFIG.FIRST_DATA_ROW) {
    throw new Error('Baris ' + rowIndex + ' bukan baris data (minimal baris ' + CONFIG.FIRST_DATA_ROW + ')');
  }

  const nama = getValueByHeader(sheet, rowIndex, 'Nama', CONFIG.HEADER_ROW);
  const noPendaftaran = getValueByHeader(sheet, rowIndex, 'No Pendaf', CONFIG.HEADER_ROW);
  if (!nama || String(nama).trim() === '') return null;

  const oldFileId = (sheet.getRange(rowIndex, 78).getValue() || "").toString().trim();
  const oldFileUrl = (sheet.getRange(rowIndex, 79).getValue() || "").toString().trim();

  const tempDocId = processTemplate(CONFIG.TEMPLATE_WAWANCARA_ID, WAWANCARA_TAG_MAP, rowIndex, sheet, CONFIG.HEADER_ROW);
  const fileName = String(nama).trim().toUpperCase() + ' - ' + String(noPendaftaran).trim();
  const pdfFile = convertToPdf(tempDocId, fileName, getWawancaraFolder());

  trashFileByIdOrUrl_(oldFileId, oldFileUrl, pdfFile.getId());

  // Sinkronkan link & status ke kolom BZ–CC (kolom 78–81)
  const safeLabel = fileName.replace(/"/g, '');
  sheet.getRange(rowIndex, 78, 1, 4).setValues([[
    pdfFile.getId(),
    pdfFile.getUrl(),
    '=HYPERLINK("' + pdfFile.getUrl() + '";"' + safeLabel + '")',
    'PDF generated via Menu/Trigger at ' + new Date().toLocaleString('id-ID')
  ]]);
  SpreadsheetApp.flush();

  return pdfFile;
}

function generatePdfWawancaraByInput() {
  try {
    const ui = SpreadsheetApp.getUi();
    const ss = getSpreadsheet();
    const sheetWawancara = ss.getSheetByName(CONFIG.SHEET_WAWANCARA);
    if (!sheetWawancara) {
      ui.alert('❌ Error', 'Sheet WAWANCARA tidak ditemukan!', ui.ButtonSet.OK);
      return;
    }

    const lastRow = sheetWawancara.getLastRow();
    const response = ui.prompt(
      '📝 Generate PDF Wawancara',
      'Masukkan nomor baris yang ingin di-generate PDF.\n' +
      'Baris data mulai dari ' + CONFIG.FIRST_DATA_ROW + '\n' +
      'Baris terakhir: ' + lastRow + '\n\nContoh: 5',
      ui.ButtonSet.OK_CANCEL
    );

    if (response.getSelectedButton() !== ui.Button.OK) return;

    const inputText = response.getResponseText().trim();
    const row = parseInt(inputText, 10);
    if (!inputText || isNaN(row) || row < CONFIG.FIRST_DATA_ROW || row > lastRow) {
      ui.alert('❌ Error', 'Nomor baris tidak valid (harus antara ' + CONFIG.FIRST_DATA_ROW + ' - ' + lastRow + ').', ui.ButtonSet.OK);
      return;
    }

    const nama = getValueByHeader(sheetWawancara, row, 'Nama', CONFIG.HEADER_ROW);
    if (!nama || String(nama).trim() === '') {
      ui.alert('❌ Error', 'Baris ' + row + ' kosong atau tidak valid.', ui.ButtonSet.OK);
      return;
    }

    const pdfFile = generatePdfWawancara(row);
    if (pdfFile) {
      ui.alert(
        '✅ PDF Wawancara Berhasil!',
        'Baris: ' + row + '\nNama: ' + nama + '\n\nFile: ' + pdfFile.getName() + '\n\nLink: ' + pdfFile.getUrl(),
        ui.ButtonSet.OK
      );
    } else {
      ui.alert('❌ Error', 'Gagal generate PDF untuk baris ' + row, ui.ButtonSet.OK);
    }
  } catch (e) {
    SpreadsheetApp.getUi().alert('❌ Error: ' + e.message);
  }
}

function generateAllPdfWawancara() {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEET_WAWANCARA);
  if (!sheet) {
    SpreadsheetApp.getUi().alert('Sheet tidak ditemukan!');
    return;
  }

  const lastRow = sheet.getLastRow();
  const maxRow = Math.min(lastRow, CONFIG.FIRST_DATA_ROW + CONFIG.BATCH_LIMIT - 1);
  let count = 0;
  const errors = [];

  for (let row = CONFIG.FIRST_DATA_ROW; row <= maxRow; row++) {
    try {
      const pdfFile = generatePdfWawancara(row);
      if (pdfFile) count++;
      if (row % 5 === 0) Utilities.sleep(1000);
    } catch (e) {
      errors.push('Baris ' + row + ': ' + e.message);
    }
  }

  let msg = 'Generate PDF Wawancara selesai!\n\nBerhasil: ' + count + ' file\n';
  if (maxRow < lastRow) {
    msg += '⚠️ Hanya diproses baris ' + CONFIG.FIRST_DATA_ROW + ' sampai ' + maxRow +
           ' (limit ' + CONFIG.BATCH_LIMIT + ' per run).\n' +
           'Jalankan lagi untuk baris ' + (maxRow + 1) + ' sampai ' + lastRow + '.\n';
  }
  if (errors.length > 0) msg += 'Error: ' + errors.length + ' baris\n' + errors.join('\n');
  SpreadsheetApp.getUi().alert(msg);
}

function generateBothPdfByInput() {
  try {
    const ui = SpreadsheetApp.getUi();
    const ss = getSpreadsheet();
    const results = [];

    const sheetResponse = ui.prompt(
      '📋 Generate Both (Pendaftaran + Wawancara)',
      'Masukkan nomor baris di sheet PENDAFTARAN yang ingin di-generate.\n' +
      'Script akan otomatis mencari data Wawancara dengan nomor pendaftaran yang sama.\n\n' +
      'Baris data mulai dari ' + CONFIG.FIRST_DATA_ROW + '\n\nContoh: 5',
      ui.ButtonSet.OK_CANCEL
    );

    if (sheetResponse.getSelectedButton() !== ui.Button.OK) return;

    const inputText = sheetResponse.getResponseText().trim();
    const row = parseInt(inputText, 10);
    if (!inputText || isNaN(row) || row < CONFIG.FIRST_DATA_ROW) {
      ui.alert('❌ Error', 'Nomor baris tidak valid!', ui.ButtonSet.OK);
      return;
    }

    try {
      const pdfP = generatePdfPendaftaran(row);
      if (pdfP) {
        results.push('✅ Pendaftaran: ' + pdfP.getName() + '\n' + pdfP.getUrl());
      }
    } catch (e) {
      results.push('❌ Pendaftaran ERROR: ' + e.message);
    }

    try {
      const sheetPendaftaran = ss.getSheetByName(CONFIG.SHEET_PENDAFTARAN);
      const noPendaftaran = getValueByHeader(sheetPendaftaran, row, 'NO. PENDAFTARAN', CONFIG.HEADER_ROW);
      if (noPendaftaran) {
        const sheetWawancara = ss.getSheetByName(CONFIG.SHEET_WAWANCARA);
        if (sheetWawancara) {
          const wRow = findRowByValue(sheetWawancara, 'No Pendaf', noPendaftaran, CONFIG.HEADER_ROW);
          if (wRow > 0) {
            const pdfW = generatePdfWawancara(wRow);
            if (pdfW) {
              results.push('✅ Wawancara: ' + pdfW.getName() + '\n' + pdfW.getUrl());
            }
          } else {
            results.push('ℹ️ Wawancara: Data belum ada untuk ' + noPendaftaran);
          }
        }
      }
    } catch (e) {
      results.push('❌ Wawancara ERROR: ' + e.message);
    }

    ui.alert('📋 Generate PDF Selesai!', results.join('\n\n'), ui.ButtonSet.OK);
  } catch (e) {
    SpreadsheetApp.getUi().alert('❌ Error: ' + e.message);
  }
}

function generateAllBoth() {
  generateAllPdfPendaftaran();
  Utilities.sleep(2000);
  generateAllPdfWawancara();
}

// ============================================================================
// PEMULIHAN & SINKRONISASI MANUAL (MENU)
// ============================================================================
function pulihkanRentangPendaftaran(sheet, startRow, endRow) {
  const numRows = endRow - startRow + 1;
  const maxCol = Math.max(sheet.getLastColumn(), 45);
  const data = sheet.getRange(startRow, 1, numRows, maxCol).getValues();
  const displayData = sheet.getRange(startRow, 1, numRows, maxCol).getDisplayValues();
  const formulasAR = sheet.getRange(startRow, 44, numRows, 1).getFormulas();
  let dipulihkan = 0;

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const disp = displayData[i];
    if (!row[3]) continue; // Lewati baris kosong (Timestamp kolom D kosong)

    const rowNum = startRow + i;
    const urutNumber = parseInt(row[5], 10) || extractRegSequenceInt(row[4]) || (rowNum - 1);
    const seqStr = (disp[4] || row[4] || formatSeqThreeDigits(urutNumber)).toString().trim();
    const regNo = (disp[38] || row[38] || (seqStr + "/" + getKodeJurusan(row[24]))).toString().trim();
    const nama = (row[6] || "").toString().trim().toUpperCase();
    const expectedLabel = nama + " - " + regNo;
    const currentLabel = (disp[43] || "").toString().trim();

    // Lewati hanya jika kolom AP-AS lengkap DAN labelnya sudah sesuai dengan nomor terbaru
    if (row[41] && row[42] && row[44] && formulasAR[i][0] && currentLabel === expectedLabel) continue;

    const oldFileId = (row[41] || "").toString().trim();
    const oldFileUrl = (row[42] || "").toString().trim();
    const existingFile = cariFilePdfDiFolder(FOLDER_BUKTI_PENDAFTARAN, regNo, nama);

    let fileId = "";
    let fileUrl = "";
    let fileName = expectedLabel;
    let statusMsg = "";

    if (existingFile) {
      try {
        existingFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (err) {}
      fileId = existingFile.getId();
      fileUrl = existingFile.getUrl();
      fileName = existingFile.getName().replace(/\.pdf$/i, "");
      statusMsg = "Restored from Drive at " + new Date().toLocaleString('id-ID');
    } else {
      const pdfInfo = buildPendaftaranPdf(row, {}, urutNumber);
      fileId = pdfInfo.fileId;
      fileUrl = pdfInfo.fileUrl;
      fileName = pdfInfo.fileName;
      statusMsg = "Regenerated PDF at " + new Date().toLocaleString('id-ID');
    }

    trashFileByIdOrUrl_(oldFileId, oldFileUrl, fileId);

    const safeLabel = fileName.replace(/"/g, '');
    sheet.getRange(rowNum, 42, 1, 4).setValues([[
      fileId,
      fileUrl,
      '=HYPERLINK("' + fileUrl + '";"' + safeLabel + '")',
      statusMsg
    ]]);
    dipulihkan++;
  }

  if (dipulihkan > 0) SpreadsheetApp.flush();
  return dipulihkan;
}

function pulihkanRentangWawancara(sheet, startRow, endRow) {
  const numRows = endRow - startRow + 1;
  const maxCol = Math.max(sheet.getLastColumn(), 81);
  const data = sheet.getRange(startRow, 1, numRows, maxCol).getValues();
  const displayData = sheet.getRange(startRow, 1, numRows, maxCol).getDisplayValues();
  const formulasCB = sheet.getRange(startRow, 80, numRows, 1).getFormulas();
  let dipulihkan = 0;

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const disp = displayData[i];
    if (!row[0]) continue; // Lewati baris kosong (Timestamp kolom A kosong)

    const rowNum = startRow + i;
    const regNoFull = (disp[76] || row[76] || disp[1] || row[1] || "").toString().trim();
    const namaSiswa = (row[56] || "").toString().trim().toUpperCase();
    const expectedLabel = namaSiswa + " - " + regNoFull;
    const currentLabel = (disp[79] || "").toString().trim();

    if (row[77] && row[78] && row[80] && formulasCB[i][0] && currentLabel === expectedLabel) continue;

    const oldFileId = (row[77] || "").toString().trim();
    const oldFileUrl = (row[78] || "").toString().trim();
    const existingFile = cariFilePdfDiFolder(FOLDER_BUKTI_WAWANCARA, regNoFull, namaSiswa);

    let fileId = "";
    let fileUrl = "";
    let fileName = expectedLabel;
    let statusMsg = "";

    if (existingFile) {
      try {
        existingFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (err) {}
      fileId = existingFile.getId();
      fileUrl = existingFile.getUrl();
      fileName = existingFile.getName().replace(/\.pdf$/i, "");
      statusMsg = "Restored from Drive at " + new Date().toLocaleString('id-ID');
    } else {
      const nowDate = row[0] instanceof Date ? row[0] : new Date();
      const pdfInfo = buildWawancaraPdf(row, {}, null, nowDate);
      fileId = pdfInfo.fileId;
      fileUrl = pdfInfo.fileUrl;
      fileName = pdfInfo.fileName;
      statusMsg = "Regenerated PDF at " + new Date().toLocaleString('id-ID');
    }

    trashFileByIdOrUrl_(oldFileId, oldFileUrl, fileId);

    const safeLabel = fileName.replace(/"/g, '');
    sheet.getRange(rowNum, 78, 1, 4).setValues([[
      fileId,
      fileUrl,
      '=HYPERLINK("' + fileUrl + '";"' + safeLabel + '")',
      statusMsg
    ]]);
    dipulihkan++;
  }

  if (dipulihkan > 0) SpreadsheetApp.flush();
  return dipulihkan;
}

function pulihkanPdfPendaftaran() {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_PENDAFTARAN);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return;

  const total = pulihkanRentangPendaftaran(sheet, 2, lastRow);
  SpreadsheetApp.getUi().alert("Selesai! Berhasil menyinkronkan/memulihkan " + total + " baris pada kolom AP–AS.");
}

function pulihkanPdfWawancara() {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_WAWANCARA);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return;

  const total = pulihkanRentangWawancara(sheet, 2, lastRow);
  SpreadsheetApp.getUi().alert("Selesai! Berhasil menyinkronkan/memulihkan " + total + " baris pada kolom BZ–CC.");
}

// ============================================================================
// FUNGSI PENGUJIAN (TEST MAPPINGS & SAMPLE PDF)
// ============================================================================
function testMappings() {
  const ss = getSpreadsheet();
  let result = '=== PENDAFTARAN MAPPINGS ===\n';
  const sheetP = ss.getSheetByName(CONFIG.SHEET_PENDAFTARAN);
  if (sheetP) {
    for (const tag in PENDAFTARAN_TAG_MAP) {
      const col = getColumnIndex(sheetP, PENDAFTARAN_TAG_MAP[tag], CONFIG.HEADER_ROW);
      result += '[' + (col > 0 ? 'OK' : 'NOT FOUND') + '] ' + tag + ' -> "' + PENDAFTARAN_TAG_MAP[tag] + '" = Kolom ' + col + '\n';
    }
  } else {
    result += 'Sheet tidak ditemukan!\n';
  }

  result += '\n=== WAWANCARA MAPPINGS ===\n';
  const sheetW = ss.getSheetByName(CONFIG.SHEET_WAWANCARA);
  if (sheetW) {
    for (const tag in WAWANCARA_TAG_MAP) {
      const col = getColumnIndex(sheetW, WAWANCARA_TAG_MAP[tag], CONFIG.HEADER_ROW);
      result += '[' + (col > 0 ? 'OK' : 'NOT FOUND') + '] ' + tag + ' -> "' + WAWANCARA_TAG_MAP[tag] + '" = Kolom ' + col + '\n';
    }
  } else {
    result += 'Sheet tidak ditemukan!\n';
  }

  Logger.log(result);
  SpreadsheetApp.getUi().alert(result);
}

function testPendaftaran() {
  try {
    const pdf = generatePdfPendaftaran(CONFIG.FIRST_DATA_ROW);
    if (pdf) SpreadsheetApp.getUi().alert('Test SUCCESS!\n\nLink: ' + pdf.getUrl());
    else SpreadsheetApp.getUi().alert('Data baris ' + CONFIG.FIRST_DATA_ROW + ' kosong');
  } catch (e) {
    SpreadsheetApp.getUi().alert('ERROR: ' + e.message);
  }
}

function testWawancara() {
  try {
    const pdf = generatePdfWawancara(CONFIG.FIRST_DATA_ROW);
    if (pdf) SpreadsheetApp.getUi().alert('Test SUCCESS!\n\nLink: ' + pdf.getUrl());
    else SpreadsheetApp.getUi().alert('Data baris ' + CONFIG.FIRST_DATA_ROW + ' kosong');
  } catch (e) {
    SpreadsheetApp.getUi().alert('ERROR: ' + e.message);
  }
}
