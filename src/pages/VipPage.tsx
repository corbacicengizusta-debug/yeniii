import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Star, CheckCircle, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dbService } from '../services/dbService';

export default function VipPage() {
  const [banks, setBanks] = useState<any[]>([]);
  const [pricing, setPricing] = useState<any>(null);

  const packages = [
    { 
      title: '15 Günlük VIP', 
      price: pricing?.price_15day ? `${pricing.price_15day} ₺` : '1.200 ₺', 
      duration: '15 Gün', 
      features: ['Tüm Kilitli Kuponlara Erişim', 'VIP WhatsApp Grubu', 'Özel Analizler'] 
    },
    { 
      title: '1 Aylık VIP', 
      price: pricing?.price_monthly ? `${pricing.price_monthly} ₺` : '1.800 ₺', 
      duration: '30 Gün', 
      features: ['Tüm Kilitli Kuponlara Erişim', 'VIP WhatsApp Grubu', 'Özel Analizler', 'Birebir Analiz Desteği'] 
    },
    { 
      title: '3 Aylık VIP', 
      price: pricing?.price_3month ? `${pricing.price_3month} ₺` : '5.000 ₺', 
      duration: '3 Ay', 
      features: ['Tüm Kilitli Kuponlara Erişim', 'VIP WhatsApp Grubu', 'Özel Analizler', 'Birebir Danışmanlık'] 
    },
    { 
      title: '6 Aylık VIP', 
      price: pricing?.price_6month ? `${pricing.price_6month} ₺` : '9.000 ₺', 
      duration: '6 Ay', 
      features: ['Tüm Kilitli Kuponlara Erişim', 'VIP WhatsApp Grubu', 'Özel Analizler', 'Sınırsız Birebir Destek', 'Erken Erişim'] 
    },
  ];

  useEffect(() => {
    dbService.getBanks().then(setBanks);
    dbService.getPricing().then(setPricing);
  }, []);

  return (
    <main className="max-w-7xl mx-auto py-12 md:py-24 px-4 text-center">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10 md:mb-16">
           <Star size={48} className="text-[#ffcc00] mx-auto mb-4 md:mb-6" />
           <h1 className="text-3xl md:text-5xl font-black italic mb-4 md:mb-6 tracking-tighter uppercase">Nasıl <span className="text-gray-400">VIP Üye Olurum?</span></h1>
           <p className="text-sm md:text-base text-gray-400 max-w-2xl mx-auto font-medium">Banka veya IBAN üzerinden ödemenizi gerçekleştirdikten sonra "Ödeme Bildirimi" sayfasından dekontunuzu bize ileterek anında VIP ayrıcalıklarına sahip olabilirsiniz.</p>
        </motion.div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
           {packages.map((pkg, idx) => (
             <motion.div 
               key={idx}
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ delay: idx * 0.1 }}
               className="bg-[#0a0a0a] border border-white/5 rounded-[32px] md:rounded-[40px] p-6 md:p-10 hover:border-[#ffcc00]/30 transition-all shadow-2xl relative"
             >
                <h3 className="text-xl md:text-2xl font-black italic text-[#ffcc00] mb-2 uppercase">{pkg.title}</h3>
                <div className="text-3xl md:text-4xl font-black mb-6 md:mb-8">{pkg.price}</div>
                <div className="space-y-3 md:space-y-4 mb-8 md:mb-10 text-left">
                   {pkg.features.map((f, i) => (
                     <div key={i} className="flex items-center space-x-3 text-xs md:text-sm text-gray-300 font-medium">
                       <CheckCircle size={16} className="text-[#ffcc00] shrink-0" />
                       <span>{f}</span>
                     </div>
                   ))}
                </div>
                <Link to="/odeme-bildirimi" className="block w-full p-4 bg-[#222222] border border-white/10 rounded-2xl font-black uppercase text-[10px] md:text-xs hover:bg-[#ffcc00] hover:text-black transition-all">Şimdi Satın Al</Link>
             </motion.div>
           ))}
        </div>

        <div className="mt-16 md:mt-24 max-w-3xl mx-auto bg-[#222222] rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-6">
           <Shield size={48} className="text-[#ffcc00] shrink-0" />
           <div className="text-center md:text-left w-full">
             <h4 className="text-lg md:text-xl font-black italic mb-4 uppercase">Ödeme Bilgileri</h4>
             <div className="space-y-4">
                {banks.map((bank, i) => (
                   <div key={i} className="bg-black/20 p-4 rounded-xl border border-white/5">
                      <p className="text-[#ffcc00] font-black text-sm md:text-base">{bank.bankName}</p>
                      <p className="text-[10px] md:text-xs font-mono text-white mt-1 break-all">{bank.iban}</p>
                      <p className="text-[10px] text-gray-500 uppercase mt-1">{bank.receiverName}</p>
                   </div>
                ))}
                {banks.length === 0 && (
                  <p className="text-sm text-gray-500">Banka bilgileri yükleniyor...</p>
                )}
             </div>
             <p className="text-[10px] text-gray-500 mt-6 uppercase tracking-widest italic">Açıklamaya kullanıcı adınızı eklemeyi unutmayın.</p>
           </div>
        </div>
      </main>
  );
}
