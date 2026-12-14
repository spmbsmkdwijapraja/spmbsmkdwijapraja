import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const getAcademicYear = (): string => {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  if (month >= 10) {
    return `${year + 1}/${year + 2}`;
  } else {
    return `${year}/${year + 1}`;
  }
};

const JURUSAN_CARDS = [
  {
    kode: 'DKV',
    nama: 'Desain Komunikasi Visual',
    deskripsi:
      'Mempelajari desain grafis, ilustrasi digital, fotografi, videografi, UI/UX, dan produksi konten kreatif berbasis standar industri.',
    prospek: 'Desainer Grafis, Content Creator, Video Editor, Fotografer, UI/UX Designer',
    warna: 'from-blue-600 to-cyan-500',
    iconBg: 'bg-blue-50 text-blue-600 border-blue-100 group-hover:bg-blue-600 group-hover:text-white',
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 20h9M16.5 3.5a2.121 2.121 0 113 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
  {
    kode: 'TKL',
    nama: 'Teknik Ketenagalistrikan',
    deskripsi:
      'Menguasai instalasi listrik penerangan, tenaga industri, sistem otomasi PLC, perawatan panel listrik, serta keselamatan kerja kelistrikan.',
    prospek: 'Teknisi Instalasi Industri, Operator Otomasi & PLC, Teknisi Pemeliharaan Listrik',
    warna: 'from-amber-500 to-orange-500',
    iconBg: 'bg-amber-50 text-amber-600 border-amber-100 group-hover:bg-amber-500 group-hover:text-white',
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    kode: 'TPFL',
    nama: 'Teknik Pengelasan dan Fabrikasi Logam',
    deskripsi:
      'Praktik pengelasan SMAW, GMAW/MIG, GTAW/TIG, pembacaan gambar teknik konstruksi baja, dan fabrikasi komponen logam presisi.',
    prospek: 'Welder Bersertifikat, Fabrikator Konstruksi Baja, Quality Control Pengelasan',
    warna: 'from-emerald-600 to-teal-500',
    iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white',
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
      </svg>
    ),
  },
  {
    kode: 'TO',
    nama: 'Teknik Otomotif',
    deskripsi:
      'Perawatan dan perbaikan mesin kendaraan ringan, sistem kelistrikan otomotif, sasis, pemindah tenaga, serta diagnostik injeksi modern.',
    prospek: 'Mekanik Bengkel Resmi, Teknisi Diagnostik Otomotif, Wirausaha Bengkel',
    warna: 'from-indigo-600 to-purple-600',
    iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white',
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
      </svg>
    ),
  },
];

const FAQ_LIST = [
  {
    tanya: 'Apakah benar uang gedung gratis (Rp 0)?',
    jawab:
      'Benar. Calon peserta didik baru dibebaskan dari biaya uang gedung (Rp 0) sesuai ketentuan program SPMB SMK Dwija Praja Kota Pekalongan. Untuk rincian administrasi pendaftaran dan daftar ulang dapat ditanyakan langsung kepada panitia SPMB saat wawancara.',
  },
  {
    tanya: 'Apa saja yang perlu dibawa saat mengikuti Tes Wawancara?',
    jawab:
      'Calon siswa wajib mencetak bukti pendaftaran online, membawa fotokopi Kartu Keluarga (KK), Akta Kelahiran, fotokopi kartu KIP/PKH/KKS (jika memiliki), serta mengenakan seragam Pramuka sekolah asal (SMP/MTs).',
  },
  {
    tanya: 'Bagaimana jika lupa mengunduh bukti pendaftaran PDF setelah mengisi formulir?',
    jawab:
      'Silakan buka menu "Cek Status & Bukti", masukkan Nomor Pendaftaran atau Nama Lengkap Anda, lalu klik tombol Unduh Bukti Pendaftaran (PDF) kapan saja.',
  },
  {
    tanya: 'Apakah boleh mendaftar langsung di sekolah jika terkendala jaringan?',
    jawab:
      'Boleh. Panitia SPMB siap membantu pengisian formulir dan pencetakan bukti pendaftaran secara langsung di Sekretariat SPMB SMK Dwija Praja, Jl. Sriwijaya No. 9, Kota Pekalongan.',
  },
];

