import { useState, useRef, useEffect } from 'react';
import Hls from 'hls.js';
import { VolumeX, Radio, Loader2 } from 'lucide-react';

export default function BackgroundAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 1.0;
    const streamUrl = "https://tjktv-live.tjk.org/tjktv.m3u8";

    if (Hls.isSupported()) {
      const hls = new Hls({
        autoStartLoad: true, 
      });
      hlsRef.current = hls;
      
      hls.loadSource(streamUrl);
      hls.attachMedia(audio);

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.warn("HLS Network Error - Reconnecting...");
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.warn("HLS Media Error - Recovering...");
              hls.recoverMediaError();
              break;
            default:
              console.error("HLS Fatal Error", data);
              hls.destroy();
              break;
          }
        }
      });
    } else if (audio.canPlayType('application/vnd.apple.mpegurl')) {
      audio.src = streamUrl;
    }

    const handlePlaying = () => {
      setIsLoading(false);
      setIsPlaying(true);
    };

    const handleWaiting = () => setIsLoading(true);
    
    const handlePause = () => {
      setIsPlaying(false);
      setIsLoading(false);
    };

    const handleError = () => {
      console.error("Audio error:", audio.error);
      setIsPlaying(false);
      setIsLoading(false);
    };

    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      if (hlsRef.current) {
        hlsRef.current.destroy();
      }
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
    } else {
      setIsLoading(true);
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error("Oynatma hatası:", error);
          setIsLoading(false);
          setIsPlaying(false);
        });
      }
    }
  };

  return (
    <>
      {/* Görünmez ama gerçek audio/video bileşeni */}
      <audio
        ref={audioRef}
        playsInline
        className="absolute opacity-0 pointer-events-none w-[1px] h-[1px] overflow-hidden left-[-9999px]"
      />

      <button
        onClick={togglePlay}
        className={`fixed bottom-[100px] left-6 z-50 p-4 rounded-full shadow-[0_0_20px_rgba(0,0,0,0.5)] transition-all duration-300 border-2 backdrop-blur-md flex flex-col items-center justify-center gap-1 group ${
          isPlaying || isLoading
          ? 'bg-[#ffcc00]/20 border-[#ffcc00] text-[#ffcc00] hover:bg-[#ffcc00]/30 animate-pulse' 
          : 'bg-black/80 border-gray-600 text-gray-400 hover:bg-black hover:text-white'
        }`}
        title={isPlaying ? "Canlı Spikeri Kapat" : "Canlı Yarış Spikeri'ni Aç"}
      >
        {isLoading ? (
          <>
            <Loader2 size={24} className="animate-spin text-[#ffcc00]" />
            <span className="text-[8px] font-black uppercase tracking-wider text-[#ffcc00] animate-pulse">BAĞLANIYOR...</span>
          </>
        ) : isPlaying ? (
          <>
            <Radio size={20} className="text-[#ffcc00] drop-shadow-[0_0_8px_rgba(255,204,0,0.8)]" />
            <span className="text-[8px] font-black uppercase tracking-wider">CANLI SPİKER</span>
          </>
        ) : (
          <VolumeX size={24} />
        )}
      </button>
    </>
  );
}
