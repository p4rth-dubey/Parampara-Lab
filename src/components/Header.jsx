import React, { useState, useEffect } from 'react';
import { Sprout, Wifi, WifiOff, Download, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Header({ lang, setLang, t }) {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installState, setInstallState] = useState('idle'); // 'idle' | 'available' | 'installed'

  useEffect(() => {
    const up   = () => setIsOnline(true);
    const down = () => setIsOnline(false);
    window.addEventListener('online',  up);
    window.addEventListener('offline', down);

    const handlePrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setInstallState('available');
    };
    window.addEventListener('beforeinstallprompt', handlePrompt);

    const mq = window.matchMedia('(display-mode: standalone)');
    if (mq.matches) setInstallState('installed');
    mq.addEventListener('change', (e) => {
      if (e.matches) setInstallState('installed');
    });

    return () => {
      window.removeEventListener('online',  up);
      window.removeEventListener('offline', down);
      window.removeEventListener('beforeinstallprompt', handlePrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setInstallState('installed');
    setDeferredPrompt(null);
  };

  const languages = [
    { code: 'hi', label: 'हिन्दी' },
    { code: 'mr', label: 'मराठी' },
    { code: 'gu', label: 'ગુ'      },
    { code: 'en', label: 'EN'      },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#FAF8F5]/96 backdrop-blur-md border-b border-[#E5E0D8] shadow-sm">
      {/* ── Tagline Ribbon ─────────────────────────────────────── */}
      <div className="bg-[#1B4332] text-amber-300 py-1.5 px-4 text-center font-black tracking-widest text-[11px] md:text-xs uppercase flex items-center justify-center gap-2">
        <Sparkles className="w-3 h-3 text-amber-400 shrink-0 animate-pulse" />
        <span className="truncate">{t.tagline}</span>
        <Sparkles className="w-3 h-3 text-amber-400 shrink-0 animate-pulse" />
      </div>

      {/* ── Main Header Row ────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-3 flex-wrap">

        {/* Logo + Name */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2D6A4F] to-[#1B4332] flex items-center justify-center shadow-md shrink-0">
            <Sprout className="w-5 h-5 text-amber-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-black tracking-tight text-[#1F2937] leading-none">
                Parampara-Lab
              </h1>
              <span className="hidden sm:inline-block text-[10px] font-bold tracking-widest px-2 py-0.5 rounded-full bg-[#D97706]/15 text-[#B45309] border border-[#D97706]/30 uppercase">
                RSBVP 2026
              </span>
            </div>
            <p className="hidden md:block text-[11px] text-[#2D6A4F] font-semibold mt-0.5 truncate">
              {t.subtheme}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 ml-auto flex-wrap">

          {/* Online Badge */}
          <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
            isOnline
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-amber-50 text-amber-900 border-amber-300'
          }`}>
            {isOnline
              ? <><Wifi className="w-3 h-3 text-emerald-600" /><span>Online</span></>
              : <><WifiOff className="w-3 h-3 text-amber-600" /><span>Offline ✓</span></>
            }
          </div>

          {/* Install PWA */}
          {installState === 'available' && (
            <button
              onClick={handleInstall}
              className="flex items-center gap-1.5 bg-[#D97706] hover:bg-[#B45309] text-white px-3 py-1.5 rounded-full text-[11px] font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install App</span>
            </button>
          )}
          {installState === 'installed' && (
            <div className="hidden sm:flex items-center gap-1 text-[11px] text-emerald-700 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Installed</span>
            </div>
          )}

          {/* Language Switcher */}
          <div className="flex bg-[#EFECE6] p-0.5 rounded-xl border border-[#DCD6CC] gap-0.5">
            {languages.map(({ code, label }) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer select-none ${
                  lang === code
                    ? 'bg-[#2D6A4F] text-white shadow-sm'
                    : 'text-[#4B5563] hover:text-[#1F2937]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
