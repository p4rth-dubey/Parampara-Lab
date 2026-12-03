import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export default function AudioButton({ text, lang = 'en', label, className = '' }) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false);
      return;
    }
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
  }, []);

  const getVoiceLang = (l) => {
    const norm = (l || 'en').toLowerCase().slice(0, 2);
    switch (norm) {
      case 'hi': return 'hi-IN';
      case 'mr': return 'mr-IN';
      case 'gu': return 'gu-IN';
      case 'ta': return 'ta-IN';
      case 'te': return 'te-IN';
      case 'kn': return 'kn-IN';
      case 'bn': return 'bn-IN';
      case 'pa': return 'pa-IN';
      default:   return 'en-IN';
    }
  };

  const handleToggle = (e) => {
    e.stopPropagation();
    if (!supported || !text) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);

    // Detect if Google Translate changed document lang, otherwise use app lang
    const docLang = (typeof document !== 'undefined' && document.documentElement.lang) || '';
    const effectiveLang = lang !== 'en' ? lang : (docLang && docLang !== 'en' ? docLang : 'en');
    const targetLang = getVoiceLang(effectiveLang);
    const shortLang = targetLang.slice(0, 2);

    utterance.lang = targetLang;
    utterance.rate = 0.92;
    utterance.pitch = 1.0;

    const available = voices.length ? voices : window.speechSynthesis.getVoices();
    const matchExact = available.find(v => v.lang.replace('_', '-').toLowerCase() === targetLang.toLowerCase());
    const matchShort = available.find(v => v.lang.toLowerCase().startsWith(shortLang));
    // Fallback for Marathi/Gujarati if OS lacks mr-IN/gu-IN: use hi-IN rather than English
    const matchIndic = (shortLang === 'mr' || shortLang === 'gu')
      ? available.find(v => v.lang.toLowerCase().startsWith('hi'))
      : null;

    const chosen = matchExact || matchShort || matchIndic;
    if (chosen) {
      utterance.voice = chosen;
      utterance.lang = chosen.lang;
    }

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  if (!supported) return null;

  return (
    <button
      onClick={handleToggle}
      type="button"
      className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-full transition-all shadow-sm active:scale-95 cursor-pointer ${
        speaking
          ? 'bg-amber-500 text-[#071A12] ring-2 ring-amber-300 animate-pulse'
          : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-400/35'
      } ${className}`}
      title={speaking ? 'Stop narration' : 'Listen via voice'}
      aria-label={label || (speaking ? 'Stop narration' : 'Listen via voice')}
    >
      {speaking ? (
        <>
          <VolumeX className="w-4 h-4 animate-bounce" />
          <span>{label || 'Stop'}</span>
        </>
      ) : (
        <>
          <Volume2 className="w-4 h-4 text-amber-400" />
          <span>{label || 'Listen'}</span>
        </>
      )}
    </button>
  );
}
