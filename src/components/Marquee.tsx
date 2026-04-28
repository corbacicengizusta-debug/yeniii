import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

const DEFAULT_TEXT = 'KAZANMAK HERKESİN HAKKI .. TEK TEK TEKS';

export default function Marquee() {
  const [text, setText] = useState(DEFAULT_TEXT);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'site_settings', 'marquee'), (snap) => {
      if (snap.exists() && snap.data().text) {
        setText(snap.data().text);
      }
    }, () => {
      // Firestore erişim hatası olursa varsayılan metni kullan
    });
    return () => unsub();
  }, []);

  return (
    <div className="w-full bg-[#010a26] border-y border-[#ffcc00]/20 py-3 overflow-hidden relative z-30" style={{ maxWidth: '100vw' }}>
      <div style={{
        display: 'flex',
        width: 'max-content',
        animation: 'marqueeAnim 20s linear infinite',
      }}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="text-[#ffcc00] font-black text-xl md:text-2xl italic tracking-tighter uppercase drop-shadow-[0_0_10px_rgba(255,204,0,0.8)] mx-8 whitespace-nowrap">
            {text}
          </span>
        ))}
      </div>

      <style>{`
        @keyframes marqueeAnim {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
