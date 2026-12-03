import React, { useState } from 'react';
import { ChevronRight, Thermometer, Droplets, Sprout, AlertTriangle, CheckCircle } from 'lucide-react';
import AudioButton from './AudioButton';
import { PhIndicatorSvg, EarthwormSoilSvg } from './SoilVisuals';
import {
  OrganicMatterIllustration,
  MoistureIllustration,
  NpkSymptomIllustration,
  FarmingMethodIllustration,
} from './FarmIllustrations';
import { soilProfiles } from '../data/indiaData';
import { uiTranslations } from '../data/uiTranslations';

const phColor = (ph, t) => {
  if (ph < 6)    return { bar: '#F87171', label: t.acidicLabel,   emoji: '🔴', hint: 'pH < 6.0' };
  if (ph <= 7.5) return { bar: '#34D399', label: t.neutralLabel,  emoji: '🟢', hint: 'pH 6.0 – 7.5' };
  return              { bar: '#60A5FA', label: t.alkalineLabel, emoji: '🔵', hint: 'pH > 7.5' };
};

const DiyTestBox = ({ title, steps, lang, t }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="pt-1">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/35 hover:bg-amber-500/25 cursor-pointer transition-colors"
      >
        {t.howToTestBtn}
      </button>
      {open && (
        <div className="mt-2.5 bg-[#061811]/90 border border-amber-400/30 rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-xs font-bold text-amber-300">{title}</p>
            <AudioButton text={`${title}. ${steps}`} lang={lang} label={t.listen} />
          </div>
          <p className="text-xs text-emerald-100/90 leading-relaxed">{steps}</p>
        </div>
      )}
    </div>
  );
};

const PictureSelectCard = ({ value, current, label, sublabel, visual, onSelect }) => {
  const active = current === value;
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={`relative flex flex-col items-center gap-2 p-3.5 rounded-2xl border-2 transition-all text-center cursor-pointer ${
        active
          ? 'border-amber-400 bg-emerald-500/20 shadow-lg shadow-emerald-950/50 scale-[1.02]'
          : 'border-emerald-500/20 bg-[#061811]/75 hover:border-emerald-400/50'
      }`}
    >
      {active && <CheckCircle size={17} className="text-amber-400 absolute top-2.5 right-2.5" />}
      {visual}
      <span className="text-sm font-bold text-white leading-tight">{label}</span>
      {sublabel && <span className="text-[11px] text-emerald-200/70 leading-snug">{sublabel}</span>}
    </button>
  );
};

