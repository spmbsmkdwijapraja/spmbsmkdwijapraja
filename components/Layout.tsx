import React from 'react';
import { Link } from 'react-router-dom';

const getAcademicYear = (): string => {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  if (month >= 10) {
    return `${year + 1}/${year + 2}`;
  }
  return `${year}/${year + 1}`;
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const academicYear = getAcademicYear();

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-50 bg-blue-900 text-white shadow-md transform-gpu">
        <div className="container mx-auto px-3 sm:px-4 py-2.5 md:py-5 flex flex-col md:flex-row justify-between items-center gap-2 md:gap-0">
          <Link to="/" className="flex items-center space-x-2.5 md:space-x-3">
            <div className="bg-white p-1 rounded-lg md:rounded-xl shadow-sm flex items-center justify-center shrink-0">
              <img
                src="https://lh3.googleusercontent.com/d/1AGONAcojSECaZa88reEkEuBi9SB6w1bA=w200"
                alt="Logo SMK Dwija Praja"
                className="w-7 h-7 md:w-9 md:h-9 object-contain"
              />
            </div>
            <div>
              <h1 className="text-base sm:text-lg md:text-xl font-bold tracking-tight leading-tight">
                SPMB SMK DWIJA PRAJA
              </h1>
              <p className="text-[10px] md:text-xs text-blue-200 tracking-wider md:tracking-widest leading-tight">
                Sistem Penerimaan Murid Baru
              </p>
            </div>
          </Link>

          <nav className="flex items-center justify-center gap-1.5 sm:gap-2.5 md:gap-4 text-xs md:text-sm font-medium w-full md:w-auto">
            <Link
              to="/"
              className="hover:text-blue-200 transition-colors duration-150 px-2.5 md:px-3 py-1.5 flex items-center justify-center h-8 md:h-10 whitespace-nowrap"
            >
              Beranda
            </Link>
            <Link
              to="/register"
              className="bg-blue-600 px-3.5 md:px-5 py-1.5 md:py-2.5 rounded-full hover:bg-blue-500 transition-colors duration-150 shadow-sm flex items-center justify-center h-8 md:h-10 whitespace-nowrap"
            >
              Daftar Sekarang
            </Link>
            <Link
              to="/wawancara"
              className="bg-amber-500 text-slate-950 font-bold px-3.5 md:px-5 py-1.5 md:py-2.5 rounded-full hover:bg-amber-400 transition-colors duration-150 shadow-sm flex items-center justify-center h-8 md:h-10 whitespace-nowrap"
            >
              Wawancara
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-grow">{children}</main>

      <footer className="bg-slate-950 text-slate-300 pt-16 pb-10 border-t border-slate-800 transform-gpu [contain:paint]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-slate-800">
            {/* Kolom 1: Profil Sekolah */}
            <div className="space-y-3">
              <h3 className="text-lg font-black text-white tracking-wide">
                SMK DWIJA PRAJA KOTA PEKALONGAN
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Sekolah Mitra Pemerintah Provinsi Jawa Tengah. Mewujudkan generasi terampil, berkarakter, dan siap bersaing di dunia usaha maupun dunia industri.
              </p>
            </div>

            {/* Kolom 2: Sekretariat & Informasi Kontak */}
            <div className="space-y-3">
              <h4 className="text-sm font-black uppercase tracking-wider text-white">
                Sekretariat &amp; Kontak SPMB
              </h4>
              <ul className="text-sm text-slate-400 space-y-2.5">
                <li className="flex items-start gap-2.5">
                  <svg
                    className="w-4 h-4 mt-0.5 text-blue-400 shrink-0 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <span>Jl. Sriwijaya No. 9, Kota Pekalongan, Jawa Tengah</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <svg
                    className="w-4 h-4 text-emerald-400 shrink-0 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  <a
                    href="https://wa.me/6285786903712"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-emerald-400 transition-colors duration-150"
                  >
                    085786903712 (Bp. Bayu Bimantoro, S.Pd.)
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <svg
                    className="w-4 h-4 text-emerald-400 shrink-0 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  <a
                    href="https://wa.me/6285225620640"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-emerald-400 transition-colors duration-150"
                  >
                    085225620640 (Bp. Eko Nugroho R.,S.Kom.)
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <svg
                    className="w-4 h-4 text-blue-400 shrink-0 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <a
                    href="mailto:ppdbsmkdwijapraja@gmail.com"
                    className="hover:text-white transition-colors duration-150"
                  >
                    ppdbsmkdwijapraja@gmail.com
                  </a>
                </li>
              </ul>
              <p className="text-xs text-slate-500 pt-1">
                Layanan Pendaftaran Langsung: Senin – Sabtu, 07.30 – 14.00 WIB
              </p>
            </div>

            {/* Kolom 3: Tautan Cepat */}
            <div className="space-y-3">
              <h4 className="text-sm font-black uppercase tracking-wider text-white">
                Tautan Cepat
              </h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <Link
                    to="/register"
                    className="hover:text-blue-400 transition-colors duration-150"
                  >
                    Formulir Pendaftaran Online
                  </Link>
                </li>
                <li>
                  <Link
                    to="/wawancara"
                    className="hover:text-amber-400 transition-colors duration-150"
                  >
                    Formulir Tes Wawancara
                  </Link>
                </li>
                <li>
                  <Link
                    to="/cek-status"
                    className="hover:text-emerald-400 transition-colors duration-150"
                  >
                    Cek Status &amp; Unduh Bukti PDF
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              &copy; {new Date().getFullYear()} Panitia SPMB SMK Dwija Praja Kota Pekalongan. Hak Cipta Dilindungi. • Tahun Ajaran {academicYear}
            </p>
            <div className="group">
              <Link
                to="/admin/login"
                className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-blue-400 font-bold px-4 py-2 transition-opacity duration-200 rounded block"
              >
                Admin Panel
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
