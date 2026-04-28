import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, FileText, Shield, CreditCard, Lock, Mail, MessageCircle } from 'lucide-react';
const FAQ_ITEMS = [
  {
    category: "VIP Üyelik & Abonelik",
    icon: <Lock size={20} className="text-[#ffcc00]" />,
    questions: [
      { q: "Nasıl VIP üye olabilirim?", a: "Sitemizin 'Nasıl VIP Üye Olurum?' sayfasına giderek banka hesap bilgilerimizi görebilirsiniz. Ödemenizi yaptıktan sonra 'Ödeme Bildirimi' formunu doldurmanız yeterlidir." },
      { q: "VIP üyeliğim ne zaman onaylanır?", a: "Ödeme bildiriminiz, finans departmanımız tarafından kontrol edilip dekont onaylandıktan hemen sonra hesabınız otomatik olarak VIP statüsüne yükseltilir. Bu işlem genellikle 5-10 dakika sürmektedir." },
      { q: "VIP sürem bitince ne olur?", a: "VIP süreniz sonra erdiğinde hesabınız otomatik olarak ücretsiz statüye düşer. Hesabım alanından mevcut sürenizi her zaman kontrol edebilirsiniz." }
    ]
  },
  {
    category: "Ödeme İşlemleri",
    icon: <CreditCard size={20} className="text-[#ffcc00]" />,
    questions: [
      { q: "Hangi bankalarla çalışıyorsunuz?", a: "Şu anda anlaşmalı olduğumuz banka hesaplarına 'Nasıl VIP Üye Olurum' sayfasından erişebilirsiniz. Havale ve EFT işlemleri ile 7/24 ödeme yapabilirsiniz." },
      { q: "Ödemeyi yaptım ama bildirim yapmayı unuttum, ne yapmalıyım?", a: "Lütfen dekontunuzla birlikte vakit kaybetmeden WhatsApp destek hattımız üzerinden bizimle iletişime geçin." },
      { q: "Satın aldığım paketi iade edebilir miyim?", a: "Dijital içerik hizmeti sunulduğu için, satın alınan ve onaylanan paketlerin iadesi maalesef yapılamamaktadır. Daha detaylı bilgi için İade Şartları sözleşmemizi inceleyebilirsiniz." }
    ]
  },
  {
    category: "Güvenlik & Hesap",
    icon: <Shield size={20} className="text-[#ffcc00]" />,
    questions: [
      { q: "Hesap şifremi unuttum, nasıl sıfırlarım?", a: "Giriş yap sayfasında bulunan 'Şifremi Unuttum' bağlantısına tıklayarak kayıtlı e-posta adresinize şifre sıfırlama bağlantısı gönderebilirsiniz." },
      { q: "Bilgilerim güvende mi?", a: "Kesinlikle. ALTILIYAKALATANADAM, dünya standartlarında güvenlik algoritmaları kullanır. Bilgileriniz 3. şahıslarla asla paylaşılmaz." }
    ]
  }
];

