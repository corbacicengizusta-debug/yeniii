/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Comments from '../components/Comments';
import { motion } from 'motion/react';
import { Calendar, ThumbsUp, Heart, Eye, Lock, MessageCircle, Trophy, Star, ChevronRight, CheckCircle, XCircle, Clock } from 'lucide-react';
import { dbService } from '../services/dbService';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { doc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { APP_LOGO_URL, DEFAULT_AUTHOR_IMAGE } from '../constants';

export default function PredictionDetail() {
  const { slug } = useParams();
  const { profile, adminProfile } = useAuth();
  const [prediction, setPrediction] = useState<any>(null);
  const [sidebarTahminler, setSidebarTahminler] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (slug) {
          const detail = await dbService.getPredictionBySlug(slug, profile?.role || 'user', profile?.isVip || false);
          if (detail) {
            setPrediction(detail);
            // Increment view count (non-blocking)
            updateDoc(doc(db, 'predictions', detail.id), {
              views: increment(1)
            }).catch(e => {
              // Silently ignore permission errors for view increments
              if (e.code !== 'permission-denied') {
                console.error("View increment failed:", e);
              }
            });
          }
        }
        const current = await dbService.getPredictions('current', profile?.role || 'user', profile?.isVip || false);
        setSidebarTahminler(current);
      } catch (err) {
        console.error('Error fetching prediction detail:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  const isVip = profile?.isVip || profile?.role === 'admin';
  const isAdmin = profile?.role === 'admin';

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto py-40 px-4 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ffcc00]"></div>
      </main>
    );
  }

  if (!prediction) {
    return (
      <main className="max-w-7xl mx-auto py-40 px-4 text-center">
        <h2 className="text-3xl font-black italic">Tahmin bulunamadı.</h2>
        <Link to="/tahminler" className="text-[#ffcc00] mt-4 block underline">Tüm tahminlere dön</Link>
      </main>
    );
  }

  const showContent = prediction.visibility === 'public' || isVip || prediction.status === 'settled' || prediction.isPublic || prediction.type === 'success';

  // Admin functions for marking horses and coupon results
  const toggleHorseResult = async (legIndex: number, horseNum: number, currentStatus: 'none' | 'won' | 'lost') => {
    if (!isAdmin || !prediction) return;
    
    try {
      const newAyaklar = [...prediction.ayaklar];
      const ayak = newAyaklar[legIndex];
      const checked: number[] = ayak.checked || [];
      const lost: number[] = ayak.lost || [];
      
      // Cycle: none -> won -> lost -> none
      if (currentStatus === 'none') {
        // Mark as won
        ayak.checked = [...checked, horseNum];
      } else if (currentStatus === 'won') {
        // Change to lost
        ayak.checked = checked.filter((n: number) => n !== horseNum);
        ayak.lost = [...lost, horseNum];
      } else {
        // Remove marking
        ayak.lost = lost.filter((n: number) => n !== horseNum);
      }
      
      await updateDoc(doc(db, 'predictions', prediction.id), {
        ayaklar: newAyaklar,
        updatedAt: serverTimestamp()
      });
      
      setPrediction({ ...prediction, ayaklar: newAyaklar });
    } catch (err) {
      console.error('Error updating horse result:', err);
    }
  };

  const markCouponResult = async (result: 'pending' | 'won' | 'lost') => {
    if (!isAdmin || !prediction) return;
    
    try {
      await updateDoc(doc(db, 'predictions', prediction.id), {
        resultStatus: result,
        status: result === 'won' || result === 'lost' ? 'settled' : 'published',
        updatedAt: serverTimestamp()
      });
      
      setPrediction({ ...prediction, resultStatus: result, status: result === 'won' || result === 'lost' ? 'settled' : 'published' });
    } catch (err) {
      console.error('Error updating coupon result:', err);
    }
  };

  return (
    <main className="max-w-7xl mx-auto py-10 px-4">
      <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Sidebar: Nav & Prediction List */}
          <aside className="w-full lg:w-1/4 space-y-8">
            <div className="flex flex-col items-center p-6 bg-[#0a0a0a] border border-white/5 rounded-3xl">
              <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-2 border-[#ffcc00]">
                <img 
                    src={prediction.image || adminProfile?.photoURL || DEFAULT_AUTHOR_IMAGE} 
                    alt="Author" 
                    className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-sm font-black uppercase text-center">{prediction.authorName || 'ALTILIYAKALATANADAM'}</h3>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest text-center mt-1">At Yarışı Tahmincisi & Yazarı</p>
            </div>

            <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
              <div className="p-4 border-b border-white/5 bg-black/20 text-xs font-black uppercase tracking-widest text-center">VIP Kupon Stüdyosu</div>
              <div className="divide-y divide-white/5">
                {sidebarTahminler.map((t, i) => (
                  <Link 
                    key={i} 
                    to={`/tahmin/${t.slug}`}
                    className="block px-6 py-4 text-xs font-bold text-gray-400 hover:text-[#ffcc00] hover:bg-white/5 transition-all"
                  >
                    {t.title}
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Content: Detail */}
          <div className="flex-1 bg-[#0a0a0a]/50 border border-white/5 p-4 md:p-8 rounded-3xl shadow-2xl">
             <div className="flex items-center space-x-4 mb-4 text-xs text-gray-500 font-bold">
                 <div className="flex items-center space-x-1">
                    <Calendar size={14} className="text-[#ffcc00]" />
                    <span>{prediction.createdAt?.toDate ? prediction.createdAt.toDate().toLocaleDateString('tr-TR') : '...'}</span>
                 </div>
                 <div className="flex items-center space-x-1">
                    <Eye size={14} className="text-[#ffcc00]" />
                    <span>{prediction.views || 0}</span>
                 </div>
             </div>

              <h1 className="text-2xl md:text-5xl font-black italic mb-2 uppercase leading-tight tracking-tighter">
                {prediction.title}
              </h1>

              {prediction.badge && (
                <div className="inline-block bg-[#ffcc00] text-black text-[10px] font-black px-4 py-1 uppercase tracking-widest rounded-full mb-6 italic">
                  {prediction.badge}
                </div>
              )}

              {prediction.subTitle && (
                 <div className="bg-[#ffcc00]/5 border-l-4 border-[#ffcc00] text-sm p-5 mb-8 font-bold italic text-gray-300">
                    {prediction.subTitle}
                 </div>
              )}

              <div className="relative">
                {/* Sample Content for non-VIPs if enabled */}
                {!showContent && prediction.visibility === 'sample' && prediction.sampleContent && (
                   <div className="mb-8 p-6 bg-blue-600/10 border border-blue-500/20 rounded-3xl">
                      <div className="flex items-center space-x-2 mb-4">
                         <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                         <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-400">Ücretsiz Örnek Analiz</h4>
                      </div>
                      <div className="text-sm italic text-gray-300 leading-relaxed whitespace-pre-wrap">{prediction.sampleContent}</div>
                   </div>
                )}

                <div className={`text-sm md:text-base text-gray-300 leading-relaxed ${(!showContent && prediction.visibility !== 'public') ? 'blur-sm opacity-20 select-none pointer-events-none' : ''}`}>
                    
                    {/* Daily Features */}
                    {showContent && (
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                          {prediction.dailyBanko && (
                             <div className="bg-green-500/10 border border-green-500/20 p-5 rounded-2xl relative overflow-hidden group">
                                <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-110 transition-transform">
                                   <Trophy size={80} className="text-green-500" />
                                </div>
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-green-500 mb-2">Günün Bankosu</h4>
                                <p className="text-lg font-black italic uppercase">{prediction.dailyBanko}</p>
                             </div>
                          )}
                          {prediction.dailySurpriz && (
                             <div className="bg-purple-500/10 border border-purple-500/20 p-5 rounded-2xl relative overflow-hidden group">
                                <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-110 transition-transform">
                                   <Star size={80} className="text-purple-500" />
                                </div>
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-purple-500 mb-2">Günün Sürprizi</h4>
                                <p className="text-lg font-black italic uppercase">{prediction.dailySurpriz}</p>
                             </div>
                          )}
                       </div>
                    )}

                    {/* Show Horse Race Features if any */}
                    {showContent && prediction.ayaklar && prediction.ayaklar.length > 0 && (
                      <div className="mb-12 w-full rounded-[32px] overflow-hidden bg-[#0a0f1e] shadow-2xl text-white border border-white/5 relative">
                                                {/* Header — Profil ve Badge (Sarı Arka Planlı) */}
                        <div className={`p-5 md:p-8 flex items-center justify-between border-b border-white/5 ${prediction.resultStatus === 'won' ? 'bg-green-600/90' : prediction.resultStatus === 'lost' ? 'bg-red-600/90' : 'bg-[#ffcc00]'}`}>
                          <div className="flex items-center space-x-4 md:space-x-6">
                            {/* Profile Photo with Rotating Neon Ring */}
                            <div className="relative shrink-0">
                              {/* Rotating Neon Ring */}
                              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#ffcc00] border-r-[#ffcc00] animate-spin" 
                                   style={{ animationDuration: '3s', boxShadow: '0 0 20px #ffcc00, 0 0 40px #ffcc00, 0 0 60px #ffcc00' }}>
                              </div>
                              <div className="absolute inset-0 rounded-full border-4 border-[#ffcc00]/30" 
                                   style={{ boxShadow: '0 0 15px #ffcc00, inset 0 0 15px #ffcc00' }}>
                              </div>
                              {/* Photo */}
                              <div className="w-20 h-20 md:w-28 md:h-28 rounded-full overflow-hidden border-4 border-black bg-white m-1 relative z-10">
                                <img 
                                  src={prediction.image || adminProfile?.photoURL || DEFAULT_AUTHOR_IMAGE} 
                                  alt="Author" 
                                  className="w-full h-full object-cover rounded-full" 
                                />
                              </div>
                            </div>
                            <div>
                              {/* Coupon Title - Red Neon Pulsing */}
                              <div className="text-red-600 font-black text-sm md:text-lg leading-tight uppercase tracking-widest animate-pulse mb-1"
                                   style={{ textShadow: '0 0 10px #dc2626, 0 0 20px #dc2626, 0 0 30px #dc2626' }}>
                                {prediction.title || 'KUPON'}
                              </div>
                              <div className="text-[#ffcc00] font-black text-lg md:text-2xl leading-tight uppercase tracking-tight"
                                   style={{ textShadow: '0 0 10px #000000, 0 0 20px #000000, 0 0 30px #000000, 0 0 40px #000000' }}>
                                {prediction.authorName || 'ALTILIYAKALATANADAM'}
                              </div>
                              <div className="flex items-center space-x-1.5 text-[10px] md:text-xs text-black/70 font-bold uppercase tracking-widest mt-1">
                                <span className="w-2 h-2 bg-black rounded-full animate-pulse"></span>
                                <span>VIP KUPON DETAYI</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end space-y-1">
                            <div className="hidden sm:block bg-black/20 px-6 py-2.5 rounded-full border border-black/10">
                              <span className="text-black font-black text-xs md:text-sm uppercase italic tracking-widest">
                                {prediction.badge || 'GÜNÜN KUPONU'}
                              </span>
                            </div>
                            {!prediction.resultStatus || prediction.resultStatus === 'pending' ? (
                              <div className="bg-black text-yellow-400 px-4 py-2 rounded-full text-xs md:text-sm font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-yellow-400/20">
                                <Clock size={14} /> BEKLİYOR
                              </div>
                            ) : prediction.resultStatus === 'won' ? (
                              <div className="bg-black text-green-400 px-6 py-3 rounded-full text-sm md:text-lg font-black uppercase tracking-widest animate-pulse shadow-lg shadow-green-400/30 border-2 border-green-400/30">
                                🏆 KAZANDI
                              </div>
                            ) : (
                              <div className="bg-black text-red-400 px-6 py-3 rounded-full text-sm md:text-lg font-black uppercase tracking-widest shadow-lg shadow-red-400/30 border-2 border-red-400/30">
                                ❌ KAYBETTİ
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Ayaklar Grid Yapısı - 6 Kolon */}
                        <div className="px-4 py-4 md:px-8 md:py-6 relative overflow-hidden">
                          {/* Watermark Background */}
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02] rotate-[-20deg] select-none">
                            <span className="text-white font-black text-4xl md:text-6xl whitespace-nowrap tracking-[0.2em]">
                              ALTILIYAKALATANADAM
                            </span>
                          </div>

                          {/* Grid: 6 columns for 6 legs - Mobile Responsive */}
                          <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-4 relative z-10">
                            {prediction.ayaklar.slice(0, 6).map((a: any, i: number) => {
                              const horsesStr = typeof a === 'object' ? a.horses : a;
                              const horses = (horsesStr || '')
                                .split(/[,/\s]+/)
                                .map((h: string) => h.trim())
                                .filter(Boolean);
                              
                              const isBanko = typeof a === 'object' ? a.banko : false;
                              const checked = typeof a === 'object' && a.checked ? a.checked : [];
                              const lost = typeof a === 'object' && a.lost ? a.lost : [];
                              const hasResults = (Array.isArray(checked) && checked.length > 0) || (Array.isArray(lost) && lost.length > 0);

                              return (
                                <div key={i} className="flex flex-col items-center">
                                  {/* Ayak Header */}
                                  <div className="text-center mb-2 md:mb-3">
                                    <span className="text-[#ffcc00] font-black text-xs md:text-xl italic">{i + 1}. Ayak</span>
                                    {isBanko && (
                                      <div className="bg-[#ffcc00] px-1.5 py-0.5 rounded text-black text-[6px] md:text-[9px] font-black uppercase italic mt-1">
                                        BANKO
                                      </div>
                                    )}
                                  </div>
                                  
                                  {/* Horses - Vertical List */}
                                  <div className="flex flex-col items-center gap-1 md:gap-2 w-full">
                                    {horses.map((horse: string, horseIdx: number) => {
                                      const horseNum = parseInt(horse);
                                      const isWon = Array.isArray(checked) && checked.includes(horseNum);
                                      const isLost = Array.isArray(lost) && lost.includes(horseNum);
                                      
                                      let currentStatus: 'none' | 'won' | 'lost' = 'none';
                                      if (isWon) currentStatus = 'won';
                                      else if (isLost) currentStatus = 'lost';
                                      
                                      let colorClass = "text-white";
                                      let icon = "";
                                      let bgClass = "";
                                      
                                      if (hasResults || isAdmin) {
                                        if (isWon) {
                                          colorClass = "text-green-500 font-black";
                                          bgClass = isAdmin ? "bg-green-500/20 border border-green-500/50 cursor-pointer hover:bg-green-500/30" : "";
                                          icon = " ✓";
                                        } else if (isLost) {
                                          colorClass = "text-red-500 font-black";
                                          bgClass = isAdmin ? "bg-red-500/20 border border-red-500/50 cursor-pointer hover:bg-red-500/30" : "";
                                          icon = " ✗";
                                        } else if (isAdmin) {
                                          bgClass = "bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10";
                                        } else {
                                          colorClass = "text-gray-500";
                                        }
                                      }

                                      return (
                                        <span 
                                          key={horseIdx} 
                                          onClick={() => isAdmin && toggleHorseResult(i, horseNum, currentStatus)}
                                          className={`text-xs md:text-xl font-black tracking-tight transition-colors px-1 md:px-2 py-1 rounded-lg w-full text-center ${colorClass} ${bgClass} ${isAdmin ? 'select-none' : ''}`}
                                          title={isAdmin ? 'Tıklayarak durumu değiştir' : ''}
                                        >
                                          {horse}{icon}
                                        </span>
                                      );
                                    })}
                                    {horses.length === 0 && <span className="text-gray-600 text-sm">-</span>}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Footer — Alt Bilgi */}
                        <div className="px-8 py-6 bg-black/20 flex flex-col sm:flex-row items-center justify-between border-t border-white/5 gap-4">
                          <div className="flex items-center space-x-6 text-[10px] md:text-xs text-gray-500 font-bold uppercase tracking-widest">
                            <span className="flex items-center gap-2">
                              <span className="text-[#ffcc00]">📍</span> {prediction.track}
                            </span>
                            <span className="text-white/20">|</span>
                            <span className="flex items-center gap-2">
                              <span className="text-[#ffcc00]">📅</span> {prediction.raceDate || (prediction.createdAt?.toDate ? prediction.createdAt.toDate().toLocaleDateString('tr-TR') : '...')}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4">
                            {isAdmin && (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => markCouponResult('won')}
                                  className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all flex items-center gap-1 ${
                                    prediction.resultStatus === 'won' 
                                      ? 'bg-green-500 text-white' 
                                      : 'bg-green-500/20 text-green-500 hover:bg-green-500/30'
                                  }`}
                                >
                                  <CheckCircle size={12} /> KAZANDI
                                </button>
                                <button
                                  onClick={() => markCouponResult('lost')}
                                  className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all flex items-center gap-1 ${
                                    prediction.resultStatus === 'lost' 
                                      ? 'bg-red-500 text-white' 
                                      : 'bg-red-500/20 text-red-500 hover:bg-red-500/30'
                                  }`}
                                >
                                  <XCircle size={12} /> KAYBETTİ
                                </button>
                                <button
                                  onClick={() => markCouponResult('pending')}
                                  className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all flex items-center gap-1 ${
                                    !prediction.resultStatus || prediction.resultStatus === 'pending' 
                                      ? 'bg-yellow-500 text-black' 
                                      : 'bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30'
                                  }`}
                                >
                                  <Clock size={12} /> BEKLİYOR
                                </button>
                              </div>
                            )}
                            <div className="text-right">
                              <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Tahmini Tutar</div>
                              <div className="text-[#ffcc00] font-black text-xl md:text-2xl italic">
                                {prediction.fiyat || prediction.kuponBedeli || '500,00'} ₺
                              </div>
                            </div>
                            {prediction.winnings && (
                              <div className="bg-[#ffcc00] px-6 py-3 rounded-2xl shadow-xl shadow-[#ffcc00]/20">
                                <div className="text-black text-[10px] font-black uppercase tracking-tighter leading-none mb-1">KAZANÇ</div>
                                <div className="text-black font-black text-lg md:text-xl italic leading-none">{prediction.winnings}</div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {showContent && prediction.dailyTemplate && (
                       <div className="mb-8 p-6 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-xl">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-[#ffcc00] mb-4">Günün Şablonu</h4>
                          <p className="font-mono text-sm text-gray-300 whitespace-pre-wrap">{prediction.dailyTemplate}</p>
                       </div>
                    )}

                    {showContent && prediction.fiyat && (
                      <div className="mb-8 p-6 bg-[#ffcc00] border-4 border-black rounded-2xl shadow-2xl inline-flex flex-col">
                         <span className="text-[10px] font-black uppercase text-black italic tracking-widest mb-1">Tahmini Kupon Tutarı</span>
                         <span className="font-black text-3xl text-black italic">{prediction.fiyat}</span>
                      </div>
                    )}

                    <div className="whitespace-pre-wrap break-all text-gray-300 leading-relaxed min-h-[100px] text-lg font-medium">{prediction.content}</div>
                </div>

                {!showContent && (prediction.visibility !== 'public') && (
                  <div className="absolute inset-x-0 bottom-0 top-20 flex items-center justify-center p-4">
                    <div className="bg-black/95 p-10 rounded-[40px] border border-[#ffcc00]/30 text-center shadow-3xl max-w-sm w-full backdrop-blur-xl">
                        <div className="w-20 h-20 bg-[#ffcc00]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                           <Lock size={48} className="text-[#ffcc00]" />
                        </div>
                        <h4 className="text-xl font-black uppercase italic mb-2 tracking-tight">KUPON KİLİTLİ</h4>
                        <p className="text-xs text-gray-500 font-medium mb-8">Bu özel VIP analizi ve 6 ayaklı kupon detaylarını görmek için aboneliğinizi başlatın.</p>
                        <Link to="/paketler" className="block w-full bg-[#ffcc00] text-black font-black py-4 rounded-2xl uppercase tracking-widest hover:scale-105 transition-transform mb-4 shadow-xl shadow-[#ffcc00]/20">VIP Üye Ol</Link>
                        <p className="text-[10px] text-gray-500">Zaten üye misiniz? <Link to="/login" className="text-[#ffcc00] underline">Giriş yapın</Link></p>
                    </div>
                  </div>
                )}
             </div>

          {/* Comments Section */}
          <Comments predictionId={prediction.id} />
        </div>
      </div>
    </main>
  );
}
