import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { DEFAULT_AUTHOR_IMAGE } from '../constants';

export default function HeroSlogan() {
  const navigate = useNavigate();

  return (
    <section className="relative w-full pt-4 md:pt-6 pb-8 md:pb-10 overflow-hidden bg-[#010a26] flex items-center justify-center">
      {/* Dynamic Background pattern */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#ffcc00]/10 via-[#010a26] to-[#010a26]" />
        <div className="absolute bottom-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-[#ffcc00]/5 via-transparent to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 w-full flex flex-col items-center text-center">
        
        {/* First Divider */}
        <div className="w-full h-1 bg-gradient-to-r from-transparent via-[#ffcc00] to-transparent opacity-80 mb-8 shadow-[0_0_15px_rgba(255,204,0,0.5)]"></div>

        {/* Center Portrait */}
        <motion.div
           initial={{ opacity: 0, y: 50 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8, delay: 0.3 }}
           className="relative mb-8 mt-4 group cursor-pointer"
           onClick={() => navigate('/vip')}
        >
          {/* Kimdir button */}
          <div 
             className="absolute -top-4 -right-4 sm:-top-6 sm:-right-6 z-50 flex h-16 w-16 sm:h-24 sm:w-24 items-center justify-center cursor-pointer hover:scale-110 transition-transform"
             onClick={(e) => {
                e.stopPropagation();
                navigate('/kimdir');
             }}
          >
             <div className="absolute inset-0 animate-ping rounded-full bg-[#ffcc00]/40" />
             <div className="relative flex h-full w-full items-center justify-center rounded-full bg-[#ffcc00] border-2 sm:border-4 border-[#010a26] shadow-[0_0_20px_rgba(255,204,0,0.4)] sm:shadow-[0_0_40px_rgba(255,204,0,0.6)]">
                <span className="text-[#010a26] font-black text-[10px] sm:text-sm uppercase tracking-tighter leading-none text-center">
                  KİMDİR?
                </span>
             </div>
          </div>

          <div className="absolute inset-0 bg-[#ffcc00] rounded-full blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity duration-700 animate-pulse"></div>
          <div className="w-32 h-32 sm:w-40 sm:h-40 md:w-52 md:h-52 rounded-full border-4 border-[#ffcc00]/50 p-2 relative z-10 overflow-hidden shadow-[0_0_50px_rgba(255,204,0,0.2)] bg-transparent">
             <div className="w-full h-full rounded-full overflow-hidden bg-transparent relative">
                <img 
                  src={DEFAULT_AUTHOR_IMAGE} 
                  alt="Altılı Yakalatan Adam" 
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-all duration-700" 
                  referrerPolicy="no-referrer"
                />
             </div>
          </div>
          {/* Label under image */}
          <div className="absolute -bottom-6 md:-bottom-8 left-1/2 -translate-x-1/2 bg-[#ffcc00] text-[#010a26] px-6 md:px-8 py-3 md:py-4 rounded-xl md:rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest whitespace-nowrap shadow-[0_10px_30px_rgba(255,204,0,0.3)] border-2 border-[#fff] z-20">
             ALTILIYAKALATANADAM
          </div>
        </motion.div>

        {/* Top Questions */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, type: "spring" }}
          className="space-y-2 md:space-y-4 mb-4"
        >
          <h1 className="text-3xl sm:text-5xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] tracking-tighter italic leading-tight">
            KİM NASIL KOŞAR ?
          </h1>
          <h2 className="text-3xl sm:text-5xl md:text-8xl font-black text-[#ffcc00] drop-shadow-[0_0_20px_rgba(255,204,0,0.4)] tracking-tighter italic leading-tight">
            KİM NASIL KAZANIR ?
          </h2>
          <h3 className="text-xl sm:text-3xl md:text-6xl font-black text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.2)] tracking-tighter italic leading-tight">
            TUTTUĞUNUZ ATIN ŞANSI NEDİR?
          </h3>
        </motion.div>

        {/* Second Divider */}
        <div className="w-full h-1 bg-gradient-to-r from-transparent via-[#ffcc00] to-transparent opacity-80 mt-12 mb-4 shadow-[0_0_15px_rgba(255,204,0,0.5)]"></div>

        {/* Vip Üye Olun Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mb-4 mt-2"
        >
          <button 
             onClick={() => navigate('/vip')}
             className="relative text-2xl sm:text-3xl md:text-5xl font-black text-[#ffcc00] hover:scale-105 transition-transform uppercase italic tracking-tighter drop-shadow-[0_0_20px_rgba(255,204,0,0.6)] flex items-center justify-center gap-2 md:gap-4 group animate-pulse"
          >
             <span><span className="text-white opacity-50">***</span> VİP ÜYE OLUN <span className="text-white opacity-50">***</span></span>
          </button>
        </motion.div>

      </div>
    </section>
  );
}
