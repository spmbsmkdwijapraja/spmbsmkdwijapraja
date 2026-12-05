import { TAHUN_1, TAHUN_AJARAN } from '../constants';
import { StudentRegistration, WawancaraRecord } from '../types';

const LOGO_URL =
  'https://lh3.googleusercontent.com/d/1AGONAcojSECaZa88reEkEuBi9SB6w1bA=w300';
 
const escapeHtml = (val?: string | number | null): string => {
  if (val === undefined || val === null || val === '') return '-';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const formatTglIndo = (dateStr?: string): string => {
  if (!dateStr) {
    return new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const renderKopSurat = (rightBoxHtml?: string) => `
  <div class="kop-wrap">
    <img src="${LOGO_URL}" alt="Logo SMK Dwija Praja" class="kop-logo" onerror="this.style.display='none'" />
    <div class="kop-text">
      <div class="kop-yayasan">YAYASAN DWIJA PRAJA</div>
      <div class="kop-sekolah">SMK DWIJA PRAJA</div>
      <div class="kop-alamat">Jalan Sriwijaya No. 9 Telp/Fax: (0285) 426992 Kota Pekalongan</div>
      <div class="kop-web">Web: http://smkdwijaprajapekalongan.sch.id/ &nbsp;|&nbsp; Email: dwijapraja_smk@yahoo.com</div>
    </div>
    ${rightBoxHtml || ''}
  </div>
`;

export const cetakBuktiPendaftaran = (reg: Partial<StudentRegistration>) => {
  const np = escapeHtml(reg.nomorPendaftaran);
  const nama = escapeHtml(reg.nama);
  const ttl = `${escapeHtml(reg.tempatLahir)}, ${escapeHtml(formatTglIndo(reg.tanggalLahir))}`;
  const jk = escapeHtml(reg.jenisKelamin);
  const agama = escapeHtml(reg.agama);
  const alamat = `Desa/Kelurahan ${escapeHtml(reg.desa)}, RT ${escapeHtml(reg.rT)} RW ${escapeHtml(reg.rW)}, Kecamatan ${escapeHtml(reg.kecamatan)}, ${escapeHtml(reg.kabupatenKota)}`;
  const hpSiswa = escapeHtml(reg.teleponSiswa || reg.telepon);
  const namaOrtu = escapeHtml(reg.namaOrtuWali);
  const hpOrtu = escapeHtml(reg.teleponOrtuWali);
  const asalSekolah = escapeHtml(reg.asalSekolah);
  const tahunLulus = escapeHtml(reg.tahunLulus);
  const pil1 = escapeHtml(reg.pilihanJurusan1);
  const pil2 = escapeHtml(reg.pilihanJurusan2);
  const petugas = escapeHtml(reg.petugasPendaftaran);
  const tglDaftar = escapeHtml(formatTglIndo(reg.timestamp));

  const renderBlangkoPendaftaran = () => `
    <div class="form-box">
      ${renderKopSurat(`
        <div class="np-box">
          <div class="np-label">No. Pendaftaran</div>
          <div class="np-val">${np}</div>
        </div>
      `)}
      <div class="form-title">
        <div>FORMULIR PENDAFTARAN</div>
        <div class="form-sub">SISTEM PENERIMAAN MURID BARU TAHUN AJARAN ${TAHUN_AJARAN}</div>
      </div>

      <table class="data-table">
        <tr><td class="lbl">Nama Lengkap</td><td class="sep">:</td><td class="val"><strong>${nama}</strong></td></tr>
        <tr><td class="lbl">Tempat/Tanggal Lahir</td><td class="sep">:</td><td class="val">${ttl}</td></tr>
        <tr><td class="lbl">Jenis Kelamin</td><td class="sep">:</td><td class="val">${jk}</td></tr>
        <tr><td class="lbl">Agama</td><td class="sep">:</td><td class="val">${agama}</td></tr>
        <tr><td class="lbl">Alamat, Tempat Tinggal</td><td class="sep">:</td><td class="val">${alamat}</td></tr>
        <tr><td class="lbl">No. HP/WA Siswa</td><td class="sep">:</td><td class="val">${hpSiswa}</td></tr>
        <tr><td class="lbl">Nama Orangtua/wali</td><td class="sep">:</td><td class="val">${namaOrtu}</td></tr>
        <tr><td class="lbl">No. HP/WA Orangtua/wali</td><td class="sep">:</td><td class="val">${hpOrtu}</td></tr>
        <tr><td class="lbl">Asal Sekolah/SMP/MTs/Sederajat</td><td class="sep">:</td><td class="val">${asalSekolah}</td></tr>
        <tr><td class="lbl">Tahun Lulus</td><td class="sep">:</td><td class="val">${tahunLulus}</td></tr>
        <tr><td colspan="3" class="sec-head">PILIHAN JURUSAN/KOMPETENSI KEAHLIAN</td></tr>
        <tr><td class="lbl">Pilihan Jurusan ke 1</td><td class="sep">:</td><td class="val"><strong>${pil1}</strong></td></tr>
        <tr><td class="lbl">Pilihan Jurusan ke 2</td><td class="sep">:</td><td class="val">${pil2}</td></tr>
      </table>

      <div class="ttd-row">
        <div class="ttd-col">
          <div>Petugas Pendaftaran</div>
          <div>SPMB SMK Dwija Praja</div>
          <div class="ttd-gap"></div>
          <div>( <strong>${petugas}</strong> )</div>
        </div>
        <div class="ttd-col">
          <div>Pekalongan, ${tglDaftar}</div>
          <div>Calon Peserta Didik</div>
          <div class="ttd-gap"></div>
          <div>( <strong>${nama}</strong> )</div>
        </div>
      </div>
    </div>
  `;

  const printWindow = window.open('', '_blank', 'width=850,height=950');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8" />
      <title>Formulir Pendaftaran - ${np}</title>
      <style>
        @page { size: F4 portrait; margin: 8mm 12mm; }
        body { font-family: 'Times New Roman', serif; color: #000; margin: 0; padding: 0; font-size: 11px; }
        .form-box { border: 1.5px solid #000; padding: 8px 14px; }
        .kop-wrap { display: flex; align-items: center; border-bottom: 2.5px double #000; padding-bottom: 5px; margin-bottom: 6px; gap: 10px; }
        .kop-logo { width: 52px; height: 52px; object-fit: contain; }
        .kop-text { flex: 1; text-align: center; }
        .kop-yayasan { font-size: 11px; font-weight: bold; }
        .kop-sekolah { font-size: 15px; font-weight: bold; letter-spacing: 0.5px; }
        .kop-alamat, .kop-web { font-size: 9.5px; }
        .np-box { border: 1.5px solid #000; padding: 4px 8px; text-align: center; min-width: 115px; }
        .np-label { font-size: 9px; font-weight: bold; border-bottom: 1px solid #000; padding-bottom: 2px; margin-bottom: 3px; }
        .np-val { font-size: 11px; font-weight: bold; }
        .form-title { text-align: center; font-weight: bold; font-size: 12px; margin-bottom: 6px; }
        .form-sub { font-size: 11px; }
        .data-table { width: 100%; border-collapse: collapse; }
        .data-table td { padding: 2px 3px; vertical-align: top; line-height: 1.28; }
        .data-table td.lbl { width: 34%; }
        .data-table td.sep { width: 2%; }
        .sec-head { font-weight: bold; padding-top: 5px !important; text-decoration: underline; }
        .ttd-row { display: flex; justify-content: space-between; margin-top: 10px; text-align: center; padding: 0 24px; }
        .ttd-col { width: 42%; }
        .ttd-gap { height: 36px; }
        .cut-line {
          border-top: 1.5px dashed #000;
          margin: 10px 0;
          text-align: center;
          position: relative;
          height: 10px;
        }
        .cut-line span {
          background: #fff;
          padding: 0 10px;
          font-size: 9.5px;
          font-style: italic;
          position: relative;
          top: -8px;
        }
      </style>
    </head>
    <body>
      ${renderBlangkoPendaftaran()}
      <div class="cut-line"><span>✂ Potong disini</span></div>
      ${renderBlangkoPendaftaran()}
      <script>
        window.onload = function() { window.focus(); window.print(); };
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
};

export const cetakBuktiWawancara = (
  wawancara: Partial<WawancaraRecord>,
  student?: Partial<StudentRegistration> | null,
  tanggalOverride?: string,
  batasRegOverride?: string
) => {
  const noPend = escapeHtml(student?.nomorPendaftaran || wawancara.nomorPendaftaran);
  const nama = escapeHtml(student?.nama || wawancara.namaSiswa);
  const ttl = student?.tempatLahir
    ? `${escapeHtml(student.tempatLahir)}, ${escapeHtml(formatTglIndo(student.tanggalLahir))}`
    : '-';
  const nik = escapeHtml(wawancara.nik);
  const tempatTinggal = escapeHtml(wawancara.tempatTinggal);
  const alamatFull = student
    ? `${escapeHtml(student.alamat)}, ${escapeHtml(student.desa)} RT: ${escapeHtml(student.rT)} RW: ${escapeHtml(student.rW)} Kecamatan ${escapeHtml(student.kecamatan)}, ${escapeHtml(student.kabupatenKota)} Provinsi ${escapeHtml(student.provinsi)}`
    : '-';

  const asalSekolah = escapeHtml(student?.asalSekolah);
  const tahunLulus = escapeHtml(student?.tahunLulus);
  const nisn = escapeHtml(wawancara.nisn);
  const agama = escapeHtml(student?.agama);
  const kewarganegaraan = escapeHtml(wawancara.kewarganegaraan);
  const noHpSiswa = escapeHtml(student?.teleponSiswa || student?.telepon);

  const namaAyah = escapeHtml(wawancara.namaAyah);
  const kebAyah = escapeHtml(wawancara.keberadaanAyah);
  const pekAyah = escapeHtml(wawancara.pekerjaanAyah);
  const pengAyah = escapeHtml(wawancara.penghasilanAyah);
  const pendAyah = escapeHtml(wawancara.pendidikanAyah);

  const namaIbu = escapeHtml(wawancara.namaIbu);
  const kebIbu = escapeHtml(wawancara.keberadaanIbu);
  const pekIbu = escapeHtml(wawancara.pekerjaanIbu);
  const pengIbu = escapeHtml(wawancara.penghasilanIbu);
  const pendIbu = escapeHtml(wawancara.pendidikanIbu);

  const anakKe = escapeHtml(wawancara.anakKe);
  const jmlSaudara = escapeHtml(wawancara.jumlahSaudara);
  const sumberBiaya = escapeHtml(wawancara.sumberPembiayaan);
  const noHpOrtu = escapeHtml(wawancara.teleponOrtuWali || student?.teleponOrtuWali);

  const kks = escapeHtml(wawancara.penerimaKKS);
  const kps = escapeHtml(wawancara.penerimaKPS);
  const kip = escapeHtml(wawancara.penerimaKIP);
  const namaKip = escapeHtml(wawancara.namaKIP);

  const pil1 = escapeHtml(student?.pilihanJurusan1);
  const pil2 = escapeHtml(student?.pilihanJurusan2);
  const disabilitas = escapeHtml(wawancara.berkebutuhanKhusus);
  const butaWarna = escapeHtml(wawancara.butaWarna);
  const jarak = escapeHtml(wawancara.jarakSekolah);
  const waktuTempuh = wawancara.waktuTempuh ? `${escapeHtml(wawancara.waktuTempuh)} menit` : '-';
  const moda = escapeHtml(wawancara.modaTransportasi);
  const motivasi = escapeHtml(wawancara.motivasiSekolah);
  const petugasWawancara = escapeHtml(wawancara.petugasWawancara);

  const tanggalCetak = escapeHtml(tanggalOverride || formatTglIndo(wawancara.timestamp));
  const batasReg = escapeHtml(
    batasRegOverride ||
      formatTglIndo(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString())
  );

  const printWindow = window.open('', '_blank', 'width=900,height=950');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8" />
      <title>Bukti Tes Wawancara & Surat Diterima - ${noPend}</title>
      <style>
        @page { size: A4 portrait; margin: 12mm 15mm; }
        body { font-family: 'Times New Roman', serif; color: #000; margin: 0; padding: 0; font-size: 11.5px; line-height: 1.35; }
        .page { page-break-after: always; }
        .page:last-child { page-break-after: auto; }
        .doc-title { text-align: center; font-weight: bold; font-size: 13.5px; margin-bottom: 10px; text-transform: uppercase; border-bottom: 2px solid #000; padding-bottom: 6px; }
        .sec-bar { background: #e2e8f0; font-weight: bold; padding: 3px 8px; border: 1px solid #000; margin-top: 8px; margin-bottom: 4px; font-size: 11px; text-transform: uppercase; }
        .two-col { display: flex; gap: 14px; }
        .col-half { width: 50%; }
        table.tbl { width: 100%; border-collapse: collapse; }
        table.tbl td { padding: 2px 3px; vertical-align: top; }
        table.tbl td.l { width: 42%; }
        table.tbl td.s { width: 3%; }
        .sub-title { font-weight: bold; text-decoration: underline; margin: 3px 0; font-size: 11px; }
        .pernyataan-box { border: 1px solid #000; padding: 8px 12px; margin-top: 8px; }
        .pernyataan-box ol { margin: 4px 0 0 18px; padding: 0; }
        .pernyataan-box li { margin-bottom: 2px; }
        .ttd-wrap { display: flex; justify-content: space-between; margin-top: 14px; text-align: center; padding: 0 20px; }
        .ttd-box { width: 44%; }
        .ttd-space { height: 48px; }

        /* Halaman 2: Surat Pernyataan Diterima */
        .kop-wrap { display: flex; align-items: center; border-bottom: 3px double #000; padding-bottom: 8px; margin-bottom: 16px; gap: 12px; }
        .kop-logo { width: 68px; height: 68px; object-fit: contain; }
        .kop-text { flex: 1; text-align: center; }
        .kop-yayasan { font-size: 13px; font-weight: bold; }
        .kop-sekolah { font-size: 18px; font-weight: bold; letter-spacing: 1px; }
        .kop-alamat, .kop-web { font-size: 10.5px; }
        .sk-title { text-align: center; font-weight: bold; font-size: 14px; margin: 14px 0 18px; text-decoration: underline; }
        .sk-body { font-size: 12.5px; line-height: 1.6; }
        .bio-table { width: 100%; margin: 12px 0 16px 16px; font-size: 12.5px; border-collapse: collapse; }
        .bio-table td { padding: 4px 4px; vertical-align: top; }
        .bio-table td.bl { width: 32%; }
        .bio-table td.bs { width: 3%; }
        .diterima-box {
          text-align: center;
          font-size: 22px;
          font-weight: bold;
          letter-spacing: 4px;
          border: 2.5px solid #000;
          padding: 10px 24px;
          width: 240px;
          margin: 14px auto 18px;
        }
        .kepsek-wrap { display: flex; justify-content: flex-end; margin-top: 24px; }
        .kepsek-box { width: 260px; text-align: left; font-size: 12.5px; }
        .kepsek-space { height: 68px; }
        .info-penting {
          margin-top: 28px;
          border: 1.5px solid #000;
          padding: 10px 14px;
          background: #f8fafc;
          font-size: 12px;
        }
        .info-penting strong.hdr { display: block; font-size: 12.5px; margin-bottom: 4px; text-decoration: underline; }
      </style>
    </head>
    <body>
      <!-- HALAMAN 1: HASIL TES WAWANCARA -->
      <div class="page">
        <div class="doc-title">
          TES WAWANCARA<br/>
          CALON PESERTA DIDIK BARU SMK DWIJA PRAJA PEKALONGAN
        </div>

        <div class="sec-bar">DATA DIRI</div>
        <div class="two-col">
          <div class="col-half">
            <table class="tbl">
              <tr><td class="l">No. Pendaftaran</td><td class="s">:</td><td><strong>${noPend}</strong></td></tr>
              <tr><td class="l">Nama Lengkap</td><td class="s">:</td><td><strong>${nama}</strong></td></tr>
              <tr><td class="l">Tempat, Tanggal Lahir</td><td class="s">:</td><td>${ttl}</td></tr>
              <tr><td class="l">NIK</td><td class="s">:</td><td>${nik}</td></tr>
              <tr><td class="l">Tempat Tinggal</td><td class="s">:</td><td>${tempatTinggal}</td></tr>
              <tr><td class="l">Alamat</td><td class="s">:</td><td>${alamatFull}</td></tr>
            </table>
          </div>
          <div class="col-half">
            <table class="tbl">
              <tr><td class="l">Asal Sekolah</td><td class="s">:</td><td>${asalSekolah}</td></tr>
              <tr><td class="l">Tahun Lulus</td><td class="s">:</td><td>${tahunLulus}</td></tr>
              <tr><td class="l">NISN</td><td class="s">:</td><td>${nisn}</td></tr>
              <tr><td class="l">Agama</td><td class="s">:</td><td>${agama}</td></tr>
              <tr><td class="l">Kewarganegaraan</td><td class="s">:</td><td>${kewarganegaraan}</td></tr>
              <tr><td class="l">No. HP/WA</td><td class="s">:</td><td>${noHpSiswa}</td></tr>
            </table>
          </div>
        </div>

        <div class="sec-bar">DATA ORANG TUA/WALI MURID</div>
        <div class="two-col">
          <div class="col-half">
            <div class="sub-title">DATA AYAH KANDUNG</div>
            <table class="tbl">
              <tr><td class="l">Nama</td><td class="s">:</td><td>${namaAyah}</td></tr>
              <tr><td class="l">Keberadaan</td><td class="s">:</td><td>${kebAyah}</td></tr>
              <tr><td class="l">Pekerjaan</td><td class="s">:</td><td>${pekAyah}</td></tr>
              <tr><td class="l">Besar Penghasilan</td><td class="s">:</td><td>${pengAyah}</td></tr>
              <tr><td class="l">Pendidikan</td><td class="s">:</td><td>${pendAyah}</td></tr>
            </table>
          </div>
          <div class="col-half">
            <div class="sub-title">DATA IBU KANDUNG</div>
            <table class="tbl">
              <tr><td class="l">Nama</td><td class="s">:</td><td>${namaIbu}</td></tr>
              <tr><td class="l">Keberadaan</td><td class="s">:</td><td>${kebIbu}</td></tr>
              <tr><td class="l">Pekerjaan</td><td class="s">:</td><td>${pekIbu}</td></tr>
              <tr><td class="l">Besar Penghasilan</td><td class="s">:</td><td>${pengIbu}</td></tr>
              <tr><td class="l">Pendidikan</td><td class="s">:</td><td>${pendIbu}</td></tr>
            </table>
          </div>
        </div>

        <div class="two-col" style="margin-top: 6px; border-top: 1px dashed #94a3b8; padding-top: 4px;">
          <div class="col-half">
            <table class="tbl">
              <tr><td class="l">Anak ke</td><td class="s">:</td><td>${anakKe}</td></tr>
              <tr><td class="l">Sumber Pembiayaan</td><td class="s">:</td><td>${sumberBiaya}</td></tr>
            </table>
          </div>
          <div class="col-half">
            <table class="tbl">
              <tr><td class="l">Jumlah Saudara</td><td class="s">:</td><td>${jmlSaudara}</td></tr>
              <tr><td class="l">No. HP/WA Orangtua/Wali</td><td class="s">:</td><td>${noHpOrtu}</td></tr>
            </table>
          </div>
        </div>

        <div class="sec-bar">JENIS BANTUAN PENDIDIKAN DARI PEMERINTAH</div>
        <div class="two-col">
          <div class="col-half">
            <table class="tbl">
              <tr><td class="l">Kartu Keluarga Sejahtera</td><td class="s">:</td><td>${kks}</td></tr>
              <tr><td class="l">Penerima KPS/PKH</td><td class="s">:</td><td>${kps}</td></tr>
            </table>
          </div>
          <div class="col-half">
            <table class="tbl">
              <tr><td class="l">Penerima KIP</td><td class="s">:</td><td>${kip}</td></tr>
              <tr><td class="l">KIP atas nama</td><td class="s">:</td><td>${namaKip}</td></tr>
            </table>
          </div>
        </div>

        <div class="sec-bar">DATA PENDAFTARAN</div>
        <div class="two-col">
          <div class="col-half">
            <table class="tbl">
              <tr><td class="l">Pilihan Jurusan ke 1</td><td class="s">:</td><td><strong>${pil1}</strong></td></tr>
              <tr><td class="l">Pilihan Jurusan ke 2</td><td class="s">:</td><td>${pil2}</td></tr>
              <tr><td class="l">Jarak tempuh dari rumah</td><td class="s">:</td><td>${jarak}</td></tr>
              <tr><td class="l">Moda Transportasi</td><td class="s">:</td><td>${moda}</td></tr>
            </table>
          </div>
          <div class="col-half">
            <table class="tbl">
              <tr><td class="l">Disabilitas</td><td class="s">:</td><td>${disabilitas}</td></tr>
              <tr><td class="l">Buta Warna</td><td class="s">:</td><td>${butaWarna}</td></tr>
              <tr><td class="l">Waktu tempuh dari rumah</td><td class="s">:</td><td>${waktuTempuh}</td></tr>
              <tr><td class="l">Motivasi</td><td class="s">:</td><td>${motivasi}</td></tr>
            </table>
          </div>
        </div>

        <div class="pernyataan-box">
          <strong>PERNYATAAN CALON PESERTA DIDIK BARU</strong>
          <div>Saya yang bertanda tangan di bawah ini adalah calon peserta didik baru di SMK Dwija Praja Pekalongan, menyatakan:</div>
          <ol>
            <li>Sanggup mematuhi tata tertib yang berlaku di SMK Dwija Praja</li>
            <li>Sanggup berperilaku santun dan menjaga nama baik SMK Dwija Praja</li>
            <li>Sanggup memenuhi administrasi dan pembiayaan yang ditetapkan oleh SMK Dwija Praja</li>
          </ol>
        </div>

        <div class="ttd-wrap">
          <div class="ttd-box">
            <div>Mengetahui</div>
            <div>Petugas Wawancara</div>
            <div class="ttd-space"></div>
            <div>( <strong>${petugasWawancara}</strong> )</div>
          </div>
          <div class="ttd-box">
            <div>Pekalongan, ${tanggalCetak}</div>
            <div>Calon Peserta Didik Baru</div>
            <div class="ttd-space"></div>
            <div>( <strong>${nama}</strong> )</div>
          </div>
        </div>
      </div>

      <!-- HALAMAN 2: SURAT PERNYATAAN DITERIMA -->
      <div class="page">
        ${renderKopSurat()}

        <div class="sk-title">
          SURAT PERNYATAAN DITERIMA<br/>
          SEBAGAI PESERTA DIDIK BARU SMK DWIJA PRAJA
        </div>

        <div class="sk-body">
          <p>
            Berdasarkan hasil tes wawancara dan kesanggupan dalam mengikuti peraturan dan ketentuan yang berlaku di SMK Dwija Praja maka calon Peserta Didik Baru di bawah ini:
          </p>

          <table class="bio-table">
            <tr><td class="bl">Nama Calon Peserta Didik</td><td class="bs">:</td><td><strong>${nama}</strong></td></tr>
            <tr><td class="bl">Nomor Pendaftaran</td><td class="bs">:</td><td><strong>${noPend}</strong></td></tr>
            <tr><td class="bl">Tempat Tanggal Lahir</td><td class="bs">:</td><td>${ttl}</td></tr>
            <tr><td class="bl">Alamat</td><td class="bs">:</td><td>${alamatFull}</td></tr>
          </table>

          <p>
            Kepala SMK Dwija Praja menyatakan bahwa calon Peserta Didik tersebut dinyatakan:
          </p>

          <div class="diterima-box">DITERIMA</div>

          <p>
            Untuk selanjutnya segera daftar ulang/registrasi mulai pada tanggal <strong>${tanggalCetak}</strong> sampai dengan <strong>${batasReg}</strong>. Jika melewati batas waktu tersebut segera hubungi Panitia SPMB untuk mengajukan kelonggaran.
          </p>
        </div>

        <div class="kepsek-wrap">
          <div class="kepsek-box">
            <div>Pekalongan, ${tanggalCetak}</div>
            <div>Kepala SMK Dwija Praja</div>
            <div class="kepsek-space"></div>
            <div><strong><u>Achmad Harry Febriyatno, S.Pd.</u></strong></div>
          </div>
        </div>

        <div class="info-penting">
          <strong class="hdr">INFO PENTING!</strong>
          Calon siswa wajib hadir pada Hari/Tanggal: <strong>Jum’at, 10 Juli ${TAHUN_1}</strong> Pukul : <strong>07.00 WIB</strong> dengan berpakaian seragam Pramuka sekolah asal (SMP/MTs).
        </div>
      </div>

      <script>
        window.onload = function() { window.focus(); window.print(); };
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
};