const LEGAL_CONTENT: Record<string, {title: string, text: React.ReactNode}> = {
  'kullanim-kosullari': { title: 'Kullanım Koşulları', text: <p>Bu web sitesini ziyaret ederek veya ALTILIYAKALATANADAM hizmetlerinden faydalanarak bu koşulları kabul etmiş sayılırsınız.<br/><br/>Site üzerindeki tahminler, analizler ve yorumlar sadece bilgi amaçlı olup kesinlik taşımaz ve yatırımlarınızda %100 başarı garantisi sunmaz.</p> },
  'kvkk': { title: 'KVKK Politikası', text: <p>Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında ALTILIYAKALATANADAM.com olarak kişisel verilerinizi nasıl işlediğimiz ve koruduğumuz hakkında detaylı bilgilendirme.<br/><br/>ALTILIYAKALATANADAM, kullanıcılarına ait her türlü bilgiyi gizli tutmayı taahhüt eder. Sistemlerimizde barındırılan tüm finansal işlemler, modern şifreleme altyapıları ile korunmaktadır.</p> },
  'gizlilik': { title: 'Gizlilik İlkesi', text: <p>Gizlilik İlkesi<br/><br/>ALTILIYAKALATANADAM platformu, kullanıcı deneyimini en üst seviyeye taşırken kullanıcı bilgilerinin gizliliğine maksimum düzeyde özen göstermektedir.<br/><br/>Sitemizi ziyaret ettiğinizde toplanan veriler yalnızca yasal mevzuatlara uygun bir şekilde istatistiki amaçlarla kullanılmaktadır.</p> },
  'satis-sozlesmesi': { title: 'Mesafeli Satış Sözleşmesi', text: <p>Mesafeli Satış Sözleşmesi<br/><br/>ALTILIYAKALATANADAM.com ile kullanıcı arasındaki hizmet ve ürün satış şartları bu sözleşme kapsamında belirlenmiştir.<br/><br/>Tarafların hak ve yükümlülükleri, Türk Borçlar Kanunu ve Tüketiciyi Koruma Kanunu uyarınca güvence altındadır.</p> },
  'iade-sartlari': { title: 'İade Şartları', text: <p>İade Şartları<br/><br/>ALTILIYAKALATANADAM.com üzerinden yapılan dijital üyelik paketlerinin ve hizmetlerin iade koşulları.<br/><br/>Dijital içerik hizmeti sunulduğu için, satın alınan paketlerin içeriği kullanılmaya başlandığı andan itibaren ücret iadesi yapılmamaktadır. Hizmet başlamadan önce yapılan iptal bildirimleri teknik ekibimizce incelenmektedir.</p> },
  'hukum-ve-kosullar': { 
    title: 'Hüküm ve Koşullar', 
    text: (
      <div className="space-y-6">
        <p className="font-bold text-[#ffcc00] mb-4 text-xl italic uppercase tracking-tighter">12 MADDELİK HÜKÜM VE KOŞULLAR</p>
        <div className="space-y-4">
          <div className="flex gap-4 p-5 bg-black/40 rounded-3xl border border-white/5 hover:border-[#ffcc00]/20 transition-all">
             <span className="text-[#ffcc00] font-black text-xl min-w-[40px]">01</span>
             <p className="text-sm font-bold text-gray-200 leading-relaxed">Birinci altılı Ganyan tahmini genelde yoktur, yarış başlamadan yine de siteye girip bakılabilir, zaman yeterse eğer birinci altılı ganyan tahmini zaman zaman olabiliyor.</p>
          </div>
          <div className="flex gap-4 p-5 bg-black/40 rounded-3xl border border-white/5 hover:border-[#ffcc00]/20 transition-all">
             <span className="text-[#ffcc00] font-black text-xl min-w-[40px]">02</span>
             <p className="text-sm font-bold text-gray-200 leading-relaxed">Siteye üye olmak ücretsizdir, ancak günlük tahminler için VIP üye olmanız gerekmektedir!</p>
          </div>
          <div className="flex gap-4 p-5 bg-black/40 rounded-3xl border border-white/5 hover:border-[#ffcc00]/20 transition-all">
             <span className="text-[#ffcc00] font-black text-xl min-w-[40px]">03</span>
             <p className="text-sm font-bold text-gray-200 leading-relaxed">Garantisi yoktur, bütçenizi aşmayınız.</p>
          </div>
          <div className="flex gap-4 p-5 bg-black/40 rounded-3xl border border-white/5 hover:border-[#ffcc00]/20 transition-all">
             <span className="text-[#ffcc00] font-black text-xl min-w-[40px]">04</span>
             <p className="text-sm font-bold text-gray-200 leading-relaxed">Para iadesi yoktur, hüküm ve koşulları kabul edip üye olduğunuz için para iadesi yoktur, üye olunca hüküm ve koşulları kabul etmiş oluyorsunuz!</p>
          </div>
          <div className="flex gap-4 p-5 bg-black/40 rounded-3xl border border-white/5 hover:border-[#ffcc00]/20 transition-all">
             <span className="text-[#ffcc00] font-black text-xl min-w-[40px]">05</span>
             <p className="text-sm font-bold text-gray-200 leading-relaxed">Yabancı tahmini yoktur, doğu illerine sene başında şartlar sıfırlanınca tahmin verilmektedir, doğu illerine tahmin yerine zaman zaman tuttuğumuz atları vermekteyiz!</p>
          </div>
          <div className="flex gap-4 p-5 bg-black/40 rounded-3xl border border-white/5 hover:border-[#ffcc00]/20 transition-all">
             <span className="text-[#ffcc00] font-black text-xl min-w-[40px]">06</span>
             <p className="text-sm font-bold text-gray-200 leading-relaxed">Siteden alacağınız bir at veya bir tek tüm oyuna etki edebilir ve ikramiye almaya hak kazanabilirsiniz!</p>
          </div>
          <div className="flex gap-4 p-5 bg-black/40 rounded-3xl border border-white/5 hover:border-[#ffcc00]/20 transition-all">
             <span className="text-[#ffcc00] font-black text-xl min-w-[40px]">07</span>
             <p className="text-sm font-bold text-gray-200 leading-relaxed">Üyelik formunu doldururken gerçek ve kendi bilgilerinizi yazdığınızdan emin olunuz, her üyenin bir üyelik hakkı vardır, başka telefonlardan girişlere izin verilmemektedir!</p>
          </div>
          <div className="flex gap-4 p-5 bg-black/40 rounded-3xl border border-white/5 hover:border-[#ffcc00]/20 transition-all">
             <span className="text-[#ffcc00] font-black text-xl min-w-[40px]">08</span>
             <p className="text-sm font-bold text-gray-200 leading-relaxed">Zaman zaman site dışında açık paylaşımlar ve youtube canlı yayınları olmaktadır.</p>
          </div>
          <div className="flex gap-4 p-5 bg-black/40 rounded-3xl border border-white/5 hover:border-[#ffcc00]/20 transition-all">
             <span className="text-[#ffcc00] font-black text-xl min-w-[40px]">09</span>
             <p className="text-sm font-bold text-gray-200 leading-relaxed">Oyunları başkasıyla başkalarıyla paylaştığınız tespit edilirse üyeliğiniz iptal edilecektir!</p>
          </div>
          <div className="flex gap-4 p-5 bg-black/40 rounded-3xl border border-white/5 hover:border-[#ffcc00]/20 transition-all">
             <span className="text-[#ffcc00] font-black text-xl min-w-[40px]">10</span>
             <p className="text-sm font-bold text-gray-200 leading-relaxed">Üyeliğiniz 1 ay ise üye olduğunuz günü sayarsanız diğer ayın aynı günü bitmektedir.</p>
          </div>
          <div className="flex gap-4 p-5 bg-black/40 rounded-3xl border border-white/5 hover:border-[#ffcc00]/20 transition-all">
             <span className="text-[#ffcc00] font-black text-xl min-w-[40px]">11</span>
             <p className="text-sm font-bold text-gray-200 leading-relaxed">Pistler değişirse pist iptali yüzünden siteye tekrar bakabilirsiniz, oyun güncellenebilir!</p>
          </div>
          <div className="flex gap-4 p-5 bg-black/40 rounded-3xl border border-white/5 hover:border-[#ffcc00]/20 transition-all">
             <span className="text-[#ffcc00] font-black text-xl min-w-[40px]">12</span>
             <p className="text-sm font-bold text-gray-200 leading-relaxed">Oyunlar yarışlar başlamadan önce atılmaktadır, bazen yarım saat kala bazen 1 saat kala bazen 3-4-5 saat kala paylaşılmaktadır!</p>
          </div>
        </div>
      </div>
    ) 
  }
};

