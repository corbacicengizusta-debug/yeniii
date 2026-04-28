/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import CouponCard from '../components/CouponCard';
import { motion } from 'motion/react';
import { APP_LOGO_URL } from '../constants';
import { ChevronRight, ChevronLeft, Eye, Lock, Calendar, Star, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dbService } from '../services/dbService';

export default function Predictions() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        const data = await dbService.getPredictions('current', profile?.role || 'user', profile?.isVip || false);
        setPredictions(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error fetching predictions:', err);
        setPredictions([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPredictions();
  }, []);

  const isVip = profile?.isVip || profile?.role === 'admin';

  return (
    <main className="max-w-7xl mx-auto py-12 md:py-20 px-4">
      {/* Title Section */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-16 border-l-4 border-[#ffcc00] pl-6 md:pl-8 gap-6">
            <div className="flex items-center space-x-4 md:space-x-6">
              <img 
                src={APP_LOGO_URL} 
                alt="Güncel Tahminler" 
                className="w-12 h-12 md:w-16 md:h-16 object-contain"
                referrerPolicy="no-referrer"
              />
              <div>
                <h1 className="text-3xl md:text-5xl font-black italic tracking-tighter mb-2 md:mb-4">
                  VIP <span className="text-gray-400">Kupon Stüdyosu</span>
                </h1>
              </div>
            </div>
            <div className="max-w-md text-xs md:text-sm text-gray-500 font-medium">
              Profesyonel at yarışı analizleri, %90+ güven endeksli VIP kuponlar ve günlük banko tercihlerimizle kazancınızı katlayın.
            </div>
          </div>

        {/* Track Tabs */}
        {!loading && predictions.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6 md:mb-8">
            {Array.from(new Set(predictions.map(p => p.track))).map((track, idx) => (
              <button
                key={track as string}
                className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg font-bold text-xs md:text-sm transition-colors flex items-center space-x-1.5 md:space-x-2 ${
                  idx === 0
                    ? 'bg-[#dc2626] text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <MapPin size={12} className="md:w-[14px] md:h-[14px]" />
                <span>{track as string}</span>
              </button>
            ))}
          </div>
        )}

        {/* Filter Dropdowns Row */}
        {!loading && predictions.length > 0 && (
          <div className="flex flex-wrap gap-3 md:gap-4 mb-8">
            <div className="relative w-full sm:w-auto">
              <select className="appearance-none w-full sm:w-auto bg-white border border-gray-200 rounded-lg px-4 py-2 pr-8 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#dc2626]">
                <option>Tüm Yazarlar</option>
                <option>Hasret Delice</option>
                <option>ALTILIYAKALATANADAM</option>
              </select>
              <ChevronRight className="absolute right-2 top-1/2 -translate-y-1/2 rotate-90 text-gray-400" size={16} />
            </div>
            <div className="relative w-full sm:w-auto">
              <select className="appearance-none w-full sm:w-auto bg-white border border-gray-200 rounded-lg px-4 py-2 pr-8 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#dc2626]">
                <option>Tüm Bahisler</option>
                <option>6'lı Ganyan</option>
                <option>5'li Ganyan</option>
                <option>4'lü Ganyan</option>
              </select>
              <ChevronRight className="absolute right-2 top-1/2 -translate-y-1/2 rotate-90 text-gray-400" size={16} />
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ffcc00]"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-16">
              {predictions.length === 0 ? (
                <div className="col-span-full py-12 text-center bg-[#020f3a] rounded-[40px] border border-white/5">
                  <p className="text-gray-500 italic">Henüz güncel tahmin bulunmuyor.</p>
                </div>
              ) : (
                predictions.map((pred, idx) => {
                  const isLocked = !pred.isPublic && !isVip && pred.visibility !== 'sample' && pred.visibility !== 'public';
                  return (
                    <CouponCard
                      key={pred.id}
                      title={pred.title}
                      authorName={pred.authorName || 'ALTILIYAKALATANADAM'}
                      authorImage={pred.image}
                      track={pred.track}
                      raceDate={pred.raceDate}
                      ayaklar={pred.ayaklar || []}
                      bahis={pred.kuponBedeli || 640}
                      misli={1}
                      kuponTutari={pred.kuponBedeli ? Number(pred.kuponBedeli) : 640}
                      badge={pred.badge || (pred.couponType === 'aggressive' ? 'AGRESİF' : pred.couponType === 'economic' ? 'EKONOMİK' : 'STANDART')}
                      confidenceScore={pred.confidenceScore || 85}
                      isVip={isVip}
                      isPublic={pred.isPublic}
                      visibility={pred.visibility}
                      views={pred.views || 0}
                      locked={isLocked}
                      onClick={() => navigate(`/tahmin/${pred.slug}`)}
                    />
                  );
                })
              )}
            </div>
          </>
        )}
      </main>
  );
}
