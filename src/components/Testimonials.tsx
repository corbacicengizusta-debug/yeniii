import { useState, useEffect } from 'react';
import { Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const TESTIMONIALS = [
  { author: "Can Polat", text: "Yine turnayı gözünden vurdunuz! Emeğinize sağlık." },
  { author: "Murat Özer", text: "ALTILIYAKALATANADAM yine tutturdu! VIP paketin hakkını sonuna kadar veriyor." },
  { author: "Serkan Malkoç", text: "Radyo'da, YouTube'da, Kitap'ta her daim öncüydünüz. Web sitesinde de yine öncüsünüz, yine başı çekiyorsunuz, tebrikler." },
  { author: "Ahmet Yıldız", text: "Yıllardır at yarışı oynarım böyle nokta atışı analiz görmedim. Tebrikler." },
  { author: "Mehmet Kılıç", text: "Helal olsun abi, dünkü analizler sayesinde güzel bir ikramiye yakaladık!" },
  { author: "Hakan Yılmaz", text: "Verdiğiniz taktikler inanılmaz. Sayenizde artık kazanmaya başladık." },
  { author: "Burak Demir", text: "İçerik gerçekten kaliteli. Özellikle son ayak sürprizi harikaydı!" },
  { author: "Osman Çelik", text: "Gerçekten VIP üyeliğe değer, daha ilk haftadan kendini amorti etti." },
  { author: "Gökhan Arslan", text: "Bu işin kitabını yazmışsınız, detaylı analizleriniz çok öğretici." },
  { author: "Kemal Şahin", text: "Siteniz muazzam olmuş, başarılarınızın devamını dilerim! Bizi yanıltmadınız." },
  { author: "Ali Doğan", text: "Her gün merakla tahminlerinizi bekliyorum, güvenimiz tam." },
  { author: "Mustafa Koç", text: "Adam kazandırıyor arkadaşlar, boşuna demiyoruz Altılı Yakatlatan Adam diye." },
  { author: "Emre Aydın", text: "Bugün yine şov yaptınız. Söyleyecek söz bulamıyorum, harikasınız." },
  { author: "Volkan Tekin", text: "Tahminler efsane, 2. ayakta verdiğiniz tek at çok iyi koştu." },
  { author: "Barış Kurt", text: "Hem site tasarımı hem tahminler çok profesyonel olmuş." },
  { author: "Tolga Tunç", text: "Sıradan yorumcuların çok ötesindesiniz. Analizler tıkır tıkır işliyor." },
  { author: "Samet Akın", text: "Yıllardır bu camiadayım, bu derece istikrarlı tahmin verenini görmedim." },
  { author: "Erdem Öztürk", text: "Bu işin ustasısınız. Çok iyi kazandık, teşekkürler!" },
  { author: "Oğuzhan Kaya", text: "VIP WhatsApp grubu çok aktif ve faydalı. Kazanç dolu günler." },
  { author: "Yusuf Güneş", text: "Yeni site tasarımı ateş ediyor abi! Kuponlar da öyle." },
  { author: "Fatih Çetin", text: "Kilitli kuponlar sayesinde cebimiz para gördü. Üyeliği uzatıyorum." },
  { author: "Ozan Taş", text: "Gerçekten Altılı Yakalatan Adamsınız. Helal olsun." }
];

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      // Pick a random index that is different from current index
      let newIndex;
      do {
        newIndex = Math.floor(Math.random() * TESTIMONIALS.length);
      } while (newIndex === currentIndex);
      
      setCurrentIndex(newIndex);
    }, 2000);

    return () => clearInterval(timer);
  }, [currentIndex]);

  const currentTestimonial = TESTIMONIALS[currentIndex];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  return (
    <section className="bg-[#0f0f0f] py-16 md:py-32 px-4 relative overflow-hidden">
      {/* Decorative Circles */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[600px] h-[300px] md:h-[600px] border border-white/5 rounded-full pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] md:w-[400px] h-[200px] md:h-[400px] border border-white/10 rounded-full pointer-events-none" />
      
      <div className="max-w-4xl mx-auto relative text-center">
        <div className="flex justify-center mb-8 md:mb-12 min-h-[180px] md:min-h-[220px]">
          <AnimatePresence mode="wait">
            <motion.div 
              key={currentIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-[2rem] md:rounded-3xl p-6 md:p-8 relative w-full max-w-2xl flex flex-col justify-center shadow-2xl"
            >
              <Quote size={48} className="md:size-[64px] text-[#ffcc00] opacity-20 absolute -top-3 -left-3 md:-top-4 md:-left-4" />
              <span className="text-6xl md:text-8xl font-black text-[#0f0f0f]/5 absolute -bottom-6 -right-6 md:-bottom-8 md:-right-8 leading-none">99</span>
              <div className="relative z-10">
                <h4 className="text-[#ffcc00] text-[10px] md:text-xs font-black uppercase tracking-[0.3em] md:tracking-[0.4em] mb-3 md:mb-4">
                  {currentTestimonial.author}
                </h4>
                <p className="text-lg md:text-2xl font-black text-[#0f0f0f] italic leading-relaxed tracking-tight">
                  "{currentTestimonial.text}"
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation / Avatars */}
        <div className="flex items-center justify-center space-x-4 md:space-x-12">
          <button onClick={handlePrev} className="text-white/30 hover:text-[#ffcc00] transition-colors bg-white/5 p-2 md:p-3 rounded-full hover:bg-white/10 z-10 relative">
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          
          <div className="flex -space-x-2 md:-space-x-4 items-center">
            {[-1, 0, 1].map((offset) => {
               // On mobile we show only 3 avatars for better spacing, on desktop we can keep 5 if we want, but let's stick to a cleaner look
               const avatarIndex = (currentIndex + offset + TESTIMONIALS.length) % TESTIMONIALS.length;
               
               return (
                  <div 
                    key={offset} 
                    className={`w-10 h-10 md:w-14 md:h-14 rounded-full border-2 md:border-4 border-[#0f0f0f] overflow-hidden transition-all duration-500 ${offset === 0 ? 'scale-125 z-10 border-[#ffcc00]' : 'opacity-40'}`}
                  >
                    <img src={`https://i.pravatar.cc/150?img=${(avatarIndex % 70) + 1}`} alt="User" referrerPolicy="no-referrer" />
                  </div>
               );
            })}
          </div>

          <button onClick={handleNext} className="text-white/30 hover:text-[#ffcc00] transition-colors bg-white/5 p-2 md:p-3 rounded-full hover:bg-white/10 z-10 relative">
            <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>
      </div>
    </section>
  );
}
