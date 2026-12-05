import React, { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { api } from '../services/api';
import { SPREADSHEET_URL } from '../constants';
import { StudentRegistration, WawancaraRecord } from '../types';
import { cetakBuktiPendaftaran, cetakBuktiWawancara } from '../utils/printTemplates';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<StudentRegistration[]>([]);
  const [wawancaraData, setWawancaraData] = useState<WawancaraRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'list' | 'wawancara' | 'stats'>('stats');
  const isLoggedIn = localStorage.getItem('admin_session') === 'true';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [registrations, interviews] = await Promise.all([
        api.getAllRegistrations(),
        api.getAllWawancara(),
      ]);
      setData(registrations);
      setWawancaraData(interviews);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) fetchData();
  }, [isLoggedIn]);

  if (!isLoggedIn) return <Navigate to="/admin/login" />;

  const findMatchedStudent = (regNo: string) => {
    const cleanDigits = (regNo || '').replace(/\D/g, '');
    const targetSuffix = cleanDigits ? ('000' + cleanDigits).slice(-4) : '';
    return (
      data.find(
        (s) =>
          s.nomorPendaftaran.toLowerCase() === (regNo || '').toLowerCase() ||
          (targetSuffix && s.nomorPendaftaran.endsWith('-' + targetSuffix))
      ) || null
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 text-white hidden lg:flex flex-col shadow-2xl">
        <div className="p-8 border-b border-slate-800">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12V12a1 1 0 00.553.894l3.5 1.75a1 1 0 00.894 0l3.5-1.75A1 1 0 0014 12v-1.88l1.69-.724a1 1 0 011.083 1.635l-7 3a1 1 0 01-.788 0l-7-3a1 1 0 011.083-1.635z"></path></svg>
            </div>
            <div className="font-bold text-xl tracking-tight">Admin SPMB</div>
          </div>
          <div className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">Live Database</div>
        </div>
        
        <nav className="flex-grow p-6 space-y-2">
          <button onClick={() => setActiveTab('stats')} className={`w-full text-left px-6 py-4 rounded-2xl transition-all duration-300 flex items-center gap-4 ${activeTab === 'stats' ? 'bg-blue-600 shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7"/></svg>
            Ringkasan
          </button>
          <button onClick={() => setActiveTab('list')} className={`w-full text-left px-6 py-4 rounded-2xl transition-all duration-300 flex items-center gap-4 ${activeTab === 'list' ? 'bg-blue-600 shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
            Data Pendaftar
          </button>
          <button onClick={() => setActiveTab('wawancara')} className={`w-full text-left px-6 py-4 rounded-2xl transition-all duration-300 flex items-center gap-4 ${activeTab === 'wawancara' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20' : 'text-slate-400 hover:bg-slate-800'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
            Data Wawancara
          </button>
        </nav>

        <div className="p-6">
          <button onClick={() => { localStorage.removeItem('admin_session'); navigate('/admin/login'); }} className="w-full py-4 bg-red-600/10 text-red-500 rounded-2xl font-bold hover:bg-red-600/20 transition-all flex items-center justify-center gap-3">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            Keluar Sistem
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-6 lg:p-12 overflow-y-auto max-h-screen">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Dashboard Admin</h2>
            <p className="text-slate-500 mt-1">
              Data sinkron otomatis ke sheet <span className="text-blue-600 font-bold">PENDAFTARAN</span> &amp; <span className="text-amber-600 font-bold">WAWANCARA</span>.
            </p>
          </div>
          <button 
            onClick={fetchData} 
            className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-slate-700 shadow-sm hover:shadow-md hover:bg-slate-50 transition-all"
          >
            <svg className={`w-5 h-5 text-blue-600 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
            Segarkan Data
          </button>
        </header>

        {activeTab === 'stats' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fadeIn">
              <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden group">
                <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] mb-4">Total Pendaftar</p>
                <p className="text-6xl font-black text-slate-900 leading-none">{data.length}</p>
                <div className="mt-6 flex items-center gap-2 text-xs font-bold text-blue-600">
                   Sheet PENDAFTARAN
                </div>
              </div>
              <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden group">
                <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] mb-4">Sudah Wawancara</p>
                <p className="text-6xl font-black text-slate-900 leading-none">{wawancaraData.length}</p>
                <div className="mt-6 flex items-center gap-2 text-xs font-bold text-amber-600">
                   Sheet WAWANCARA
                </div>
              </div>
              <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden group">
                <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] mb-4">Grup Terakhir</p>
                <p className="text-6xl font-black text-slate-900 leading-none">{Math.floor((data.length - 1) / 200) + 1 || 1}</p>
                <div className="mt-6 flex items-center gap-2 text-xs font-bold text-slate-500">
                   Tiap 200 orang ganti jadwal
                </div>
              </div>
            </div>
            
            <div className="bg-slate-900 p-12 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
               <h3 className="text-3xl font-black mb-4">Rekapitulasi Spreadsheet</h3>
               <p className="text-slate-400 max-w-xl text-lg leading-relaxed mb-8">
                 Data pendaftaran tersimpan di tab sheet <strong className="text-white">PENDAFTARAN</strong> dan hasil tes wawancara tersimpan di tab sheet <strong className="text-white">WAWANCARA</strong> dalam satu Google Spreadsheet.
               </p>
               <div className="flex flex-wrap gap-4">
                  <a href={SPREADSHEET_URL} target="_blank" rel="noreferrer" className="px-8 py-4 bg-white text-slate-900 rounded-2xl font-bold hover:bg-slate-100 transition shadow-lg flex items-center gap-3">
                    Buka Spreadsheet
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
                  </a>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'list' && (
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden animate-fadeIn">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
               <h3 className="text-xl font-bold text-slate-800">Database Pendaftar (Sheet PENDAFTARAN)</h3>
               <span className="px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-xs font-black uppercase tracking-widest">{data.length} Peserta</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
                  <tr>
                    <th className="px-6 py-6">No. Daftar</th>
                    <th className="px-6 py-6">Nama Lengkap</th>
                    <th className="px-6 py-6">Asal Sekolah</th>
                    <th className="px-6 py-6">Jurusan 1</th>
                    <th className="px-6 py-6">Jurusan 2</th>
                    <th className="px-6 py-6">Petugas</th>
                    <th className="px-6 py-6 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {data.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-8 py-32 text-center text-slate-400 font-bold">
                        Belum ada data pendaftar.
                      </td>
                    </tr>
                  ) : data.map(item => (
                    <tr key={item.nomorPendaftaran} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-6 font-black text-blue-600 tracking-tight whitespace-nowrap">{item.nomorPendaftaran}</td>
                      <td className="px-6 py-6">
                        <div className="font-bold text-slate-800">{item.nama}</div>
                        <div className="text-[11px] text-slate-400 font-medium mt-0.5">WA: {item.teleponSiswa || item.telepon}</div>
                      </td>
                      <td className="px-6 py-6 text-slate-600 font-medium">{item.asalSekolah}</td>
                      <td className="px-6 py-6 text-slate-700 font-semibold text-xs">{item.pilihanJurusan1}</td>
                      <td className="px-6 py-6 text-slate-500 text-xs">{item.pilihanJurusan2}</td>
                      <td className="px-6 py-6 text-slate-500 text-xs">{item.petugasPendaftaran || '-'}</td>
                      <td className="px-6 py-6 text-center whitespace-nowrap space-x-2">
                        <button
                          onClick={() => cetakBuktiPendaftaran(item)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-sm"
                        >
                          Cetak Blangko
                        </button>
                        {item.pdfUrl && !item.pdfUrl.startsWith('Error') && (
                          <a href={item.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-700 transition-all shadow-sm">
                            PDF
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'wawancara' && (
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden animate-fadeIn">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-amber-50/40">
               <h3 className="text-xl font-bold text-slate-800">Data Hasil Tes Wawancara (Sheet WAWANCARA)</h3>
               <span className="px-4 py-1.5 bg-amber-100 text-amber-800 rounded-full text-xs font-black uppercase tracking-widest">{wawancaraData.length} Peserta</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
                  <tr>
                    <th className="px-6 py-6">No. Daftar</th>
                    <th className="px-6 py-6">Nama / NIK</th>
                    <th className="px-6 py-6">NISN</th>
                    <th className="px-6 py-6">Buta Warna</th>
                    <th className="px-6 py-6">Petugas Wawancara</th>
                    <th className="px-6 py-6 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {wawancaraData.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-8 py-32 text-center text-slate-400 font-bold">
                        Belum ada data tes wawancara.
                      </td>
                    </tr>
                  ) : wawancaraData.map((w, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-6 font-black text-blue-600 whitespace-nowrap">{w.nomorPendaftaran}</td>
                      <td className="px-6 py-6">
                        <div className="font-bold text-slate-800">{w.namaSiswa || '-'}</div>
                        <div className="text-[11px] text-slate-400 font-medium">NIK: {w.nik}</div>
                      </td>
                      <td className="px-6 py-6 text-slate-600 font-medium">{w.nisn || '-'}</td>
                      <td className="px-6 py-6">
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${w.butaWarna === 'Tidak' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                          {w.butaWarna || '-'}
                        </span>
                      </td>
                      <td className="px-6 py-6 text-slate-700 font-semibold text-xs">{w.petugasWawancara || '-'}</td>
                      <td className="px-6 py-6 text-center whitespace-nowrap">
                        <button
                          onClick={() =>
                            cetakBuktiWawancara(w, findMatchedStudent(w.nomorPendaftaran))
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 text-slate-950 rounded-xl text-xs font-extrabold hover:bg-amber-400 transition-all shadow-sm"
                        >
                          Cetak Bukti
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
