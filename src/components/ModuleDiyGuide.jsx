import React, { useState } from 'react';
import { CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import AudioButton from './AudioButton';
import { SqueezeRibbonSvg, GlassJarSvg, PhIndicatorSvg, EarthwormSoilSvg } from './SoilVisuals';

/* ─── Reusable Option Card ───────────────────────────────────── */
function OptionCard({ title, desc, isSelected, onSelect, accentColor = '[#2D6A4F]', lang, t }) {
  return (
    <div
      onClick={onSelect}
      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all select-none ${
        isSelected
          ? `border-[#2D6A4F] bg-[#2D6A4F]/8 shadow-sm ring-1 ring-[#2D6A4F]/20`
          : 'border-gray-200 hover:border-gray-300 bg-[#FAF8F5] hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <span className="font-bold text-sm text-[#1F2937] leading-snug">{title}</span>
        {isSelected && <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-0.5" />}
      </div>
      <p className="text-xs text-gray-500 leading-relaxed mb-3">{desc}</p>
      <div className="flex justify-end pt-2 border-t border-gray-200/60">
        <AudioButton text={`${title}. ${desc}`} lang={lang} label={t.listenAudio} />
      </div>
    </div>
  );
}

export default function ModuleDiyGuide({ lang, t, diyValues, setDiyValues, onProceedToDiagnosis }) {
  const [texture1Visual, setTexture1Visual] = useState('ribbon');

  const sel = (key, val) => setDiyValues(prev => ({ ...prev, [key]: val }));
  const allSelected = diyValues.texture && diyValues.ph && diyValues.soilColor && diyValues.earthworms;

  return (
    <div className="space-y-8">

      {/* ── Module Header ─────────────────────────────────────── */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E0D8] shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#D97706] bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
              Module 2 · Zero-Cost Field Science
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#1F2937]">
              {t.diyHeader}
            </h2>
            <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
              {t.diySubhead}
            </p>
          </div>
          <AudioButton
            text={`${t.diyHeader}. ${t.diySubhead}`}
            lang={lang}
            label={t.listenAudio}
            className="shrink-0 self-start"
          />
        </div>

        {/* Progress Indicator */}
        <div className="flex gap-2 pt-2">
          {['texture', 'ph', 'soilColor', 'earthworms'].map((key, i) => (
            <div key={key} className="flex-1">
              <div className={`h-1.5 rounded-full transition-all ${
                diyValues[key] ? 'bg-[#2D6A4F]' : 'bg-gray-200'
              }`} />
              <span className="text-[9px] text-gray-400 font-bold mt-1 block text-center">
                Test {i + 1}{i < 3 ? '' : ''}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ══ TEST 1: Soil Texture ═══════════════════════════════ */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E0D8] shadow-sm space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#2D6A4F] text-white flex items-center justify-center font-black text-lg shadow-sm shrink-0">
              1
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1F2937]">{t.test1Title}</h3>
              <p className="text-xs text-[#D97706] font-semibold">{t.test1Subtitle}</p>
            </div>
          </div>
          <AudioButton text={`${t.test1Title}. ${t.test1Guide}`} lang={lang} label={t.listenAudio} />
        </div>

        {/* Visual toggle */}
        <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-gray-200 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-bold text-gray-700">Science Illustration:</span>
            <div className="flex gap-1.5">
              {[
                { id: 'ribbon', label: 'Ribbon Method' },
                { id: 'jar',    label: 'Jar Method'    },
              ].map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => setTexture1Visual(id)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                    texture1Visual === id
                      ? 'bg-[#2D6A4F] text-white'
                      : 'bg-white text-gray-500 border border-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-xl overflow-hidden border border-gray-200">
            {texture1Visual === 'ribbon' ? <SqueezeRibbonSvg /> : <GlassJarSvg />}
          </div>
          <p className="text-xs text-gray-700 leading-relaxed bg-white/80 p-3 rounded-xl border border-gray-100">
            {t.test1Guide}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <OptionCard title={t.test1Opt1} desc={t.test1Opt1Desc} isSelected={diyValues.texture === 'sandy'} onSelect={() => sel('texture', 'sandy')} lang={lang} t={t} />
          <OptionCard title={t.test1Opt2} desc={t.test1Opt2Desc} isSelected={diyValues.texture === 'loam'}  onSelect={() => sel('texture', 'loam')}  lang={lang} t={t} />
          <OptionCard title={t.test1Opt3} desc={t.test1Opt3Desc} isSelected={diyValues.texture === 'clay'}  onSelect={() => sel('texture', 'clay')}  lang={lang} t={t} />
        </div>
      </div>

      {/* ══ TEST 2: Soil pH ════════════════════════════════════ */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E0D8] shadow-sm space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#D97706] text-white flex items-center justify-center font-black text-lg shadow-sm shrink-0">
              2
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1F2937]">{t.test2Title}</h3>
              <p className="text-xs text-[#2D6A4F] font-semibold">{t.test2Subtitle}</p>
            </div>
          </div>
          <AudioButton text={`${t.test2Title}. ${t.test2Guide}`} lang={lang} label={t.listenAudio} />
        </div>

        <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-gray-200 space-y-3">
          <div className="rounded-xl overflow-hidden border border-gray-200">
            <PhIndicatorSvg />
          </div>
          <p className="text-xs text-gray-700 leading-relaxed bg-white/80 p-3 rounded-xl border border-gray-100">
            {t.test2Guide}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { val: 'acidic',   title: t.test2Opt1, desc: t.test2Opt1Desc },
            { val: 'neutral',  title: t.test2Opt2, desc: t.test2Opt2Desc },
            { val: 'alkaline', title: t.test2Opt3, desc: t.test2Opt3Desc },
          ].map(({ val, title, desc }) => (
            <OptionCard
              key={val}
              title={title}
              desc={desc}
              isSelected={diyValues.ph === val}
              onSelect={() => sel('ph', val)}
              lang={lang}
              t={t}
            />
          ))}
        </div>
      </div>

      {/* ══ TEST 3: Organic Matter & Earthworms ═══════════════ */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E0D8] shadow-sm space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1B4332] text-white flex items-center justify-center font-black text-lg shadow-sm shrink-0">
              3
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1F2937]">{t.test3Title}</h3>
              <p className="text-xs text-[#D97706] font-semibold">{t.test3Subtitle}</p>
            </div>
          </div>
          <AudioButton text={`${t.test3Title}. ${t.test3Guide}`} lang={lang} label={t.listenAudio} />
        </div>

        <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-gray-200 space-y-3">
          <div className="rounded-xl overflow-hidden border border-gray-200">
            <EarthwormSoilSvg />
          </div>
          <p className="text-xs text-gray-700 leading-relaxed bg-white/80 p-3 rounded-xl border border-gray-100">
            {t.test3Guide}
          </p>
        </div>

        {/* Soil Color */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-500 block">
            {t.test3ColorLabel}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { val: 'dark', label: t.test3ColorDark },
              { val: 'pale', label: t.test3ColorPale },
            ].map(({ val, label }) => (
              <div
                key={val}
                onClick={() => sel('soilColor', val)}
                className={`p-3.5 rounded-2xl border-2 cursor-pointer select-none flex items-center justify-between gap-2 transition-all ${
                  diyValues.soilColor === val
                    ? 'border-[#2D6A4F] bg-[#2D6A4F]/8 font-bold'
                    : 'border-gray-200 bg-[#FAF8F5] hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full border-2 border-white shadow-sm ${
                    val === 'dark' ? 'bg-[#1C0A00]' : 'bg-[#D1C4B1]'
                  }`} />
                  <span className="text-sm text-[#1F2937]">{label}</span>
                </div>
                {diyValues.soilColor === val && <CheckCircle2 className="w-4 h-4 text-[#2D6A4F]" />}
              </div>
            ))}
          </div>
        </div>

        {/* Earthworm Count */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-500 block">
            {t.test3WormLabel}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { val: 'zero', label: t.test3WormZero },
              { val: 'few',  label: t.test3WormFew  },
              { val: 'many', label: t.test3WormMany },
            ].map(({ val, label }) => (
              <div
                key={val}
                onClick={() => sel('earthworms', val)}
                className={`p-3.5 rounded-2xl border-2 cursor-pointer select-none flex items-center justify-between gap-2 transition-all text-sm ${
                  diyValues.earthworms === val
                    ? 'border-[#2D6A4F] bg-[#2D6A4F]/8 font-bold text-[#1F2937]'
                    : 'border-gray-200 bg-[#FAF8F5] hover:border-gray-300 text-gray-700'
                }`}
              >
                {label}
                {diyValues.earthworms === val && <CheckCircle2 className="w-4 h-4 text-[#2D6A4F]" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── CTA Button ───────────────────────────────────────── */}
      <div className="text-center pt-2">
        <button
          onClick={onProceedToDiagnosis}
          disabled={!allSelected}
          className="inline-flex items-center justify-center gap-3 bg-[#2D6A4F] hover:bg-[#1B4332] disabled:opacity-60 text-white font-bold text-base px-8 py-4 rounded-2xl shadow-lg shadow-[#2D6A4F]/25 transition-all active:scale-95 cursor-pointer select-none w-full sm:w-auto"
        >
          <Sparkles className="w-5 h-5 text-amber-300" />
          {t.saveDiagnosisBtn}
          <ArrowRight className="w-5 h-5" />
        </button>
        {!allSelected && (
          <p className="text-xs text-gray-400 mt-2">Complete all 3 tests above to continue</p>
        )}
      </div>
    </div>
  );
}
