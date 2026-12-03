import React, { useState } from 'react';
import {
  MapPin, ArrowRight, CheckCircle2, Compass, Layers,
  AlertCircle, Sprout, Sparkles, Globe
} from 'lucide-react';
import AudioButton from './AudioButton';
import { regionalSoilDatabase, predictSoilFromCoordinates } from '../data/regionalSoils';

export default function ModuleWelcome({ lang, t, onSelectSoil, currentSoil, onProceedToDiy }) {
  const [detecting, setDetecting] = useState(false);
  const [geoNotice, setGeoNotice] = useState(null);

  /* ─── GPS Detection ─────────────────────────────────────── */
  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      setGeoNotice({ type: 'warn', msg: 'Geolocation not supported. Please tap a soil card below.' });
      return;
    }
    setDetecting(true);
    setGeoNotice(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude: lat, longitude: lon } }) => {
        setDetecting(false);
        const soil = predictSoilFromCoordinates(lat, lon);
        onSelectSoil(soil);
        setGeoNotice({
          type: 'success',
          msg: `GPS: ${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E → ${soil.name}`
        });
      },
      () => {
        setDetecting(false);
        onSelectSoil(regionalSoilDatabase[0]);
        setGeoNotice({ type: 'info', msg: t.detectingLoc });
      },
      { timeout: 8000 }
    );
  };

  /* ─── Voice welcome text ────────────────────────────────── */
  const welcomeAudio = `${t.welcomeTitle}. ${t.tagline}. ${t.welcomeDesc}`;

  return (
    <div className="space-y-6">

      {/* ── Hero Card ────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2D6A4F] via-[#245942] to-[#1B4332] text-white p-6 md:p-10 shadow-2xl">
        {/* Background decorative blobs */}
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />
        {/* Decorative sprout icon top-right */}
        <div className="absolute top-6 right-6 opacity-10">
          <Sprout className="w-24 h-24 text-amber-300" />
        </div>

        <div className="relative z-10 max-w-3xl space-y-5">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-300/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.heroBadge}</span>
          </div>

          {/* Tagline block — most prominent element */}
          <div className="border-l-4 border-amber-400 pl-5 py-1 space-y-1">
            <p className="text-amber-400/70 font-bold uppercase tracking-widest text-[11px]">
              Core Philosophy of Parampara-Lab
            </p>
            <h2 className="text-xl md:text-3xl font-black text-amber-300 leading-snug tracking-tight">
              "{t.tagline}"
            </h2>
          </div>

          {/* Title */}
          <h3 className="text-2xl md:text-4xl font-extrabold text-white leading-tight">
            {t.welcomeTitle}
          </h3>

          {/* Description */}
          <p className="text-sm md:text-base text-emerald-100/85 leading-relaxed max-w-2xl">
            {t.welcomeDesc}
          </p>

          {/* Audio Button */}
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <AudioButton
              text={welcomeAudio}
              lang={lang}
              label={t.listenAudio}
              className="!bg-amber-400 !text-gray-900 !border-amber-500 font-bold px-4 py-2 !text-sm"
            />
            <span className="text-xs text-emerald-200/70 italic">
              Full audio narration available
            </span>
          </div>
        </div>
      </div>

      {/* ── GPS + Regional Soil Selector ─────────────────────── */}
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-[#E5E0D8] space-y-6">

        {/* GPS Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Compass className="w-5 h-5 text-[#2D6A4F]" />
              <h3 className="text-lg font-bold text-[#1F2937]">
                {t.autoDetectBtn}
              </h3>
            </div>
            <p className="text-xs text-gray-500">
              Uses GPS coordinates to predict your agro-climatic soil zone
            </p>
          </div>

          <button
            onClick={handleGeolocation}
            disabled={detecting}
            className="flex items-center justify-center gap-2 bg-[#2D6A4F] hover:bg-[#1B4332] text-white font-bold px-5 py-3 rounded-2xl shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-70 select-none shrink-0"
          >
            <MapPin className={`w-4 h-4 text-amber-300 ${detecting ? 'animate-bounce' : ''}`} />
            <span>{detecting ? '…Detecting' : t.autoDetectBtn}</span>
          </button>
        </div>

        {/* GPS Notice */}
        {geoNotice && (
          <div className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
            geoNotice.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border border-amber-200 text-amber-900'
          }`}>
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{geoNotice.msg}</span>
          </div>
        )}

        {/* Detected Soil Card */}
        {currentSoil && (
          <div className="p-5 rounded-2xl bg-[#FAF8F5] border-2 border-[#2D6A4F]/25 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                  {t.locDetected}
                </span>
                <h4 className="text-lg font-bold text-[#1F2937] flex items-center gap-2 mt-0.5">
                  {t[currentSoil.typeKey] || currentSoil.name}
                  <CheckCircle2 className="w-4 h-4 text-[#2D6A4F]" />
                </h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  Regions: {currentSoil.regions}
                </p>
              </div>
              <AudioButton
                text={`${t[currentSoil.typeKey] || currentSoil.name}. ${t[currentSoil.typeKey + 'Desc'] || currentSoil.keyNutrients}`}
                lang={lang}
                label={t.listenAudio}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-white p-3 rounded-xl border border-gray-100">
                <span className="font-bold text-gray-500 block mb-0.5">Water Holding</span>
                <span className="text-[#1F2937] font-semibold">{currentSoil.waterRetention}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-gray-100">
                <span className="font-bold text-gray-500 block mb-0.5">Nutrient Tendency</span>
                <span className="text-[#1F2937] font-semibold">{currentSoil.keyNutrients}</span>
              </div>
            </div>

            {/* DIY Verification Invitation */}
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <p className="text-xs text-[#2D6A4F] font-semibold">
                💡 {t.verifyDiyPrompt}
              </p>
              <button
                onClick={onProceedToDiy}
                className="shrink-0 inline-flex items-center gap-2 bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all active:scale-95 cursor-pointer select-none"
              >
                {t.startDiyBtn}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Manual Regional Soil Cards */}
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#2D6A4F]" />
            {t.manualSelectPrompt}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {regionalSoilDatabase.map((soil) => {
              const isSelected = currentSoil?.id === soil.id;
              const title = t[soil.typeKey] || soil.name;
              const desc  = t[soil.typeKey + 'Desc'] || soil.regions;

              return (
                <div
                  key={soil.id}
                  onClick={() => onSelectSoil(soil)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all select-none group ${
                    isSelected
                      ? 'border-[#2D6A4F] bg-[#2D6A4F]/5 shadow-sm ring-1 ring-[#2D6A4F]/20'
                      : 'border-gray-200 hover:border-gray-300 bg-white hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="font-bold text-sm text-[#1F2937] leading-snug">
                      {title}
                    </span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-0.5" />}
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-3">
                    {desc}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <span className="text-[11px] italic text-gray-400">
                      {soil.regions.split(',')[0].trim()}
                    </span>
                    <AudioButton text={`${title}. ${desc}`} lang={lang} label={t.listenAudio} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Exhibition Info Card ──────────────────────────────── */}
      <div className="rounded-3xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 p-6 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#D97706] text-white flex items-center justify-center">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-[#1F2937] text-sm">About This App</h4>
            <p className="text-xs text-[#B45309]">RSBVP 2026 Science Exhibition · Sub-theme: Indigenous Agricultural Practices</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
          {[
            { label: '₹0', desc: 'Soil Testing Cost' },
            { label: '4', desc: 'Languages Supported' },
            { label: '5', desc: 'Modules' },
            { label: '100%', desc: 'Works Offline' },
          ].map(({ label, desc }) => (
            <div key={desc} className="bg-white/70 rounded-xl p-3 border border-amber-100">
              <span className="text-2xl font-black text-[#D97706] block">{label}</span>
              <span className="text-[11px] text-gray-600 font-semibold">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