const Home: React.FC = () => {
  const academicYear = getAcademicYear();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const scrollToProsedur = (e: React.MouseEvent) => {
    e.preventDefault();
    const element = document.getElementById('prosedur');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative pt-12 pb-24 md:pt-14 md:pb-28 bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.28),_transparent_60%)]"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/90 to-slate-950"></div>

        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="animate-fadeIn">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-bold tracking-wider uppercase mb-6">
              SMK Dwija Praja Kota Pekalongan • Sekolah Mitra Jawa Tengah
            </div>
            <h2 className="text-4xl md:text-7xl font-extrabold text-white mb-6 leading-tight tracking-tight">
              Masa Depan Cerah <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                Dimulai Dari Sini
              </span>
            </h2>
            <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
              Penerimaan Murid Baru Tahun Ajaran{' '}
              <span className="text-white font-bold">{academicYear}</span> telah
              dibuka. Daftarkan putra-putri Anda melalui sistem online kami yang
              terintegrasi dan modern.
            </p>

            {/* 2 Tombol Utama Terfokus */}
            <div className="flex flex-col sm:flex-row justify-center gap-3.5 max-w-xl mx-auto">
              <Link
                to="/register"
                className="flex-1 px-8 py-4 bg-blue-600 text-white rounded-2xl font-extrabold text-base md:text-lg hover:bg-blue-500 shadow-2xl shadow-blue-600/30 transition transform hover:-translate-y-0.5 active:scale-95"
              >
                Daftar Sekarang →
              </Link>
              <Link
                to="/cek-status"
                className="flex-1 px-8 py-4 bg-white/10 backdrop-blur-md text-white border border-white/25 rounded-2xl font-bold text-base md:text-lg hover:bg-white/20 shadow-xl transition transform hover:-translate-y-0.5 active:scale-95"
              >
                Cek Status &amp; Bukti
              </Link>
            </div>

            {/* Tautan Sekunder */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm font-semibold text-slate-300">
              <Link
                to="/wawancara"
                className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 underline underline-offset-4 transition"
              >
                Sudah daftar? Lanjut Tes Wawancara
              </Link>
              <span className="text-slate-600 hidden sm:inline">•</span>
              <button
                type="button"
                onClick={scrollToProsedur}
                className="hover:text-white underline underline-offset-4 transition"
              >
                Lihat Alur Pendaftaran
              </button>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-white to-transparent"></div>
      </section>

      {/* Stats Section */}
      <section className="relative -mt-10 z-20">
        <div className="container mx-auto px-4">
          <div className="bg-blue-600 rounded-[2.5rem] p-7 md:p-11 shadow-2xl shadow-blue-600/40">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 text-center text-white items-center">
              <div className="space-y-1.5">
                <div className="text-3xl md:text-4xl font-black leading-none">3000+</div>
                <div className="text-xs md:text-sm text-blue-100 font-bold">
                  Lulusan Terserap Kerja
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-3xl md:text-4xl font-black leading-none">25+</div>
                <div className="text-xs md:text-sm text-blue-100 font-bold">
                  Mitra Industri &amp; DUDI
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-3xl md:text-4xl font-black leading-none">Rp 0</div>
                <div className="text-xs md:text-sm text-blue-100 font-bold">
                  Bebas Uang Gedung
                </div>
              </div>
              <div className="space-y-1.5 flex flex-col items-center justify-center">
                <div className="h-9 md:h-10 flex items-center justify-center">
                  <img
                    src="https://lh3.googleusercontent.com/d/1GPbGe-8CYDdDI1sU74qQ6HaTXkQF46ln=s0"
                    alt="Logo Jawa Tengah"
                    className="h-9 md:h-10 w-auto object-contain drop-shadow-sm"
                  />
                </div>
                <div className="text-xs md:text-sm text-blue-100 font-bold">
                  Sekolah Mitra Jateng
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Steps Section */}
      <section id="prosedur" className="py-24 scroll-mt-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h3 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 tracking-tight">
              Alur Pendaftaran Online
            </h3>
            <p className="text-slate-500 font-medium max-w-lg mx-auto leading-relaxed">
              Ikuti langkah-langkah mudah di bawah ini untuk mendaftarkan calon
              peserta didik baru.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                title: 'Isi Formulir',
                desc: 'Lengkapi data diri, alamat tempat tinggal, serta kontak orang tua/wali dengan benar.',
                icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
              },
              {
                title: 'Pilih Jurusan',
                desc: 'Tentukan pilihan kompetensi keahlian ke-1 dan ke-2 sesuai minat serta bakat Anda.',
                icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
              },
              {
                title: 'Verifikasi',
                desc: 'Data pendaftaran tersimpan otomatis dan diverifikasi oleh panitia SPMB sekolah.',
                icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
              },
              {
                title: 'Cetak Bukti & Wawancara',
                desc: 'Simpan PDF bukti pendaftaran dan ikuti tes wawancara sesuai jadwal yang tertera.',
                icon: 'M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z',
              },
            ].map((step, idx) => (
              <div
                key={idx}
                className="group bg-white p-8 rounded-[2rem] text-center border border-slate-100 hover:border-blue-100 hover:shadow-2xl hover:shadow-blue-600/10 transition-all duration-500"
              >
                <div className="w-20 h-20 bg-slate-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-8 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-500 transform group-hover:rotate-6">
                  <svg
                    className="w-10 h-10"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d={step.icon}
                    />
                  </svg>
                </div>
                <div className="inline-block px-3 py-1 bg-blue-50 rounded-lg text-[10px] font-black text-blue-600 mb-4 uppercase tracking-widest">
                  Langkah {idx + 1}
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">
                  {step.title}
                </h4>
                <p className="text-sm text-slate-500 leading-relaxed font-medium">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Etalase 4 Kompetensi Keahlian */}
      <section className="py-20 bg-slate-50 border-y border-slate-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <span className="inline-block px-3.5 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-black uppercase tracking-widest mb-3">
              Program Keahlian
            </span>
            <h3 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 tracking-tight">
              4 Kompetensi Keahlian Unggulan
            </h3>
            <p className="text-slate-500 font-medium max-w-2xl mx-auto">
              Kurikulum berbasis industri yang menyiapkan lulusan kompeten, siap kerja, berwirausaha, maupun melanjutkan ke perguruan tinggi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {JURUSAN_CARDS.map((jur) => (
              <div
                key={jur.kode}
                className="group bg-white rounded-3xl p-7 border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3.5 py-1.5 rounded-xl bg-gradient-to-r ${jur.warna} text-white text-xs font-black tracking-wider shadow-sm shrink-0`}
                      >
                        {jur.kode}
                      </span>
                      <h4 className="text-xl font-extrabold text-slate-900 leading-snug">
                        {jur.nama}
                      </h4>
                    </div>
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105 ${jur.iconBg}`}
                    >
                      {jur.icon}
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    {jur.deskripsi}
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 text-xs text-slate-500">
                  <span className="font-bold text-slate-700">Prospek Karir: </span>
                  {jur.prospek}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">
              Pertanyaan yang Sering Diajukan
            </h3>
            <p className="text-slate-500 text-sm font-medium">
              Informasi penting bagi calon peserta didik dan orang tua/wali murid.
            </p>
          </div>

          <div className="space-y-3">
            {FAQ_LIST.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-bold text-slate-800 hover:bg-slate-100/70 transition"
                  >
                    <span>{item.tanya}</span>
                    <span className="text-blue-600 text-xl font-black shrink-0">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-white">
                      {item.jawab}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer Institusional */}
      <footer className="bg-slate-950 text-slate-300 pt-16 pb-10 border-t border-slate-800">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-slate-800">
            <div className="space-y-3">
              <h4 className="text-lg font-black text-white tracking-wide">
                SMK DWIJA PRAJA KOTA PEKALONGAN
              </h4>
              <p className="text-sm text-slate-400 leading-relaxed">
                Sekolah Mitra Pemerintah Provinsi Jawa Tengah. Mewujudkan generasi terampil, berkarakter, dan siap bersaing di dunia usaha maupun dunia industri.
              </p>
            </div>

            <div className="space-y-3">
              <h5 className="text-sm font-black uppercase tracking-wider text-white">
                Sekretariat SPMB
              </h5>
              <p className="text-sm text-slate-400 leading-relaxed">
                Jl. Sriwijaya No. 9, Kota Pekalongan, Jawa Tengah
              </p>
              <p className="text-sm text-slate-400">
                Layanan Pendaftaran Langsung: Senin – Sabtu, 07.30 – 14.00 WIB
              </p>
            </div>

            <div className="space-y-3">
              <h5 className="text-sm font-black uppercase tracking-wider text-white">
                Tautan Cepat
              </h5>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/register" className="hover:text-blue-400 transition">
                    Formulir Pendaftaran Online
                  </Link>
                </li>
                <li>
                  <Link to="/wawancara" className="hover:text-amber-400 transition">
                    Formulir Tes Wawancara
                  </Link>
                </li>
                <li>
                  <Link to="/cek-status" className="hover:text-emerald-400 transition">
                    Cek Status &amp; Unduh Bukti PDF
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="text-slate-500 hover:text-slate-300 transition">
                    Portal Panitia SPMB
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} Panitia SPMB SMK Dwija Praja Kota Pekalongan. Hak Cipta Dilindungi.
            </p>
            <p>Tahun Ajaran {academicYear}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
