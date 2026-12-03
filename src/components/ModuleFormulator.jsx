import React, { useState, useEffect, useRef } from 'react';
import {
  Thermometer, Clock, RotateCw, Plus, Minus, Sparkles, Play,
  RotateCcw, CheckCircle2, TrendingUp, FlaskConical
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip,
  CartesianGrid, ReferenceLine, BarChart, Bar, Legend
} from 'recharts';
import AudioButton from './AudioButton';
import { FermentingPotSvg } from './SoilVisuals';
import {
  computeFermentationHours,
  generateBacterialGrowthCurve,
  scaleBioFormulations,
  economicCycleComparison
} from '../engine/bioMath';
import { whyThisWorksBadges } from '../data/shastraWisdom';

const LS_BATCH = 'parampara_active_batch';
const lsGet = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
const lsSet = (k, v)  => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const lsDel = (k)     => { try { localStorage.removeItem(k); } catch {} };

/* ─── Ingredient Row ─────────────────────────────────────────── */
function IngRow({ label, value, unit = '', highlight = false }) {
  return (
    <div className={`bg-white p-3 rounded-xl border ${highlight ? 'border-amber-300 bg-amber-50' : 'border-gray-100'}`}>
      <span className={`text-[11px] font-bold block mb-0.5 ${highlight ? 'text-amber-800' : 'text-gray-500'}`}>
        {label}
      </span>
      <span className={`text-base font-extrabold ${highlight ? 'text-amber-900' : 'text-[#2D6A4F]'}`}>
        {value} <span className="text-sm font-semibold">{unit}</span>
      </span>
    </div>
  );
}

