/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChevronRight, ChevronLeft, Play } from 'lucide-react';
import { motion } from 'motion/react';

export default function Hero() {
  return (
    <section className="relative w-full min-h-[500px] md:h-[600px] lg:h-[700px] overflow-hidden bg-[#001d3d] flex items-center">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-10000 scale-110 hover:scale-100"
        style={{ backgroundImage: 'url("https://picsum.photos/seed/horserace/1920/1080")' }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#001d3d]/90 via-[#001d3d]/40 to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto w-full flex items-center px-4 py-12 md:py-0">
        {/* Experience Box (Floating left) */}
        <div className="absolute left-4 bottom-8 md:bottom-20 flex items-center bg-[#ffcc00] rounded-xl overflow-hidden shadow-2xl z-20 scale-75 md:scale-100 origin-left">
          <div className="flex flex-col items-center justify-center p-4 md:p-6 text-white border-r border-[#d35400]">
            <span className="text-3xl md:text-5xl font-black leading-none">18</span>
            <span className="text-[8px] md:text-[10px] uppercase font-bold tracking-widest mt-1">Yıllık Deneyim</span>
          </div>
          <div className="flex flex-col p-2 space-y-1">
            <button className="p-1.5 md:p-2 hover:bg-white/10 rounded transition-colors">
              <ChevronRight size={16} className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
            </button>
            <button className="p-1.5 md:p-2 hover:bg-white/10 rounded transition-colors">
              <ChevronLeft size={16} className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
            </button>
          </div>
        </div>

        {/* Content Box */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full max-w-xl bg-[#001d3d]/60 backdrop-blur-md p-6 md:p-10 rounded-[24px] md:rounded-[40px] border border-white/10"
        >
          <span className="inline-block px-3 md:px-4 py-1 bg-[#ffcc00] text-black text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] rounded-full mb-4 md:mb-6 italic">
            ALTILIYAKALATANADAM'dan
          </span>
          <h1 className="text-2xl sm:text-4xl md:text-6xl font-black text-white leading-[1.2] md:leading-[1.1] mb-4 md:mb-6 tracking-tighter">
            ALTILIYAKALATANADAM'dan Yine Büyük <br className="hidden sm:block" />
            <span className="text-white">İkramiye</span> <span className="text-[#ffcc00] block sm:inline">511.589,37 TL</span>
          </h1>
          <p className="text-gray-300 text-base md:text-lg mb-6 md:mb-8 font-medium">
            Kazanmanın gidiş hattını takip edin, profesyonel at yarışı tahminleri ile şansınızı artırın.
          </p>
          
          <div className="flex items-center space-x-4">
            <button className="flex-1 sm:flex-none bg-[#ffcc00] hover:bg-white hover:text-black text-black px-6 md:px-8 py-3 md:py-4 rounded-full font-black uppercase tracking-wider text-[10px] md:text-xs flex items-center justify-center space-x-3 transition-all transform hover:scale-105 shadow-xl">
              <span>Hemen Başla</span>
              <ChevronRight size={18} />
            </button>
            <button className="bg-white/10 hover:bg-white/20 text-white p-3 md:p-4 rounded-full transition-all border border-white/20">
              <Play size={18} fill="currentColor" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Hero Navigation Dots */}
      <div className="absolute bottom-8 right-8 flex space-x-2">
        {[1, 2, 3].map((i) => (
          <div 
            key={i} 
            className={`w-2 h-2 rounded-full transition-all ${i === 1 ? 'bg-[#ffcc00] w-8' : 'bg-white/30'}`}
          />
        ))}
      </div>
    </section>
  );
}