export default function SoilDashboard({ farmData, onSubmit, lang }) {
  const t = uiTranslations[lang] || uiTranslations.en;
  const soilObj = soilProfiles[farmData.soilType] || soilProfiles['alluvial_loam'];
  const [ph, setPh] = useState(soilObj.defaultPh);
  const [organicMatter, setOrganicMatter] = useState('');
  const [soilColor, setSoilColor] = useState('');
  const [earthworms, setEarthworms] = useState('');
  const [moisture, setMoisture] = useState('');
  const [npkStatus, setNpkStatus] = useState({ nitrogen_low: false, phosphorus_low: false, potassium_low: false });
  const [prevCrop, setPrevCrop] = useState('');
  const [farmingMethod, setFarmingMethod] = useState('');
  const [errors, setErrors] = useState({});

  const toggleNpk = (key) => setNpkStatus(s => ({ ...s, [key]: !s[key] }));

  const validate = () => {
    const e = {};
    if (!organicMatter) e.organicMatter = '!';
    if (!soilColor)     e.soilColor     = '!';
    if (!earthworms)    e.earthworms    = '!';
    if (!moisture)      e.moisture      = '!';
    if (!farmingMethod) e.farmingMethod = '!';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSubmit({ ph, organicMatter, soilColor, earthworms, moisture, npkStatus, prevCrop, farmingMethod });
  };

  const phInfo = phColor(ph, t);
  const summary = `${farmData.farmerName ? `${t.namaste} ${farmData.farmerName}, ` : `${t.namaste}, `}${t.soilStepDesc} ${t.phTitle}: ${ph} (${phInfo.label}).`;

  return (
    <div className="w-full">
      {/* ── Full-width Top Banner ───────────────────────────────────────────── */}
      <div className="border-b border-emerald-500/20 bg-gradient-to-r from-[#062217]/95 via-[#0B3323]/90 to-[#062217]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center text-3xl shrink-0">
              {soilObj.emoji}
            </div>
            <div>
              <h2 className="font-black text-xl sm:text-2xl text-white leading-tight">
                {farmData.farmerName ? `${t.namaste}, ${farmData.farmerName}! 🙏` : t.step2}
              </h2>
              <p className="text-emerald-300 text-sm mt-0.5">
                {soilObj.name} · {farmData.stateObj?.name} · {farmData.landAcres} {t.acresUnit}
              </p>
              <p className="text-emerald-100/75 text-xs sm:text-sm mt-1">{t.soilStepDesc}</p>
            </div>
          </div>
          <AudioButton text={summary} lang={lang} label={t.listen} className="self-start sm:self-center shrink-0" />
        </div>
      </div>

      {/* ── Full-width 2-column Dashboard Grid ─────────────────────────────── */}
      <form onSubmit={handleSubmit} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* 1. pH Slider + DIY Red Cabbage Picture */}
          <section className="dark-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                <Thermometer size={20} className="text-amber-400" /> {t.phTitle}
              </h3>
              <span className="text-xs text-emerald-300/70">{t.phDefaultHint}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-5 bg-[#061811]/80 rounded-2xl p-2 border border-emerald-500/20">
                <PhIndicatorSvg className="w-full h-32" />
              </div>
              <div className="sm:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-emerald-200/70">{t.acidicLabel} (4.0)</span>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl font-black" style={{ color: phInfo.bar }}>{ph.toFixed(1)}</span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full text-[#042F2E]" style={{ background: phInfo.bar }}>
                      {phInfo.emoji} {phInfo.label}
                    </span>
                  </div>
                  <span className="text-xs text-emerald-200/70">{t.alkalineLabel} (9.0)</span>
                </div>

                <div className="relative h-3.5 rounded-full overflow-hidden"
                  style={{ background: 'linear-gradient(to right, #EF4444 0%, #F97316 20%, #EAB308 35%, #22C55E 50%, #22C55E 65%, #3B82F6 80%, #8B5CF6 100%)' }}>
                  <div className="absolute top-0 h-full w-1.5 bg-white rounded-full shadow-lg transition-all"
                    style={{ left: `calc(${((ph - 4) / 5) * 100}% - 3px)` }} />
                </div>

                <input
                  type="range" min="4.0" max="9.0" step="0.5"
                  value={ph} onChange={e => setPh(parseFloat(e.target.value))}
                  className="w-full accent-[#F59E0B] cursor-pointer"
                />

                <div className="bg-amber-500/10 border border-amber-400/25 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-xs font-bold text-amber-300">{t.diyPhTitle}</p>
                    <AudioButton text={`${t.diyPhTitle} ${t.diyPhDesc1} ${t.diyPhDesc2}`} lang={lang} label={t.listen} />
                  </div>
                  <p className="text-[11px] text-amber-100/85">{t.diyPhDesc1}</p>
                  <p className="text-[11px] text-amber-100/80">{t.diyPhDesc2}</p>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Organic Matter (Visual Picture Cards) */}
          <section className="dark-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                <Sprout size={20} className="text-emerald-400" /> {t.omTitle}
              </h3>
              {errors.organicMatter && <span className="text-xs text-rose-400 font-bold flex items-center gap-1"><AlertTriangle size={14}/> Required</span>}
            </div>
            <DiyTestBox title={t.omTestTitle} steps={t.omTestSteps} lang={lang} t={t} />
            <div className="grid grid-cols-3 gap-3">
              <PictureSelectCard value="low"    current={organicMatter} onSelect={setOrganicMatter}
                visual={<OrganicMatterIllustration level="low" />}    label={t.omLow}  sublabel={t.omLowSub} />
              <PictureSelectCard value="medium" current={organicMatter} onSelect={setOrganicMatter}
                visual={<OrganicMatterIllustration level="medium" />} label={t.omMed}  sublabel={t.omMedSub} />
              <PictureSelectCard value="high"   current={organicMatter} onSelect={setOrganicMatter}
                visual={<OrganicMatterIllustration level="high" />}   label={t.omHigh} sublabel={t.omHighSub} />
            </div>

            {/* Dry Soil Colour */}
            <div className="pt-2 border-t border-emerald-500/15">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-sm text-emerald-100">{t.colorTitle}</h4>
                {errors.soilColor && <span className="text-xs text-rose-400 font-bold">Required</span>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <PictureSelectCard value="dark" current={soilColor} onSelect={setSoilColor}
                  visual={<div className="w-12 h-8 rounded-lg bg-[#1F1A17] border border-emerald-400/30 shadow-inner" />}
                  label={t.colorDark} sublabel={t.colorDarkSub} />
                <PictureSelectCard value="pale" current={soilColor} onSelect={setSoilColor}
                  visual={<div className="w-12 h-8 rounded-lg bg-[#D6D3D1] border border-emerald-400/30 shadow-inner" />}
                  label={t.colorPale} sublabel={t.colorPaleSub} />
              </div>
            </div>
          </section>

          {/* 3. Earthworms + Soil Life Picture */}
          <section className="dark-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-white">{t.wormTitle}</h3>
                <p className="text-xs text-emerald-200/70 mt-0.5">{t.wormHint}</p>
              </div>
              {errors.earthworms && <span className="text-xs text-rose-400 font-bold">Required</span>}
            </div>
            <DiyTestBox title={t.wormTestTitle} steps={t.wormTestSteps} lang={lang} t={t} />
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-4 bg-[#061811]/80 rounded-2xl p-2 border border-emerald-500/20">
                <EarthwormSoilSvg className="w-full h-28" />
              </div>
              <div className="sm:col-span-8 grid grid-cols-3 gap-2.5">
                <PictureSelectCard value="none" current={earthworms} onSelect={setEarthworms}
                  visual={<span className="text-3xl">⚠️</span>} label={t.worm0}    sublabel={t.worm0Sub} />
                <PictureSelectCard value="few"  current={earthworms} onSelect={setEarthworms}
                  visual={<span className="text-3xl">🐛</span>} label={t.wormFew}  sublabel={t.wormFewSub} />
                <PictureSelectCard value="many" current={earthworms} onSelect={setEarthworms}
                  visual={<span className="text-3xl">🌱</span>} label={t.wormMany} sublabel={t.wormManySub} />
              </div>
            </div>
          </section>

          {/* 4. Moisture Picture Cards */}
          <section className="dark-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                <Droplets size={20} className="text-sky-400" /> {t.moistTitle}
              </h3>
              {errors.moisture && <span className="text-xs text-rose-400 font-bold">Required</span>}
            </div>
            <DiyTestBox title={t.moistTestTitle} steps={t.moistTestSteps} lang={lang} t={t} />
            <div className="grid grid-cols-3 gap-3">
              <PictureSelectCard value="dry"         current={moisture} onSelect={setMoisture}
                visual={<MoistureIllustration level="dry" />}         label={t.moistDry}  sublabel={t.moistDrySub} />
              <PictureSelectCard value="normal"      current={moisture} onSelect={setMoisture}
                visual={<MoistureIllustration level="normal" />}      label={t.moistNorm} sublabel={t.moistNormSub} />
              <PictureSelectCard value="waterlogged" current={moisture} onSelect={setMoisture}
                visual={<MoistureIllustration level="waterlogged" />} label={t.moistWet}  sublabel={t.moistWetSub} />
            </div>
          </section>

          {/* 5. NPK Leaf Symptoms with Leaf Pictures */}
          <section className="dark-card rounded-3xl p-6 space-y-4">
            <div>
              <h3 className="font-bold text-lg text-white">{t.npkTitle}</h3>
              <p className="text-xs text-emerald-200/70 mt-0.5">{t.npkHint}</p>
            </div>
            <DiyTestBox title={t.npkTestTitle} steps={t.npkTestSteps} lang={lang} t={t} />
            <div className="space-y-2.5">
              {[
                { key: 'nitrogen_low',   label: t.npkN, hint: t.npkNHint },
                { key: 'phosphorus_low', label: t.npkP, hint: t.npkPHint },
                { key: 'potassium_low',  label: t.npkK, hint: t.npkKHint },
              ].map(({ key, label, hint }) => (
                <button
                  key={key} type="button"
                  onClick={() => toggleNpk(key)}
                  className={`w-full flex items-center gap-3.5 p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    npkStatus[key]
                      ? 'border-amber-400 bg-amber-500/15'
                      : 'border-emerald-500/20 bg-[#061811]/75 hover:border-emerald-400/45'
                  }`}
                >
                  <NpkSymptomIllustration type={key} className="w-12 h-12 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-white">{label}</p>
                    <p className="text-xs text-emerald-200/70">{hint}</p>
                  </div>
                  <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                    npkStatus[key] ? 'bg-amber-400 border-amber-400 text-[#042F2E]' : 'border-emerald-500/40'
                  }`}>
                    {npkStatus[key] && <span className="font-black text-sm">✓</span>}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 6. Farming Method Picture Cards + Previous Crop */}
          <section className="dark-card rounded-3xl p-6 space-y-5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-lg text-white">{t.methodTitle}</h3>
                {errors.farmingMethod && <span className="text-xs text-rose-400 font-bold">Required</span>}
              </div>
              <div className="grid grid-cols-3 gap-3">
                <PictureSelectCard value="chemical" current={farmingMethod} onSelect={setFarmingMethod}
                  visual={<FarmingMethodIllustration method="chemical" />} label={t.methodChem} sublabel={t.methodChemSub} />
                <PictureSelectCard value="mixed"    current={farmingMethod} onSelect={setFarmingMethod}
                  visual={<FarmingMethodIllustration method="mixed" />}    label={t.methodMix}  sublabel={t.methodMixSub} />
                <PictureSelectCard value="organic"  current={farmingMethod} onSelect={setFarmingMethod}
                  visual={<FarmingMethodIllustration method="organic" />}  label={t.methodOrg}  sublabel={t.methodOrgSub} />
              </div>
            </div>

            <div className="pt-2 border-t border-emerald-500/15">
              <h4 className="font-bold text-sm text-emerald-100 mb-2">{t.prevCropTitle}</h4>
              <input
                type="text"
                className="input-field"
                placeholder={t.prevCropPlaceholder}
                value={prevCrop}
                onChange={e => setPrevCrop(e.target.value)}
              />
            </div>
          </section>
        </div>

        {/* ── Full-width Submit CTA ────────────────────────────────────────── */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#D97706] to-[#F59E0B] hover:from-[#B45309] hover:to-[#D97706] text-[#071A12] font-black text-lg py-4 rounded-2xl shadow-xl shadow-amber-900/30 flex items-center justify-center gap-3 active:scale-[0.99] transition-all cursor-pointer"
          >
            <Sprout size={22} />
            {t.submitSoilBtn}
            <ChevronRight size={22} />
          </button>
          <p className="text-center text-xs text-emerald-300/60 mt-3">{t.zeroCostNote}</p>
        </div>
      </form>
    </div>
  );
}
