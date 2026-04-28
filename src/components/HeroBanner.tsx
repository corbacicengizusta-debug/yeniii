import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Trophy, X, FileText, Send, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { DEFAULT_AUTHOR_IMAGE } from '../constants';

const TRACKS = [
  'İstanbul',
  'Ankara',
  'İzmir',
  'Adana',
  'Bursa',
  'Kocaeli',
  'Antalya',
  'Urfa',
  'Elazığ',
  'Diyarbakır'
];

export default function HeroBanner() {
  const navigate = useNavigate();
  const [heroTracks, setHeroTracks] = useState<any>(null);
  const [tomorrowDate, setTomorrowDate] = useState<{ day: string, month: string }>({ day: '25', month: 'Nisan' });
  const [showModal, setShowModal] = useState<{ title: string, content: string, status: string } | null>(null);

  useEffect(() => {
    // Calculate date
    const today = new Date();
    const day = today.getDate().toString();
    const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    const month = months[today.getMonth()];
    setTomorrowDate({ day, month });

    // Fetch dynamic track settings from Firebase
    const fetchHeroSettings = async () => {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        const heroSnap = await getDoc(doc(db, 'slider', `hero_settings_${todayStr}`));
        if (heroSnap.exists()) {
          setHeroTracks(heroSnap.data());
        }
      } catch (err) {
        console.error("Error fetching hero settings:", err);
      }
    };
    fetchHeroSettings();
  }, []);

  const handleTrackClick = (trackKey: 't1' | 't2') => {
    const track = heroTracks?.[`${trackKey}_name`];
    const notes = heroTracks?.[`${trackKey}_notes`];
    const statusText = heroTracks?.[`${trackKey}_status`] === 'live' ? 'YARIŞLAR BAŞLADI' : (heroTracks?.[`${trackKey}_time`] || 'YAKINDA');

    if (notes) {
      setShowModal({
        title: `${track} Yarış Analizi & Bilgi`,
        content: notes,
        status: statusText
      });
    } else {
      navigate('/tahminler');
    }
  };

  return (
    <section className="relative w-full pt-4 md:pt-6 pb-8 md:pb-10 overflow-hidden bg-[#010a26] flex items-center justify-center">
      {/* Dynamic Background pattern */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#ffcc00]/10 via-[#010a26] to-[#010a26]" />
        <div className="absolute bottom-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-[#ffcc00]/5 via-transparent to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 w-full flex flex-col items-center text-center">
        
        {/* Predictions Date */}
        <motion.div
           initial={{ opacity: 0, y: -20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8, delay: 0.1 }}
           className="w-full mx-auto flex flex-row items-center justify-between gap-2 sm:gap-6 mb-6"
        >
           {/* Box 1 */}
           <div 
              onClick={() => handleTrackClick('t1')}
              className="flex-1 w-full bg-white/5 backdrop-blur-sm border-2 border-white/10 rounded-[1.2rem] sm:rounded-[1.5rem] md:rounded-[2rem] p-3 sm:p-5 md:p-8 flex items-center justify-between group hover:border-[#ffcc00]/50 hover:bg-white/10 transition-all cursor-pointer shadow-2xl relative overflow-hidden"
           >
              <div className="absolute inset-0 bg-gradient-to-r from-[#ffcc00]/0 via-[#ffcc00]/5 to-[#ffcc00]/0 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10">
                 <div className="text-[#ffcc00] font-black text-2xl sm:text-4xl md:text-6xl mb-0.5 md:mb-1 drop-shadow-lg">{tomorrowDate.day}</div>
                 <div className="text-white font-bold uppercase tracking-[0.1em] sm:tracking-[0.2em] md:tracking-[0.3em] text-[8px] sm:text-[10px] md:text-sm">{tomorrowDate.month}</div>
              </div>
              <div className="text-right relative z-10">
                 <div className="text-white font-black text-base sm:text-2xl md:text-5xl uppercase italic tracking-tighter drop-shadow-lg leading-tight">{heroTracks?.t1_name || 'İSTANBUL'}</div>
                 <div className={`font-bold uppercase tracking-widest text-[7px] sm:text-[8px] md:text-[10px] mt-1 md:mt-2 inline-block px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1 md:py-1.5 rounded-full transition-all ${
                    heroTracks?.t1_status === 'live' 
                    ? 'bg-red-600/20 text-red-500 border border-red-500/30 animate-pulse' 
                    : 'bg-[#ffcc00]/10 text-[#ffcc00] border border-[#ffcc00]/20'
                 }`}>
                    {heroTracks?.t1_status === 'live' ? '● CANLI' : (heroTracks?.t1_time || 'Bekleniyor')}
                 </div>
              </div>
           </div>

           {/* Box 2 */}
           <div 
              onClick={() => handleTrackClick('t2')}
              className="flex-1 w-full bg-white/5 backdrop-blur-sm border-2 border-white/10 rounded-[1.2rem] sm:rounded-[1.5rem] md:rounded-[2rem] p-3 sm:p-5 md:p-8 flex items-center justify-between group hover:border-[#ffcc00]/50 hover:bg-white/10 transition-all cursor-pointer shadow-2xl relative overflow-hidden"
           >
              <div className="absolute inset-0 bg-gradient-to-r from-[#ffcc00]/0 via-[#ffcc00]/5 to-[#ffcc00]/0 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10">
                 <div className="text-[#ffcc00] font-black text-2xl sm:text-4xl md:text-6xl mb-0.5 md:mb-1 drop-shadow-lg">{tomorrowDate.day}</div>
                 <div className="text-white font-bold uppercase tracking-[0.1em] sm:tracking-[0.2em] md:tracking-[0.3em] text-[8px] sm:text-[10px] md:text-sm">{tomorrowDate.month}</div>
              </div>
              <div className="text-right relative z-10">
                 <div className="text-white font-black text-base sm:text-2xl md:text-5xl uppercase italic tracking-tighter drop-shadow-lg leading-tight">{heroTracks?.t2_name || 'ANKARA'}</div>
                 <div className={`font-bold uppercase tracking-widest text-[7px] sm:text-[8px] md:text-[10px] mt-1 md:mt-2 inline-block px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1 md:py-1.5 rounded-full transition-all ${
                    heroTracks?.t2_status === 'live' 
                    ? 'bg-red-600/20 text-red-500 border border-red-500/30 animate-pulse' 
                    : 'bg-[#ffcc00]/10 text-[#ffcc00] border border-[#ffcc00]/20'
                 }`}>
                    {heroTracks?.t2_status === 'live' ? '● CANLI' : (heroTracks?.t2_time || 'Bekleniyor')}
                 </div>
              </div>
           </div>
        </motion.div>

      </div>
    </section>
  );
}
