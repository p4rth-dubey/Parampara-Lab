import React, { useState } from 'react';
import { FlaskConical, Clock, CloudSun, Play, Sprout, Stethoscope } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer
} from 'recharts';
import AudioButton from './AudioButton';
import CropScanner from './CropScanner';
import { FermentingPotSvg } from './SoilVisuals';
import { BioInputIllustration } from './FarmIllustrations';
import { uiTranslations } from '../data/uiTranslations';
import { translations } from '../data/translations';
import {
  scaleBioFormulations,
  computeFermentationHours,
  generateBacterialGrowthCurve
} from '../engine/bioMath';

const CROPS = [
  { id: 'wheat',   label: 'Wheat (गेहूं)',   emoji: '🌾' },
  { id: 'soybean', label: 'Soybean (सोयाबीन)', emoji: '🫘' },
  { id: 'cotton',  label: 'Cotton (कपास)',   emoji: '☁️' },
  { id: 'tomato',  label: 'Tomato (टमाटर)', emoji: '🍅' },
  { id: 'rice',    label: 'Rice (धान)',     emoji: '🌾' },
];

const PEST_SYMPTOMS = [
  { id: 'neemashtra', icon: '🦟', symptom: 'Aphids, Whiteflies & Leaf Curl', rx: 'Neemashtra' },
  { id: 'agniastra',  icon: '🐛', symptom: 'Stem / Fruit Borer & Bollworm',  rx: 'Agniastra' },
  { id: 'dashparni',  icon: '🪲', symptom: 'Severe Caterpillar / Multi-Pest',rx: 'Dashparni Ark' },
  { id: 'kunapajala', icon: '🍂', symptom: 'Weak Growth / Nutrient Stress',  rx: 'Kunapajala' },
  { id: 'beejamrut',  icon: '🌱', symptom: 'Seed Rot / Poor Germination',    rx: 'Beejamrut' },
];