export default function ModuleFormulator({ lang, t, soilDiagnosis, currentSoil }) {
  const [crop,            setCrop]            = useState('wheat');
  const [acres,           setAcres]           = useState(1.0);
  const [tempC,           setTempC]           = useState(28);
  const [useLive,         setUseLive]         = useState(false);
  const [loadingWeather,  setLoadingWeather]  = useState(false);
  const [activeRecipe,    setActiveRecipe]    = useState('jeevamrut');
  const [batchTimer,      setBatchTimer]      = useState(() => lsGet(LS_BATCH, null));
  const [now,             setNow]             = useState(Date.now());
  const tickRef = useRef(null);

  /* ── Tick the clock every second ─────────────────────────── */
  useEffect(() => {
    tickRef.current = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tickRef.current);
  }, []);

  /* ── Fetch Open-Meteo live temperature ───────────────────── */
  useEffect(() => {
    if (!useLive) return;
    setLoadingWeather(true);
    const lat = currentSoil?.latRange
      ? (currentSoil.latRange[0] + currentSoil.latRange[1]) / 2
      : 20.5937;
    const lon = currentSoil?.lonRange
      ? (currentSoil.lonRange[0] + currentSoil.lonRange[1]) / 2
      : 78.9629;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=temperature_2m`)
      .then(r => r.json())
      .then(d => {
        if (d?.current?.temperature_2m != null) {
          setTempC(Math.round(d.current.temperature_2m));
        }
      })
      .catch(() => {})
      .finally(() => setLoadingWeather(false));
  }, [useLive, currentSoil]);

  /* ── Computed values ─────────────────────────────────────── */
  const readyHours   = computeFermentationHours(tempC);
  const growthCurve  = generateBacterialGrowthCurve(readyHours);
  const formulations = scaleBioFormulations(crop, acres, soilDiagnosis);
  const recipe       = formulations[activeRecipe];
  const badge        = whyThisWorksBadges[activeRecipe];

  /* ── Batch timer math ────────────────────────────────────── */
  let elapsed = 0, pct = 0, finished = false;
  if (batchTimer) {
    elapsed  = Math.max(0, (now - batchTimer.startTime) / 3600000);
    pct      = Math.min(100, Math.round((elapsed / batchTimer.targetHours) * 100));
    finished = elapsed >= batchTimer.targetHours;
  }

  const startBatch = () => {
    const b = { startTime: Date.now(), targetHours: readyHours, temp: tempC, crop, acres };
    setBatchTimer(b);
    lsSet(LS_BATCH, b);
  };
  const resetBatch = () => { setBatchTimer(null); lsDel(LS_BATCH); };

  const handleAcres = (d) =>
    setAcres(a => Math.min(10, Math.max(0.5, Math.round((a + d) * 10) / 10)));

  const crops = [
    { id: 'wheat',   label: t.cropWheat   },
    { id: 'soybean', label: t.cropSoybean },
    { id: 'cotton',  label: t.cropCotton  },
    { id: 'tomato',  label: t.cropTomato  },
    { id: 'rice',    label: t.cropRice    },
  ];

  const recipeTabs = [
    { id: 'jeevamrut',  label: 'Jeevamrut'  },
    { id: 'kunapajala', label: 'Kunapajala' },
    { id: 'beejamrut',  label: 'Beejamrut'  },
    { id: 'neemashtra', label: 'Neemashtra' },
  ];

  /* ─── Custom Tooltip for growth curve ─── */
  const GrowthTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-lg text-xs">
        <p className="font-bold text-[#1F2937]">Hour {d.hour}</p>
        <p className="text-[#2D6A4F] font-extrabold">{d.microbialCFU}B CFU/mL</p>
        {d.isPeak && <span className="mt-1 inline-block bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded text-[10px]">★ PEAK</span>}
      </div>
    );
  };

  return (
    <div className="space-y-8">

      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E0D8] shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#2D6A4F] bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Module 4 · Precision Vedic Agronomy
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#1F2937]">
              {t.formulatorHeader}
            </h2>
            <p className="text-xs text-gray-500 leading-relaxed">{t.formulatorSubhead}</p>
          </div>
          <AudioButton text={`${t.formulatorHeader}. ${t.formulatorSubhead}`} lang={lang} label={t.listenAudio} />
        </div>

        {/* Auto-calibration alerts */}
        {(soilDiagnosis?.needsExtraJaggery || soilDiagnosis?.needsExtraButtermilk) && (
          <div className="bg-amber-50 border border-amber-300 p-4 rounded-2xl space-y-1.5">
            <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs uppercase tracking-wide">
              <Sparkles className="w-4 h-4 text-amber-600" />
              {t.autoAdjustBadge}
            </div>
            <ul className="text-xs text-amber-800 space-y-0.5 pl-5 list-disc">
              {soilDiagnosis.needsExtraJaggery   && <li>{t.jaggeryBoostNote}</li>}
              {soilDiagnosis.needsExtraButtermilk && <li>{t.buttermilkBoostNote}</li>}
            </ul>
          </div>
        )}
      </div>

      {/* ── Crop + Land Size ───────────────────────────────────── */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E0D8] shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Crop */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500">{t.cropLabel}</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {crops.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => setCrop(id)}
                  className={`p-2.5 rounded-xl text-xs font-bold cursor-pointer select-none transition-all text-center leading-tight ${
                    crop === id
                      ? 'bg-[#2D6A4F] text-white shadow-sm'
                      : 'bg-[#FAF8F5] text-gray-600 border border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Land size */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500">{t.landSizeLabel}</label>
            <div className="flex items-center gap-4 bg-[#FAF8F5] p-3 rounded-2xl border border-gray-200">
              <button onClick={() => handleAcres(-0.5)} disabled={acres <= 0.5}
                className="w-11 h-11 rounded-xl bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40 cursor-pointer transition-colors">
                <Minus className="w-5 h-5 text-gray-700" />
              </button>
              <div className="flex-1 text-center">
                <span className="text-3xl font-black text-[#1F2937]">{acres}</span>
                <span className="text-xs font-bold text-gray-400 ml-2 uppercase">{t.acresUnit}</span>
              </div>
              <button onClick={() => handleAcres(0.5)} disabled={acres >= 10}
                className="w-11 h-11 rounded-xl bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40 cursor-pointer transition-colors">
                <Plus className="w-5 h-5 text-gray-700" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Q10 Fermentation Clock ─────────────────────────────── */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E0D8] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#D97706] text-white flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1F2937]">Live Q10 Fermentation Clock</h3>
              <p className="text-xs text-gray-400 font-mono">readyHours = 96 × 2^((28 − T) / 10)</p>
            </div>
          </div>
          {/* Temp source toggle */}
          <div className="flex gap-1.5 self-start sm:self-auto">
            <button onClick={() => setUseLive(false)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${!useLive ? 'bg-[#2D6A4F] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {t.tempSourceManual}
            </button>
            <button onClick={() => setUseLive(true)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${useLive ? 'bg-[#2D6A4F] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {loadingWeather ? '…Fetching' : t.tempSourceLive}
            </button>
          </div>
        </div>

        {/* Temperature Slider */}
        <div className="bg-[#FAF8F5] p-5 rounded-2xl border border-gray-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
              <Thermometer className="w-4 h-4 text-[#D97706]" />
              {t.overrideSlider}
            </span>
            <span className="text-2xl font-black text-[#D97706]">{tempC}°C</span>
          </div>
          <input
            type="range" min="10" max="45" step="1"
            value={tempC}
            onChange={e => { setTempC(Number(e.target.value)); setUseLive(false); }}
            className="w-full h-2 bg-gradient-to-r from-blue-300 via-amber-300 to-red-400 rounded-full appearance-none cursor-pointer accent-[#D97706]"
          />
          <div className="flex justify-between text-[10px] text-gray-400 font-bold">
            <span>10°C (Cold · ~10 days)</span>
            <span>28°C (Ideal · 4 days)</span>
            <span>45°C (Hot · ~1.5 days)</span>
          </div>
        </div>

        {/* Q10 Insight */}
        <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-xl text-xs text-blue-900 leading-relaxed">
          <span className="font-bold">Q10 Biochemical Law: </span>
          {t.q10Insight}
        </div>

        {/* Readiness + Stirring */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* Readiness badge */}
          <div className="md:col-span-2 bg-gradient-to-br from-[#2D6A4F] to-[#1B4332] text-white p-5 rounded-2xl text-center space-y-1 shadow-md">
            <span className="text-xs uppercase tracking-wider text-emerald-200 font-bold">{t.fermentReadyHours}</span>
            <div className="text-5xl font-black text-amber-300">
              {readyHours}
            </div>
            <span className="text-sm font-bold text-white">{t.hoursLabel}</span>
            <span className="text-xs text-emerald-100 block">≈ {(readyHours/24).toFixed(1)} {t.daysApprox}</span>
          </div>
          {/* Stirring alert */}
          <div className="md:col-span-3 bg-amber-50 border border-amber-300 p-4 rounded-2xl flex items-start gap-3">
            <RotateCw className="w-6 h-6 text-[#D97706] shrink-0 mt-0.5 animate-spin-slow" />
            <div className="space-y-1 text-xs text-amber-900">
              <span className="font-black uppercase tracking-wide text-[#B45309] block">
                Clockwise Stirring Rule
              </span>
              <p className="leading-relaxed">{t.stirringAlert}</p>
            </div>
          </div>
        </div>

        {/* Bacterial Growth Curve */}
        <div className="space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
              Microbial Population Kinetics (Billion CFU/mL)
            </span>
            <span className="text-xs font-bold text-[#2D6A4F] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Peak at {readyHours}h
            </span>
          </div>
          <div className="h-56 bg-[#FAF8F5] p-2 rounded-2xl border border-gray-200">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthCurve} margin={{ top: 10, right: 20, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" />
                <XAxis dataKey="hourLabel" stroke="#9CA3AF" fontSize={10} />
                <YAxis stroke="#9CA3AF" fontSize={10} domain={[0, 60]} />
                <Tooltip content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="bg-white p-2 rounded-xl border border-gray-200 shadow-lg text-xs">
                      <p className="font-bold">Hour {d.hour}</p>
                      <p className="text-[#2D6A4F] font-extrabold">{d.microbialCFU}B CFU/mL</p>
                      {d.isPeak && <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded">★ PEAK</span>}
                    </div>
                  );
                }} />
                <ReferenceLine x={`${readyHours}h`} stroke="#D97706" strokeDasharray="4 2" label={{ value: 'Harvest', position: 'top', fontSize: 10, fill: '#D97706' }} />
                <Line type="monotone" dataKey="microbialCFU" stroke="#2D6A4F" strokeWidth={3}
                  dot={{ r: 3, fill: '#D97706' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Active Batch Timer */}
        <div className="bg-[#FAF8F5] border-2 border-emerald-700/15 p-5 rounded-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <FermentingPotSvg className="w-16 h-16 shrink-0" />
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                  {batchTimer ? t.activeBatchRunning : 'Fermentation Batch Manager'}
                </span>
                <h4 className="text-base font-bold text-[#1F2937]">
                  {batchTimer
                    ? `${batchTimer.crop.toUpperCase()} · ${batchTimer.acres} Acres`
                    : 'No Active Batch'}
                </h4>
                {batchTimer && (
                  <p className="text-xs text-gray-500">
                    {elapsed.toFixed(1)}h elapsed of {batchTimer.targetHours}h
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-2 self-start sm:self-auto">
              {!batchTimer ? (
                <button onClick={startBatch}
                  className="flex items-center gap-2 bg-[#2D6A4F] hover:bg-[#1B4332] text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer select-none transition-all active:scale-95">
                  <Play className="w-4 h-4 fill-white" />
                  {t.startBatchBtn}
                </button>
              ) : (
                <button onClick={resetBatch}
                  className="flex items-center gap-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-xs px-3 py-2 rounded-xl cursor-pointer select-none transition-all">
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t.resetBatchBtn}
                </button>
              )}
            </div>
          </div>

          {batchTimer && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>{t.batchProgress}</span>
                <span>{pct}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full rounded-full progress-fill ${finished ? 'bg-emerald-500' : 'bg-[#D97706]'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {finished && (
                <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5 pt-1">
                  <CheckCircle2 className="w-4 h-4" />
                  {t.batchCompleted}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Bio-Input Recipe Tabs ──────────────────────────────── */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E0D8] shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold text-[#1F2937]">Calibrated ₹0 Bio-Input Formulations</h3>
            <p className="text-xs text-gray-400">Scaled for {acres} Acres · {crop.toUpperCase()}</p>
          </div>
          <AudioButton
            text={`${t[recipe.titleKey]}. ${t[recipe.descKey]}. Application: ${recipe.applicationMethod}`}
            lang={lang}
            label={t.listenAudio}
          />
        </div>

        {/* Recipe Tabs */}
        <div className="flex flex-wrap gap-2 pb-2 border-b border-gray-100">
          {recipeTabs.map(({ id, label }) => (
            <button key={id} onClick={() => setActiveRecipe(id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer select-none transition-all ${
                activeRecipe === id
                  ? 'bg-[#2D6A4F] text-white shadow-sm'
                  : 'bg-[#FAF8F5] text-gray-600 border border-gray-200 hover:border-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Recipe card */}
        <div className="bg-[#FAF8F5] rounded-2xl border-2 border-[#2D6A4F]/15 p-5 space-y-5">
          {/* Title + badge */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <h4 className="text-lg font-bold text-[#1F2937]">{t[recipe.titleKey]}</h4>
              <p className="text-xs text-gray-500 mt-0.5">{t[recipe.descKey]}</p>
            </div>
            {badge && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#D97706]/12 text-[#B45309] border border-[#D97706]/25 self-start shrink-0">
                <Sparkles className="w-3 h-3" />
                {badge.badge}
              </span>
            )}
          </div>

          {/* Shastra badge */}
          {badge && (
            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-900">
              <span className="font-bold">Ancient Source: </span>{badge.shastra}<br />
              <span className="text-emerald-700 mt-0.5 block">{badge.explanation}</span>
            </div>
          )}

          {/* Ingredients grid */}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-3">
              Ingredients for {acres} Acre(s)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">

              {/* JEEVAMRUT */}
              {activeRecipe === 'jeevamrut' && <>
                <IngRow label="Water (पानी)"           value={recipe.waterLiters}  unit="L" />
                <IngRow label="Desi Cow Dung (गोबर)"   value={recipe.cowDungKg}    unit="kg" />
                <IngRow label="Cow Urine (गोमूत्र)"    value={recipe.cowUrineLiters} unit="L" />
                <IngRow label="Jaggery (गुड़)"          value={recipe.jaggeryKg}    unit="kg" highlight={soilDiagnosis?.needsExtraJaggery} />
                <IngRow label="Gram Flour (बेसन)"       value={recipe.besanKg}       unit="kg" />
                <IngRow label="Virgin Soil (मेड़ मिट्टी)" value={recipe.virginSoilKg} unit="kg" />
                {recipe.sourButtermilkLiters && (
                  <div className="col-span-2 sm:col-span-3">
                    <IngRow label="+ Sour Buttermilk (खट्टी छाछ — pH Buffer)" value={recipe.sourButtermilkLiters} unit="L" highlight />
                  </div>
                )}
              </>}

              {/* KUNAPAJALA */}
              {activeRecipe === 'kunapajala' && <>
                <IngRow label="Water (पानी)"             value={recipe.waterLiters}    unit="L" />
                <IngRow label="Pulse Broth (दाल काढ़ा)"  value={recipe.pulseBrothKg}   unit="kg" />
                <IngRow label="Oil Cake/Khali (खली)"     value={recipe.oilCakeKg}       unit="kg" />
                <IngRow label="Cow Urine (गोमूत्र)"      value={recipe.cowUrineLiters}  unit="L" />
                <IngRow label="Jaggery (गुड़)"            value={recipe.jaggeryKg}       unit="kg" />
              </>}

              {/* BEEJAMRUT */}
              {activeRecipe === 'beejamrut' && <>
                <IngRow label="Seed Coverage (बीज)" value={recipe.seedCoverageKg} unit="kg seed" />
                <IngRow label="Water (पानी)"         value={recipe.waterLiters}   unit="L" />
                <IngRow label="Cow Dung (ताजा गोबर)" value={recipe.cowDungKg}    unit="kg" />
                <IngRow label="Cow Urine (गोमूत्र)"  value={recipe.cowUrineLiters} unit="L" />
                <IngRow label="Virgin Lime (चूना)"   value={recipe.virginLimeGrams} unit="g" />
              </>}

              {/* NEEMASHTRA */}
              {activeRecipe === 'neemashtra' && <>
                <IngRow label="Neem Leaves (नीम पत्ते)" value={recipe.crushedNeemKg}  unit="kg" />
                <IngRow label="Cow Dung (गोबर)"         value={recipe.cowDungKg}       unit="kg" />
                <IngRow label="Cow Urine (गोमूत्र)"     value={recipe.cowUrineLiters}  unit="L" />
                <IngRow label="Water (पानी)"             value={recipe.waterLiters}     unit="L" />
              </>}
            </div>
          </div>

          {/* Application method */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 text-xs text-gray-700 space-y-1">
            <span className="font-bold text-[#1F2937] block">Field Application Method:</span>
            <p className="leading-relaxed">{recipe.applicationMethod}</p>
          </div>
        </div>
      </div>

      {/* ── 3-Cycle Economic Comparison Chart ─────────────────── */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E0D8] shadow-sm space-y-5">
        <div className="flex items-start gap-3">
          <TrendingUp className="w-5 h-5 text-[#2D6A4F] mt-0.5 shrink-0" />
          <div>
            <h3 className="text-xl font-extrabold text-[#1F2937]">{t.econHeader}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{t.econSubhead}</p>
          </div>
        </div>

        <div className="h-64 bg-[#FAF8F5] p-3 rounded-2xl border border-gray-200">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={economicCycleComparison} margin={{ top: 10, right: 20, left: -5, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" />
              <XAxis dataKey="cycleLabel" stroke="#9CA3AF" fontSize={10} />
              <YAxis stroke="#9CA3AF" fontSize={10} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v, n) => [`₹${v.toLocaleString()}`, n]} />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
              <Bar dataKey="chemicalCost"       name="Chemical Cost"       fill="#EF4444" radius={[5,5,0,0]} />
              <Bar dataKey="indigenousCost"     name="Indigenous Cost"     fill="#2D6A4F" radius={[5,5,0,0]} />
              <Bar dataKey="netProfitIndigenous" name="Farmer Profit (₹)"  fill="#D97706" radius={[5,5,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-gray-200">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="p-3 font-bold text-gray-500 uppercase tracking-wider">{t.colCycle}</th>
                <th className="p-3 font-bold text-rose-600 uppercase tracking-wider">{t.colChemicalCost}</th>
                <th className="p-3 font-bold text-emerald-700 uppercase tracking-wider">{t.colIndigenousCost}</th>
                <th className="p-3 font-bold text-[#D97706] uppercase tracking-wider">{t.colNetSavings}</th>
                <th className="p-3 font-bold text-gray-500 uppercase tracking-wider">{t.colSoilCarbon}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {economicCycleComparison.map(row => (
                <tr key={row.cycleKey} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-3 font-bold text-[#1F2937]">{t[row.cycleKey]}</td>
                  <td className="p-3 text-rose-600 font-bold">₹{row.chemicalCost.toLocaleString()}</td>
                  <td className="p-3 text-emerald-700 font-bold">₹{row.indigenousCost.toLocaleString()}</td>
                  <td className="p-3 text-[#D97706] font-extrabold">+₹{(row.netProfitIndigenous - row.netProfitChemical).toLocaleString()}</td>
                  <td className="p-3 text-gray-700 font-semibold">{row.soilCarbon}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
