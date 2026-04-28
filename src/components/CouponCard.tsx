/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Lock, Eye, Star, ChevronRight } from 'lucide-react';

interface Ayak {
  legNo: number;
  raceNo: number;
  analysis?: string;
  horses?: string;
  banko?: boolean;
  confidence?: number;
}

interface CouponCardProps {
  id?: string;
  title: string;
  authorName: string;
  authorImage?: string;
  track: string;
  raceDate: string;
  ayaklar: Ayak[];
  bahis?: number | string;
  misli?: number | string;
  kuponTutari?: number | string;
  badge?: string;
  confidenceScore?: number;
  isVip?: boolean;
  isPublic?: boolean;
  visibility?: 'vip' | 'public' | 'sample';
  views?: number;
  onClick?: () => void;
  locked?: boolean;
}

export default function CouponCard({
  id,
  title,
  authorName,
  authorImage,
  track,
  raceDate,
  ayaklar,
  bahis = 640,
  misli = 1,
  kuponTutari,
  badge,
  confidenceScore = 85,
  isVip = false,
  isPublic = false,
  visibility = 'vip',
  views = 0,
  onClick,
  locked = false
}: CouponCardProps) {
  const displayAyaklar = ayaklar?.slice(0, 6) || [];
  const displayTutar = kuponTutari || (Number(bahis) * Number(misli));

  const getHorsesArray = (horsesStr?: string): string[] => {
    if (!horsesStr) return [];
    return horsesStr.split(/[,/\s-]+/).map(h => h.trim()).filter(Boolean);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200"
    >
      {/* Locked Overlay */}
      {locked && (
        <div className="relative">
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#dc2626]/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <Lock size={28} className="text-[#dc2626]" />
              </div>
              <p className="text-sm font-bold text-gray-800">VIP Üyelik Gerekli</p>
              <p className="text-xs text-gray-500 mt-1">Kuponu görmek için giriş yapın</p>
            </div>
          </div>
        </div>
      )}

      {/* Author Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-gray-200">
            <img
              src={authorImage || 'https://i.pravatar.cc/300?u=author'}
              alt={authorName}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://i.pravatar.cc/300?u=default';
              }}
            />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900">{authorName || 'ALTILIYAKALATANADAM'}</h3>
            <p className="text-xs text-gray-500">6'lı Ganyan - {track}</p>
          </div>
        </div>
        {badge && (
          <div className="bg-[#dc2626] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide">
            {badge}
          </div>
        )}
      </div>

      {/* Ayaklar / Legs */}
      <div className="divide-y divide-gray-100">
        {displayAyaklar.map((ayak, index) => {
          const horses = getHorsesArray(ayak.horses);
          const isBanko = ayak.banko;

          return (
            <div
              key={index}
              className={`flex items-center px-4 py-3 ${isBanko ? 'bg-yellow-50' : 'bg-white'}`}
            >
              <div className="flex items-center space-x-2 w-20 shrink-0">
                <span className="text-sm font-bold text-gray-900">{index + 1}. Ayak</span>
                <ChevronRight size={14} className="text-gray-400" />
              </div>
              <div className="flex-1 flex items-center flex-wrap gap-2">
                {horses.length > 0 ? (
                  horses.map((horse, hIdx) => (
                    <span
                      key={hIdx}
                      className={`inline-flex items-center justify-center min-w-7 h-7 px-2 rounded text-sm font-bold ${
                        isBanko
                          ? 'bg-[#dc2626] text-white'
                          : 'bg-gray-100 text-gray-800 border border-gray-200'
                      }`}
                    >
                      {horse}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-400 italic">-</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer - Bet Info */}
      <div className="bg-gray-50 p-4 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500">Bahis:</span>
              <span className="text-sm font-bold text-gray-900">{bahis}</span>
            </div>
            <div className="w-px h-4 bg-gray-300"></div>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500">Misli:</span>
              <span className="text-sm font-bold text-gray-900">{misli}</span>
            </div>
          </div>
          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <Eye size={12} />
            <span>{views}</span>
          </div>
        </div>
        <div className="flex items-center justify-between mt-3">
          <div className="text-xs text-gray-500">
            Kupon Tutarı: <span className="text-sm font-bold text-gray-900">{displayTutar.toLocaleString('tr-TR')} TL</span>
          </div>
          {confidenceScore > 0 && (
            <div className="flex items-center space-x-1 bg-[#dc2626]/10 px-2 py-1 rounded-lg">
              <Star size={10} className="text-[#dc2626] fill-[#dc2626]" />
              <span className="text-[10px] font-bold text-[#dc2626]">%{confidenceScore}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Button */}
      <div className="p-4 pt-0">
        <button
          onClick={onClick}
          className="w-full bg-[#dc2626] hover:bg-[#b91d1d] text-white font-bold py-3 px-4 rounded-xl transition-colors flex items-center justify-center space-x-2"
        >
          <span className="underline">6'lı Ganyan Oyna</span>
        </button>
      </div>
    </motion.div>
  );
}