export default function FormulatorPage({
  lang,
  farmProfile,
  setFarmProfile,
  soilReport,
  onStartBatch,
  onScanComplete,
}) {
  const ui = uiTranslations[lang] || uiTranslations.en;
  const tr = translations[lang] || translations.en;

  const [crop, setCrop] = useState(farmProfile.crop || 'wheat');
  const [acres, setAcres] = useState(farmProfile.landAcres || 1);
  const [temp, setTemp] = useState(farmProfile.temp || 28);
  const [weatherStatus, setWeatherStatus] = useState('');
  const [activeTab, setActiveTab] = useState('jeevamrut');

  const formulas = scaleBioFormulations(crop, acres, soilReport);
  const formulaList = [
    formulas.jeevamrut,
    formulas.kunapajala,
    formulas.beejamrut,
    formulas.neemashtra,
    formulas.agniastra,
    formulas.dashparni,
  ];
  const selected = formulas[activeTab] || formulas.jeevamrut;

  const readyHours = computeFermentationHours(temp);
  const growthData = generateBacterialGrowthCurve(readyHours);

  const fetchLiveTemp = async () => {
    setWeatherStatus('...');
    const lat = farmProfile.lat || 21.15;
    const lon = farmProfile.lon || 79.09;
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
      const json = await res.json();
      if (json?.current_weather?.temperature !== undefined) {
        const tVal = Math.round(json.current_weather.temperature);
        setTemp(tVal);
        setFarmProfile(prev => ({ ...prev, temp: tVal }));
        setWeatherStatus(`Open-Meteo: ${tVal}°C`);
        return;
      }
      setWeatherStatus('Offline');
    } catch {
      setWeatherStatus('Offline');
    }
  };

  const renderIngredientRows = (f) => {
    const skip = new Set(['id', 'name', 'category', 'applicationMethod']);
    return Object.entries(f)
      .filter(([k, v]) => !skip.has(k) && v !== null && v !== undefined)
      .map(([k, v]) => {
        const label = k
          .replace(/Grams$/, ' (g)')
          .replace(/Kg$/, ' (kg)')
          .replace(/Liters$/, ' (L)')
          .replace(/([A-Z])/g, ' $1')
          .replace(/^./, c => c.toUpperCase());
        return { label, qty: v };
      });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      {/* ── Crop Health Image & Camera Scanner ───────────────────────────── */}
      <CropScanner
        lang={lang}
        onScanComplete={onScanComplete}
        onApplyDiagnosis={(detectedCropId, bioId) => {
          const validCrop = CROPS.some(c => c.id === detectedCropId) ? detectedCropId : crop;
          setCrop(validCrop);
          setFarmProfile(prev => ({ ...prev, crop: validCrop }));
          setActiveTab(bioId || 'jeevamrut');
        }}
      />

      {/* ── Top Crop & Land Adjuster ─────────────────────────────────────── */}
      <div className="dark-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-white flex items-center gap-2">
              <FlaskConical size={24} className="text-emerald-400" /> {tr.navFormulator}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-200/75 mt-1">{ui.bioFormSub}</p>
          </div>
          <div className="flex items-center gap-3 bg-[#061811]/85 px-4 py-2.5 rounded-2xl border border-emerald-500/25">
            <span className="text-xs font-bold text-emerald-200">{ui.sec4Title}:</span>
            <input
              type="range" min="0.5" max="50" step="0.5" value={acres}
              onChange={e => {
                const a = Number(e.target.value);
                setAcres(a);
                setFarmProfile(prev => ({ ...prev, landAcres: a }));
              }}
              className="w-32 accent-[#F59E0B] cursor-pointer"
            />
            <span className="text-lg font-black text-amber-400">{acres} {ui.acresUnit}</span>
          </div>
        </div>

        {/* Crop Selector */}
        <div className="flex flex-wrap gap-2">
          {CROPS.map(c => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCrop(c.id);
                setFarmProfile(prev => ({ ...prev, crop: c.id }));
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                crop === c.id
                  ? 'bg-emerald-400 text-[#042F2E] shadow'
                  : 'bg-white/10 text-emerald-100 hover:bg-white/20 border border-emerald-500/20'
              }`}
            >
              <span>{c.emoji}</span> {c.label}
            </button>
          ))}
        </div>

        {/* Pest & Symptom Quick Doctor */}
        <div className="pt-3 border-t border-emerald-500/15 space-y-2">
          <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
            <Stethoscope size={14} /> Pest & Disease Symptom Doctor (Tap what you see in the field):
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {PEST_SYMPTOMS.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveTab(p.id)}
                className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                  activeTab === p.id
                    ? 'border-amber-400 bg-amber-500/15 text-white'
                    : 'border-emerald-500/20 bg-[#061811]/75 text-emerald-100/80 hover:border-emerald-400/45'
                }`}
              >
                <div className="text-lg">{p.icon}</div>
                <p className="text-[11px] font-bold leading-snug mt-0.5">{p.symptom}</p>
                <p className="text-[10px] text-amber-300 font-semibold mt-0.5">→ {p.rx}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main 2-Col Workspace: 6 Formulations + Q10 Clock ─────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT (7 cols): 6 Bio-Input Formulations */}
        <section className="lg:col-span-7 dark-card rounded-3xl p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {formulaList.map((f, idx) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveTab(f.id)}
                className={`p-3 rounded-2xl border text-left cursor-pointer transition-all flex items-center gap-2.5 ${
                  activeTab === f.id
                    ? 'border-amber-400 bg-emerald-500/20 text-white'
                    : 'border-emerald-500/20 bg-[#061811]/75 text-emerald-100/80 hover:border-emerald-400/45'
                }`}
              >
                <BioInputIllustration index={idx} className="w-10 h-10 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{f.name.split(' (')[0]}</p>
                  <p className="text-[10px] text-amber-300 truncate">{f.category}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Selected Formulation Details */}
          <div className="bg-[#061811]/85 border border-emerald-500/25 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-xl font-black text-white">{selected.name}</h3>
                <p className="text-xs text-emerald-300 font-semibold">{selected.category} · {acres} {ui.acresUnit}</p>
              </div>
              <div className="flex items-center gap-2">
                <AudioButton text={`${selected.name}. ${selected.applicationMethod}`} lang={lang} label={ui.listen} />
                <button
                  type="button"
                  onClick={() => onStartBatch(`${selected.name.split(' (')[0]} (${acres} ac)`)}
                  className="bg-amber-500 hover:bg-amber-400 text-[#071A12] text-xs font-black px-3.5 py-2 rounded-full flex items-center gap-1.5 cursor-pointer"
                >
                  <Play size={13} /> {ui.startBatchBtn.replace('🫙 ', '')}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {renderIngredientRows(selected).map(row => (
                <div key={row.label} className="flex items-center justify-between bg-white/5 border border-emerald-500/15 rounded-xl px-3.5 py-2.5">
                  <span className="text-xs text-emerald-100/85">{row.label}</span>
                  <span className="text-sm font-black text-amber-300">{row.qty}</span>
                </div>
              ))}
            </div>

            <div className="bg-emerald-500/10 border border-emerald-400/25 rounded-xl p-3.5">
              <p className="text-xs font-bold text-emerald-300 mb-1 flex items-center gap-1.5">
                <Sprout size={14} /> {ui.howTo}
              </p>
              <p className="text-xs text-emerald-100/90 leading-relaxed">{selected.applicationMethod}</p>
            </div>
          </div>
        </section>

        {/* RIGHT (5 cols): Live Q10 Fermentation Clock */}
        <section className="lg:col-span-5 dark-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-black text-white text-lg flex items-center gap-2">
              <Clock size={20} className="text-amber-400" /> {ui.clockTitle}
            </h3>
            <button
              type="button"
              onClick={fetchLiveTemp}
              className="text-xs font-bold px-3 py-1.5 rounded-xl bg-sky-500/20 text-sky-200 border border-sky-400/35 hover:bg-sky-500/30 flex items-center gap-1.5 cursor-pointer"
            >
              <CloudSun size={14} /> {weatherStatus || 'Live Weather'}
            </button>
          </div>

          <div className="flex items-center gap-4 bg-[#061811]/85 rounded-2xl p-4 border border-emerald-500/20">
            <FermentingPotSvg className="w-20 h-20 shrink-0" />
            <div>
              <p className="text-xs text-emerald-200/75">{ui.readyIn}</p>
              <p className="text-4xl font-black text-amber-400">{readyHours} {ui.hrs}</p>
              <p className="text-xs text-emerald-300/80 mt-0.5">= {Math.floor(readyHours/24)}d {readyHours%24}h · {ui.stirNote}</p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-emerald-200">{ui.tempLabel}</label>
              <span className="text-base font-black text-amber-400">{temp}°C</span>
            </div>
            <input
              type="range" min="10" max="45" step="1" value={temp}
              onChange={e => {
                const v = Number(e.target.value);
                setTemp(v);
                setFarmProfile(prev => ({ ...prev, temp: v }));
              }}
              className="w-full accent-[#F59E0B] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-emerald-300/60 mt-1">
              <span>10°C</span><span>28°C</span><span>45°C</span>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-emerald-200 mb-2">{ui.growthCurveTitle} {temp}°C</p>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={growthData} margin={{ top: 4, right: 8, bottom: 4, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#A7F3D0' }} />
                <YAxis tick={{ fontSize: 10, fill: '#A7F3D0' }} />
                <Tooltip contentStyle={{ background: '#071A12', border: '1px solid #10B981', borderRadius: 12, color: '#fff' }} />
                <ReferenceLine x={readyHours} stroke="#FBBF24" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="microbialCFU" stroke="#34D399" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

      </div>
    </div>
  );
}
