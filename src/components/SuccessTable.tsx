/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { dbService } from '../services/dbService';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../lib/utils';
import { APP_LOGO_URL, DEFAULT_AUTHOR_IMAGE } from '../constants';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function SuccessTable() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [successList, setSuccessList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ wonCount: 0, totalWinnings: 0 });

  // Real-time stats listener for won predictions
  useEffect(() => {
    const q = query(
      collection(db, 'predictions'),
      where('resultStatus', '==', 'won'),
      where('status', '==', 'settled')
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const wonPredictions = snapshot.docs.map(doc => doc.data());
      const wonCount = wonPredictions.length;
      const totalWinnings = wonPredictions.reduce((sum, p) => {
        const winnings = p.winnings ? parseFloat(p.winnings.toString().replace(/[^0-9.,]/g, '').replace(',', '.')) : 0;
        return sum + (isNaN(winnings) ? 0 : winnings);
      }, 0);
      
      setStats({ wonCount, totalWinnings });
    }, (error) => {
      console.error('Stats listener error:', error);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await dbService.getPredictions('success', profile?.role || 'user', profile?.isVip || false);
        setSuccessList(data.slice(0, 6)); // show latest 6 to fill grid
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Format numbers with Turkish locale
  const formatNumber = (num: number) => {
    return num.toLocaleString('tr-TR');
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
  };

  return (
    <section className="py-12 md:py-20 px-2 md:px-4 overflow-hidden relative bg-[#020b22]">
        {/* Background Pattern */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[#020b22] z-10 opacity-90" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,204,0,0.05),transparent_40%)] z-10" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(0,102,255,0.05),transparent_40%)] z-10" />
          <img 
            src="https://images.unsplash.com/photo-1598257006458-087169a1f08d?auto=format&fit=crop&q=80" 
            alt="Horse Racing Background" 
            className="w-full h-full object-cover opacity-10 mix-blend-screen"
            referrerPolicy="no-referrer"
          />
        </div>
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header Area */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-6 md:gap-8 border-b border-[#ffcc00]/20 pb-8">
          <div className="flex flex-col">
             <span className="text-[10px] text-[#ffcc00] uppercase tracking-widest mb-2 font-black">Başarı İstatistikleri</span>
             <h2 className="text-2xl md:text-5xl font-black italic tracking-tight text-white m-0">
               Kazandıran Tahminler
             </h2>
          </div>
          
          <div className="md:max-w-md md:pl-6 md:border-l border-[#ffcc00]/30 h-full flex flex-col justify-center">
            <p className="text-gray-300 text-sm font-medium leading-relaxed">
               Bugüne kadar <span className="text-[#ffcc00] font-black tracking-widest bg-[#ffcc00]/10 px-1 rounded">{formatNumber(stats.wonCount)}</span> koşuda isabet sağlandı.
               Toplam <span className="text-[#ffcc00] font-black tracking-wider bg-[#ffcc00]/10 px-1 rounded">{formatCurrency(stats.totalWinnings)}</span> ikramiye dağıtıldı.
            </p>
          </div>
        </div>

        <div className="w-full bg-[#040e29] rounded-2xl border border-[#ffcc00]/20 overflow-hidden shadow-[0_0_30px_rgba(255,204,0,0.05)] relative">
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="border-b border-[#ffcc00]/20 bg-[#020b22]/50 text-[10px] uppercase tracking-widest text-[#ffcc00] font-black">
                  <th className="px-3 md:px-8 py-4 md:py-6 hidden sm:table-cell">Tarih</th>
                  <th className="px-3 md:px-8 py-4 md:py-6">Yorumcu</th>
                  <th className="px-3 md:px-8 py-4 md:py-6">Koşu Adı</th>
                  <th className="px-3 md:px-8 py-4 md:py-6 text-right">Durum & Kazanç</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ffcc00]/10">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 md:px-8 py-12 text-center text-[#ffcc00]/50 font-bold tracking-widest uppercase sm:table-cell hidden">Veriler yükleniyor...</td>
                  <td colSpan={3} className="px-4 md:px-8 py-12 text-center text-[#ffcc00]/50 font-bold tracking-widest uppercase sm:hidden">Veriler yükleniyor...</td>
                </tr>
              ) : successList.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 md:px-8 py-12 text-center text-[#ffcc00]/50 font-bold tracking-widest uppercase sm:table-cell hidden">Kayıtlı veri bulunamadı.</td>
                  <td colSpan={3} className="px-4 md:px-8 py-12 text-center text-[#ffcc00]/50 font-bold tracking-widest uppercase sm:hidden">Kayıtlı veri bulunamadı.</td>
                </tr>
              ) : (
                successList.map((p, i) => (
                  <motion.tr 
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => navigate(`/tahmin/${p.slug}`)}
                    className="hover:bg-[#ffcc00]/5 cursor-pointer transition-colors group"
                  >
                    <td className="px-3 md:px-8 py-4 md:py-6 font-bold text-gray-400 group-hover:text-gray-300 hidden sm:table-cell">
                       {formatDate(p.createdAt)}
                    </td>
                    <td className="px-3 md:px-8 py-3 md:py-6">
                      <div className="flex items-center space-x-2 md:space-x-3">
                        <div className="w-8 h-8 md:w-16 md:h-16 rounded-full overflow-hidden bg-[#0a0a0a] border border-[#ffcc00]/30 shadow-sm shadow-[#ffcc00]/20 flex-shrink-0">
                          <img src={p.image || DEFAULT_AUTHOR_IMAGE} alt={p.authorName} referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-90" />
                        </div>
                        <span className="font-bold text-gray-300 uppercase text-[9px] md:text-[11px] tracking-wider group-hover:text-white transition-colors truncate max-w-[60px] md:max-w-none">{p.authorName || 'Uzman Analist'}</span>
                      </div>
                    </td>
                    <td className="px-3 md:px-8 py-3 md:py-6">
                      <span className="font-bold text-gray-300 group-hover:text-[#ffcc00] transition-colors block text-[10px] md:text-sm truncate max-w-[100px] md:max-w-none">{p.title}</span>
                    </td>
                    <td className="px-3 md:px-8 py-3 md:py-6 text-right">
                       <div className="flex items-center justify-end space-x-1.5 md:space-x-3">
                        {p.status === 'published' ? (
                          <span className="bg-blue-500/10 text-blue-400 text-[7px] md:text-[9px] font-black uppercase px-1 md:px-2 py-0.5 md:py-1 rounded tracking-wider border border-blue-500/20">Açık</span>
                        ) : p.resultStatus === 'won' ? (
                          <span className="bg-green-500/10 text-green-400 text-[7px] md:text-[9px] font-black uppercase px-1 md:px-2 py-0.5 md:py-1 rounded tracking-wider border border-green-500/20">Tuttu</span>
                        ) : p.resultStatus === 'partial' ? (
                          <span className="bg-yellow-500/10 text-yellow-400 text-[7px] md:text-[9px] font-black uppercase px-1 md:px-2 py-0.5 md:py-1 rounded tracking-wider border border-yellow-500/20">Kısmen</span>
                        ) : p.resultStatus === 'lost' ? (
                          <span className="bg-red-500/10 text-red-400 text-[7px] md:text-[9px] font-black uppercase px-1 md:px-2 py-0.5 md:py-1 rounded tracking-wider border border-red-500/20">Yattı</span>
                        ) : (
                          <span className="bg-gray-500/10 text-gray-400 text-[7px] md:text-[9px] font-black uppercase px-1 md:px-2 py-0.5 md:py-1 rounded tracking-wider border border-gray-500/20">Kapalı</span>
                        )}
                        <span className="font-black text-white group-hover:text-[#ffcc00] tracking-wide transition-colors text-[10px] md:text-sm">
                          {p.winnings && p.winnings !== '0' ? p.winnings : '-'}
                        </span>
                       </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>

      </div>
    </section>
  );
}

