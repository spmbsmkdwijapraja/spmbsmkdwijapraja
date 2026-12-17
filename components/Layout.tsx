import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const SPMB_EMAIL = 'spmbsmkdwijapraja@gmail.com';
const EMAIL_SUBJECT = 'Informasi SPMB SMK Dwija Praja';

const mailtoUrl = `mailto:${SPMB_EMAIL}?subject=${encodeURIComponent(EMAIL_SUBJECT)}`;
const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
  SPMB_EMAIL
)}&su=${encodeURIComponent(EMAIL_SUBJECT)}`;

const getAcademicYear = (): string => {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  if (month >= 10) {
    return `${year + 1}/${year + 2}`;
  }
  return `${year}/${year + 1}`;
};

const WhatsAppIcon: React.FC = () => (
  <svg
    className="w-4 h-4 text-emerald-400 shrink-0 pointer-events-none"
    fill="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const academicYear = getAcademicYear();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent));

    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
                  <a
                    href="https://maps.app.goo.gl/95TRjd7Q3iNW3suy7"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Buka lokasi di Google Maps"
                    className="hover:text-blue-400 transition-colors duration-150"
                  >
                    Jl. Sriwijaya No. 9, Kota Pekalongan, Jawa Tengah
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <WhatsAppIcon />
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
                  <WhatsAppIcon />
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
                    href={isMobile ? mailtoUrl : gmailComposeUrl}
                    target={isMobile ? undefined : '_blank'}
                    rel={isMobile ? undefined : 'noopener noreferrer'}
                    title="Kirim email ke panitia SPMB"
                    className="hover:text-blue-400 transition-colors duration-150"
                  >
                    {SPMB_EMAIL}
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
            <div className="group md:mr-14">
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

      {/* Tombol Kembali ke Atas */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Kembali ke atas"
        title="Kembali ke atas"
        aria-hidden={!showScrollTop}
        tabIndex={showScrollTop ? 0 : -1}
        className={`fixed bottom-5 right-5 md:bottom-6 md:right-6 z-40 p-3 rounded-full bg-blue-600 hover:bg-blue-500 active:scale-95 text-white shadow-lg border border-blue-400/30 transition-all duration-300 cursor-pointer ${
          showScrollTop
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
            d="M12 19V5m0 0l-7 7m7-7l7 7"
          />
        </svg>
      </button>
    </div>
  );
};

export default Layout;