export default function CompliancePage() {
  const { slug } = useParams();
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'faq' | 'kullanim-kosullari' | 'kvkk' | 'gizlilik' | 'satis-sozlesmesi' | 'iade-sartlari' | 'hukum-ve-kosullar'>('faq');

  const getTitle = () => {
     switch(slug) {
        case 'kvkk': return 'KVKK Aydınlatma Metni';
        case 'hakkimizda': return 'Hakkımızda';
        case 'yardim': return 'Yardım Merkezi & S.S.S.';
        case 'reklam': return 'Reklam İletişimi';
        case 'gizlilik': return 'Gizlilik Politikası';
        case 'iade-sartlari': return 'İade Şartları';
        case 'satis-sozlesmesi': return 'Mesafeli Satış Sözleşmesi';
        case 'kullanim-kosullari': return 'Kullanım Koşulları';
        default: return 'Kurumsal';
     }
  };

  const toggleFaq = (qs: string) => {
    if (openFaq === qs) setOpenFaq(null);
    else setOpenFaq(qs);
  };

  if (slug === 'yardim') {
     return (
       <div className="min-h-screen bg-[#020b22] text-white">
         <div className="bg-[#ffcc00] py-6 px-4">
           <div className="max-w-7xl mx-auto flex items-center justify-between">
             <h1 className="text-2xl md:text-3xl font-black text-[#020b22] uppercase tracking-tighter italic">Yardım / S.S.S.</h1>
             <div className="hidden md:flex space-x-4">
                <a href="https://wa.me/905336711463" target="_blank" rel="noreferrer" className="flex items-center space-x-2 bg-[#020b22] text-white px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-colors">
                  <MessageCircle size={16} />
                  <span>Canlı Destek</span>
                </a>
             </div>
           </div>
         </div>

         <main className="max-w-7xl mx-auto py-16 px-4">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              
              {/* Left Column: SSS or Legal Text */}
              <div className="lg:col-span-2 space-y-8">
                 {activeTab === 'faq' ? (
                   <>
                     <div className="text-left mb-8">
                        <h2 className="text-3xl font-black italic mb-4">Sıkça Sorulan Sorular</h2>
                        <p className="text-gray-400 font-medium">Aklınıza takılan tüm soruların cevaplarını burada derledik. Daha fazlası için bize ulaşabilirsiniz.</p>
                     </div>

                     <div className="space-y-8">
                       {FAQ_ITEMS.map((section, idx) => (
                          <div key={idx} className="bg-[#040e29] border border-[#ffcc00]/20 rounded-3xl p-6 md:p-8 shadow-2xl">
                             <div className="flex items-center space-x-3 mb-6 border-b border-white/5 pb-4">
                               <div className="p-3 bg-[#ffcc00]/10 rounded-xl">{section.icon}</div>
                               <h3 className="text-xl font-black italic uppercase tracking-wider">{section.category}</h3>
                             </div>
                             <div className="space-y-4">
                               {section.questions.map((q, qIdx) => (
                                  <div key={qIdx} className="bg-black/30 rounded-2xl overflow-hidden border border-white/5 transition-all duration-300">
                                    <button 
                                      onClick={() => toggleFaq(q.q)} 
                                      className="w-full flex items-center justify-between p-5 text-left hover:bg-white/5 transition-colors"
                                    >
                                      <span className="font-bold text-sm text-gray-200">{q.q}</span>
                                      {openFaq === q.q ? <ChevronUp size={20} className="text-[#ffcc00]" /> : <ChevronDown size={20} className="text-gray-500" />}
                                    </button>
                                    {openFaq === q.q && (
                                      <div className="p-5 pt-2 text-sm text-gray-400 leading-relaxed border-t border-white/5 bg-[#020b22]/50 italic">
                                        {q.a}
                                      </div>
                                    )}
                                  </div>
                               ))}
                             </div>
                          </div>
                       ))}
                     </div>
                   </>
                 ) : (
                   <div className="bg-[#040e29] border border-[#ffcc00]/20 rounded-3xl p-8 md:p-12 shadow-2xl">
                      <div className="text-left mb-8">
                        <h2 className="text-3xl font-black italic mb-4 text-[#ffcc00]">{LEGAL_CONTENT[activeTab].title}</h2>
                        <div className="w-16 h-1 bg-white/10 mb-8"></div>
                        <div className="text-gray-300 font-medium leading-relaxed prose prose-invert">
                           {LEGAL_CONTENT[activeTab].text}
                        </div>
                      </div>
                      <button 
                         onClick={() => setActiveTab('faq')}
                         className="mt-8 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold uppercase transition-colors"
                      >
                         &larr; Sıkça Sorulan Sorular'a Dön
                      </button>
                   </div>
                 )}
              </div>

              {/* Right Column: Legal Links & Contact */}
              <div className="space-y-6">
                 <div className="bg-[#040e29] border border-white/10 rounded-3xl p-8 shadow-2xl sticky top-24">
                    <h3 className="text-lg font-black uppercase text-[#ffcc00] mb-6 flex items-center space-x-2">
                       <FileText size={20} />
                       <span>Hukuki & Yasal Metinler</span>
                    </h3>
                    <div className="flex flex-col space-y-3">
                       <button onClick={() => setActiveTab('faq')} className={`flex items-center space-x-3 text-left w-full p-3 rounded-xl transition-all border group ${activeTab === 'faq' ? 'bg-[#ffcc00]/20 text-white border-[#ffcc00]/50' : 'bg-black/20 text-gray-400 border-transparent hover:bg-[#ffcc00]/10 hover:text-white hover:border-[#ffcc00]/30'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${activeTab === 'faq' ? 'bg-[#ffcc00]' : 'bg-gray-600 group-hover:bg-[#ffcc00]'}`}></div>
                          <span className="text-xs font-bold uppercase tracking-widest">Sıkça Sorulan Sorular</span>
                       </button>
                       <button onClick={() => setActiveTab('kullanim-kosullari')} className={`flex items-center space-x-3 text-left w-full p-3 rounded-xl transition-all border group ${activeTab === 'kullanim-kosullari' ? 'bg-[#ffcc00]/20 text-white border-[#ffcc00]/50' : 'bg-black/20 text-gray-400 border-transparent hover:bg-[#ffcc00]/10 hover:text-white hover:border-[#ffcc00]/30'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${activeTab === 'kullanim-kosullari' ? 'bg-[#ffcc00]' : 'bg-gray-600 group-hover:bg-[#ffcc00]'}`}></div>
                          <span className="text-xs font-bold uppercase tracking-widest">Kullanım Koşulları</span>
                       </button>
                       <button onClick={() => setActiveTab('kvkk')} className={`flex items-center space-x-3 text-left w-full p-3 rounded-xl transition-all border group ${activeTab === 'kvkk' ? 'bg-[#ffcc00]/20 text-white border-[#ffcc00]/50' : 'bg-black/20 text-gray-400 border-transparent hover:bg-[#ffcc00]/10 hover:text-white hover:border-[#ffcc00]/30'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${activeTab === 'kvkk' ? 'bg-[#ffcc00]' : 'bg-gray-600 group-hover:bg-[#ffcc00]'}`}></div>
                          <span className="text-xs font-bold uppercase tracking-widest">KVKK Politikası</span>
                       </button>
                       <button onClick={() => setActiveTab('gizlilik')} className={`flex items-center space-x-3 text-left w-full p-3 rounded-xl transition-all border group ${activeTab === 'gizlilik' ? 'bg-[#ffcc00]/20 text-white border-[#ffcc00]/50' : 'bg-black/20 text-gray-400 border-transparent hover:bg-[#ffcc00]/10 hover:text-white hover:border-[#ffcc00]/30'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${activeTab === 'gizlilik' ? 'bg-[#ffcc00]' : 'bg-gray-600 group-hover:bg-[#ffcc00]'}`}></div>
                          <span className="text-xs font-bold uppercase tracking-widest">Gizlilik İlkesi</span>
                       </button>
                       <button onClick={() => setActiveTab('satis-sozlesmesi')} className={`flex items-center space-x-3 text-left w-full p-3 rounded-xl transition-all border group ${activeTab === 'satis-sozlesmesi' ? 'bg-[#ffcc00]/20 text-white border-[#ffcc00]/50' : 'bg-black/20 text-gray-400 border-transparent hover:bg-[#ffcc00]/10 hover:text-white hover:border-[#ffcc00]/30'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${activeTab === 'satis-sozlesmesi' ? 'bg-[#ffcc00]' : 'bg-gray-600 group-hover:bg-[#ffcc00]'}`}></div>
                          <span className="text-xs font-bold uppercase tracking-widest">Mesafeli Satış</span>
                       </button>
                       <button onClick={() => setActiveTab('iade-sartlari')} className={`flex items-center space-x-3 text-left w-full p-3 rounded-xl transition-all border group ${activeTab === 'iade-sartlari' ? 'bg-[#ffcc00]/20 text-white border-[#ffcc00]/50' : 'bg-black/20 text-gray-400 border-transparent hover:bg-[#ffcc00]/10 hover:text-white hover:border-[#ffcc00]/30'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${activeTab === 'iade-sartlari' ? 'bg-[#ffcc00]' : 'bg-gray-600 group-hover:bg-[#ffcc00]'}`}></div>
                          <span className="text-xs font-bold uppercase tracking-widest">İade Şartları</span>
                       </button>
                       <button onClick={() => setActiveTab('hukum-ve-kosullar')} className={`flex items-center space-x-3 text-left w-full p-3 rounded-xl transition-all border group ${activeTab === 'hukum-ve-kosullar' ? 'bg-[#ffcc00]/20 text-white border-[#ffcc00]/50' : 'bg-black/20 text-gray-400 border-transparent hover:bg-[#ffcc00]/10 hover:text-white hover:border-[#ffcc00]/30'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${activeTab === 'hukum-ve-kosullar' ? 'bg-[#ffcc00]' : 'bg-gray-600 group-hover:bg-[#ffcc00]'}`}></div>
                          <span className="text-xs font-bold uppercase tracking-widest">Hüküm ve Koşullar</span>
                       </button>
                    </div>
                    
                    <div className="mt-8 pt-8 border-t border-white/10">
                       <div className="text-center">
                          <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                             <Mail size={24} className="text-blue-500" />
                          </div>
                          <h4 className="text-sm font-black uppercase text-white mb-2">Kurumsal İletişim</h4>
                          <p className="text-xs text-gray-400 font-medium mb-4">Her türlü soru, görüş ve kurumsal talepleriniz için bize ulaşabilirsiniz.</p>
                          <Link to="/iletisim" className="inline-block w-full py-3 bg-[#0a0a0a] border border-blue-500/30 text-blue-400 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-lg">
                            İletişime Geç
                          </Link>
                       </div>
                    </div>
                 </div>
              </div>

           </div>
         </main>
       </div>
     );
  }

  // Fallback for other compliance pages
  return (
    <div className="min-h-screen bg-[#020b22] text-white">
      <main className="max-w-4xl mx-auto py-24 px-4">
        <div className="border-l-4 border-[#ffcc00] pl-8 mb-12">
           <h1 className="text-4xl font-black italic tracking-tighter uppercase">{getTitle()}</h1>
        </div>
        
        <div className="bg-[#040e29] rounded-[40px] border border-white/5 p-10 md:p-16 shadow-2xl">
           <div className="prose prose-invert prose-lg text-gray-400">
               <p>Bu sayfanın içeriği <strong>{getTitle()}</strong> hakkındaki detayları içerir.</p>
               <p>ALTILIYAKALATANADAM olarak tüm süreçlerimizi şeffaf bir şekilde yönetiyor ve hukuki gerekliliklere uyum sağlıyoruz. İlgili yasal düzenlemeler çerçevesinde haklarınız ve sorumluluklarımız hakkında detaylı bilgileri sitemizden veya iletişim kanallarımızdan edinebilirsiniz.</p>
               {slug === 'kvkk' && (
                  <>
                     <h3>Veri Sorumlusu</h3>
                     <p>Kişisel verileriniz, veri sorumlusu sıfatıyla tarafımızca işlenmektedir.</p>
                     <h3>İşlenme Amacı</h3>
                     <p>Toplanan bilgileriniz sistem erişimi, güvenlik ve VIP üyelik yönetimi için depolanmaktadır.</p>
                  </>
               )}
           </div>
        </div>
      </main>
    </div>
  );
}
