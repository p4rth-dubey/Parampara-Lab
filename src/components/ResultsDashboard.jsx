import React, { useState, useEffect } from 'react';
import {
  Sprout, Leaf, Droplets, Sun, Zap, RefreshCw, Printer,
  ChevronDown, ChevronUp, Award, BookOpen, FlaskConical, Clock, TrendingUp
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';
import AudioButton from './AudioButton';
import { FermentingPotSvg } from './SoilVisuals';
import { SoilTypeIllustration, BioInputIllustration } from './FarmIllustrations';
import { cropRecommendations, fertilityPrescriptions, npkPrescriptions, soilProfiles } from '../data/indiaData';
import { shastraWisdom } from '../data/shastraWisdom';
import { uiTranslations } from '../data/uiTranslations';
import { translations } from '../data/translations';
import { evaluateSoilHealth, generateVoiceSummary } from '../engine/soilLogic';
import { scaleBioFormulations, computeFermentationHours, generateBacterialGrowthCurve } from '../engine/bioMath';

const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

function buildBioDisplayList(raw) {
  const list = [];
  if (!raw) return list;
  const { jeevamrut: j, kunapajala: k, beejamrut: b, neemashtra: n } = raw;
  if (j) list.push({
    name: 'Jeevamrut (जीवामृत)', icon: '🫙',
    purpose: 'Soil Microbial Booster — every 15 days',
    how: j.applicationMethod,
    ingredients: [
      { item: 'Water',       qty: `${j.waterLiters} L` },
      { item: 'Cow Dung',    qty: `${j.cowDungKg} kg` },
      { item: 'Cow Urine',   qty: `${j.cowUrineLiters} L` },
      { item: 'Jaggery',     qty: `${j.jaggeryKg} kg` },
      { item: 'Gram Flour',  qty: `${j.besanKg} kg` },
      { item: 'Virgin Soil', qty: `${j.virginSoilKg} kg` },
      ...(j.sourButtermilkLiters ? [{ item: 'Sour Buttermilk', qty: `${j.sourButtermilkLiters} L` }] : []),
    ],
  });
  if (k) list.push({
    name: 'Kunapajala (कुणपजल)', icon: '💧',
    purpose: 'Liquid Peptide Nutrition — foliar spray',
    how: k.applicationMethod,
    ingredients: [
      { item: 'Water',       qty: `${k.waterLiters} L` },
      { item: 'Pulse Broth', qty: `${k.pulseBrothKg} kg` },
      { item: 'Oil Cake',    qty: `${k.oilCakeKg} kg` },
      { item: 'Cow Urine',   qty: `${k.cowUrineLiters} L` },
      { item: 'Jaggery',     qty: `${k.jaggeryKg} kg` },
    ],
  });
  if (b) list.push({
    name: 'Beejamrut (बीजामृत)', icon: '🌱',
    purpose: `Seed Protection (${b.seedCoverageKg} kg seeds)`,
    how: b.applicationMethod,
    ingredients: [
      { item: 'Water',       qty: `${b.waterLiters} L` },
      { item: 'Cow Dung',    qty: `${b.cowDungKg} kg` },
      { item: 'Cow Urine',   qty: `${b.cowUrineLiters} L` },
      { item: 'Virgin Lime', qty: `${b.virginLimeGrams} g` },
      { item: 'Virgin Soil', qty: `${b.virginSoilGrams} g` },
    ],
  });
  if (n) list.push({
    name: 'Neemashtra (नीमास्त्र)', icon: '🌿',
    purpose: 'Botanical Pest Repellent',
    how: n.applicationMethod,
    ingredients: [
      { item: 'Water',        qty: `${n.waterLiters} L` },
      { item: 'Crushed Neem', qty: `${n.crushedNeemKg} kg` },
      { item: 'Cow Dung',     qty: `${n.cowDungKg} kg` },
      { item: 'Cow Urine',    qty: `${n.cowUrineLiters} L` },
    ],
  });
  return list;
}

function ScoreRing({ score }) {
  const r = 52, c = 2 * Math.PI * r;
  const filled = (score / 100) * c;
  const color = score >= 70 ? '#34D399' : score >= 40 ? '#FBBF24' : '#F87171';
  const label = score >= 70 ? 'Good' : score >= 40 ? 'Fair' : 'Poor';
  return (
    <svg viewBox="0 0 128 128" className="w-28 h-28 shrink-0">
      <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="11" />
      <circle cx="64" cy="64" r={r} fill="none" stroke={color} strokeWidth="11"
        strokeDasharray={`${filled} ${c}`} strokeLinecap="round"
        transform="rotate(-90 64 64)" className="score-ring-circle" />
      <text x="64" y="58" textAnchor="middle" dominantBaseline="middle"
        style={{ fontSize: 24, fontWeight: 900, fill: color }}>{score}</text>
      <text x="64" y="78" textAnchor="middle" dominantBaseline="middle"
        style={{ fontSize: 11, fontWeight: 700, fill: '#A7F3D0' }}>{label}</text>
    </svg>
  );
}

function RemedyCard({ remedy, lang, t }) {
  const [open, setOpen] = useState(true);
  const localizedAudio = `${remedy.name}. ${t.whenApply}: ${remedy.timing}. ${remedy.dosage}`;
  return (
    <div className="bg-[#061811]/85 rounded-2xl border border-emerald-500/25 overflow-hidden">
      <button
        type="button" onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 p-4 text-left cursor-pointer hover:bg-emerald-500/10 transition-colors"
      >
        <span className="text-2xl">{remedy.icon}</span>
        <div className="flex-1">
          <p className="font-bold text-sm text-white leading-tight">{remedy.name}</p>
          <p className="text-xs text-amber-300 font-semibold mt-0.5">📏 {remedy.dosage}</p>
        </div>
        {open ? <ChevronUp size={18} className="text-emerald-300 shrink-0" />
               : <ChevronDown size={18} className="text-emerald-300 shrink-0" />}
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-2.5 border-t border-emerald-500/15 pt-3">
          <p className="text-xs text-emerald-100/85"><strong className="text-emerald-300">{t.whenApply}:</strong> {remedy.timing}</p>
          <p className="text-xs text-emerald-100/80 leading-relaxed"><strong className="text-emerald-300">{t.howTo}:</strong> {remedy.how}</p>
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3">
            <p className="text-xs font-bold text-emerald-300 mb-0.5">{t.whyWorks}</p>
            <p className="text-xs text-emerald-100/85 leading-relaxed">{remedy.why}</p>
          </div>
          <AudioButton text={localizedAudio} lang={lang} label={t.listen} />
        </div>
      )}
    </div>
  );
}

function ShastraCard({ shastra, lang, t }) {
  const [open, setOpen] = useState(false);
  const tr = translations[lang] || translations.en;
  const title = tr[shastra.titleKey] || shastra.author;
  const plainText = tr[shastra.textKey] || shastra.modernBioParallel;
  return (
    <div className="bg-[#061811]/85 rounded-2xl border border-amber-400/25 overflow-hidden">
      <button type="button" onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 p-4 text-left cursor-pointer hover:bg-amber-500/10 transition-colors">
        <BookOpen size={20} className="text-amber-300 shrink-0" />
        <div className="flex-1">
          <p className="font-bold text-sm text-amber-200">{title}</p>
          <p className="text-xs text-emerald-200/70 italic mt-0.5 line-clamp-1">{shastra.sanskritQuote}</p>
        </div>
        {open ? <ChevronUp size={16} className="text-amber-300 shrink-0" />
               : <ChevronDown size={16} className="text-amber-300 shrink-0" />}
      </button>
      {open && (
        <div className="px-4 pb-4 border-t border-amber-400/15 pt-3 space-y-2.5">
          <p className="text-xs font-mono text-amber-200 italic leading-relaxed">"{shastra.sanskritQuote}"</p>
          <p className="text-xs text-emerald-100/90 leading-relaxed">{plainText}</p>
          <AudioButton text={`${title}. ${plainText}`} lang={lang} label={t.listen} />
        </div>
      )}
    </div>
  );
}

export default function ResultsDashboard({ farmData, soilData, onRestart, lang }) {
  const t          = uiTranslations[lang] || uiTranslations.en;
  const soilObj    = soilProfiles[farmData.soilType] || soilProfiles['alluvial_loam'];
  const crops      = cropRecommendations[farmData.soilType] || cropRecommendations['alluvial_loam'];
  const phCategory = soilData.ph < 6.5 ? 'acidic' : soilData.ph > 7.5 ? 'alkaline' : 'neutral';

  const [viewFilter, setViewFilter] = useState('all'); // 'all' | 'crops' | 'bio' | 'wisdom'

  const remedies = [...(fertilityPrescriptions[phCategory] || [])];
  if (soilData.organicMatter === 'low') {
    fertilityPrescriptions.low_organic.forEach(r => { if (!remedies.find(x => x.id === r.id)) remedies.push(r); });
  }
  if (soilData.ph > 8.5) {
    fertilityPrescriptions.high_alkaline_saline.forEach(r => { if (!remedies.find(x => x.id === r.id)) remedies.push(r); });
  }

  const diyValues = {
    texture: soilObj.texture,
    ph: phCategory,
    soilColor: soilData.soilColor,
    earthworms: soilData.earthworms === 'none' ? 'zero' : soilData.earthworms,
  };
  const health = evaluateSoilHealth(diyValues);

  const soilProfileForBio = {
    needsExtraJaggery:    soilData.organicMatter === 'low',
    needsExtraButtermilk: soilData.ph > 7.5,
  };
  const bioRaw      = scaleBioFormulations('wheat', farmData.landAcres || 1, soilProfileForBio);
  const bioFormulas = buildBioDisplayList(bioRaw);

  const [temp, setTemp] = useState(() => lsGet('parampara_temp', 28));
  const readyHours = computeFermentationHours(temp);
  const growthData = generateBacterialGrowthCurve(readyHours).map(p => ({ ...p, cfu: p.microbialCFU }));

  const [batchStart, setBatchStart] = useState(() => lsGet('parampara_batch_start', null));
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(id); }, []);
  const startBatch = () => { const ts = Date.now(); setBatchStart(ts); lsSet('parampara_batch_start', ts); };
  const clearBatch = () => { setBatchStart(null); lsSet('parampara_batch_start', null); };
  const elapsedHours = batchStart ? ((now - batchStart) / 3600000) : 0;
  const pct = Math.min(100, Math.round((elapsedHours / readyHours) * 100));

  const activeNpk = Object.entries(soilData.npkStatus || {})
    .filter(([, v]) => v)
    .map(([k]) => ({ key: k, data: npkPrescriptions[k] }))
    .filter(x => x.data);

  const econData = [
    { cycle: 'Cycle 1', chemical: 32000, indigenous: 28000 },
    { cycle: 'Cycle 2', chemical: 29000, indigenous: 34000 },
    { cycle: 'Cycle 3', chemical: 25000, indigenous: 42000 },
  ];

  // Native-language TTS summary!
  const voiceSummary = generateVoiceSummary(health, lang);
  const cropVoiceText = `${t.cropRecTitle}: ${crops.primary.join(', ')}. ${t.avoidCrops}: ${crops.avoid.join(', ')}`;

  const showCrops  = viewFilter === 'all' || viewFilter === 'crops';
  const showBio    = viewFilter === 'all' || viewFilter === 'bio';
  const showWisdom = viewFilter === 'all' || viewFilter === 'wisdom';

  return (
    <div className="w-full pb-12">
      {/* ── Full-width Hero Summary Bar ──────────────────────────────────── */}
      <div className="border-b border-emerald-500/20 bg-gradient-to-r from-[#062217]/95 via-[#0B3323]/90 to-[#062217]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-4">
              <SoilTypeIllustration type={farmData.soilType} className="w-28 h-20 rounded-2xl shrink-0 hidden sm:block" />
              <div>
                <div className="inline-block bg-emerald-500/20 border border-emerald-400/30 rounded-full px-3 py-1 text-xs font-bold text-emerald-300 mb-2">
                  {t.resBadge}
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                  {farmData.farmerName ? `${farmData.farmerName}${t.resTitleSuffix}` : t.resDefaultTitle}
                </h2>
                <p className="text-emerald-200/80 text-sm mt-1">
                  {soilObj.name} · {farmData.stateObj?.name} · {farmData.landAcres} {t.acresUnit}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <AudioButton text={voiceSummary} lang={lang} label={t.listen} />
              <button
                onClick={() => window.print()}
                className="border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/15 font-bold text-xs px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer"
              >
                <Printer size={14} /> {t.printBtn}
              </button>
              <button
                onClick={onRestart}
                className="bg-amber-500 hover:bg-amber-400 text-[#071A12] font-bold text-xs px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw size={14} /> {t.restartBtn}
              </button>
            </div>
          </div>

          {/* Filter Tabs for easy navigation */}
          <div className="flex flex-wrap gap-2 mt-6">
            {[
              { id: 'all',    label: '✨ All Sections' },
              { id: 'crops',  label: `🌾 ${t.cropRecTitle}` },
              { id: 'bio',    label: `🧪 ${t.bioFormTitle}` },
              { id: 'wisdom', label: `📖 ${t.wisdomTitle}` },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewFilter(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                  viewFilter === tab.id
                    ? 'bg-emerald-400 text-[#042F2E] shadow'
                    : 'bg-white/10 text-emerald-100 hover:bg-white/20 border border-emerald-500/20'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Full-width Bento Dashboard ───────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">

        {/* A. Top Soil Health Card (Full-width 2-col split) */}
        <section className="dark-card rounded-3xl p-6">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
            <h3 className="font-black text-white text-lg flex items-center gap-2">
              <Award size={20} className="text-amber-400" /> {t.healthCardTitle}
            </h3>
            <AudioButton text={voiceSummary} lang={lang} label={t.listen} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 flex items-center gap-5">
              <ScoreRing score={health.score} />
              <div className="flex-1 space-y-2">
                {[
                  { label: t.phTitle,    val: `${soilData.ph} (${phCategory})`, ok: phCategory === 'neutral' },
                  { label: t.omTitle,    val: soilData.organicMatter,           ok: soilData.organicMatter === 'high' },
                  { label: t.moistTitle, val: soilData.moisture,                ok: soilData.moisture === 'normal' },
                  { label: t.wormTitle,  val: soilData.earthworms,              ok: soilData.earthworms === 'many' },
                ].map(({ label, val, ok }) => (
                  <div key={label} className="flex items-center justify-between gap-2">
                    <span className="text-xs text-emerald-200/75 truncate">{label}</span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      ok ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                    }`}>
                      {ok ? '✅' : '⚠️'} {val}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {remedies.length > 0 && (
              <div className="md:col-span-7 bg-emerald-500/10 border border-emerald-400/25 rounded-2xl p-4">
                <p className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-1">{t.topPriority}</p>
                <p className="text-base font-bold text-white">{remedies[0].name}</p>
                <p className="text-xs text-emerald-200 mt-1">{remedies[0].dosage} · {remedies[0].timing}</p>
              </div>
            )}
          </div>
        </section>

        {/* B + C: Crops & Indigenous Remedies (2-col on desktop) */}
        {showCrops && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Crop Recommendations */}
            <section className="dark-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-black text-white text-lg flex items-center gap-2">
                  <Leaf size={20} className="text-emerald-400" /> {t.cropRecTitle}
                </h3>
                <AudioButton text={cropVoiceText} lang={lang} label={t.listen} />
              </div>

              <div>
                <p className="text-xs font-bold text-emerald-300 mb-2">{t.primaryCrops}</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {crops.primary.map(c => (
                    <div key={c} className="bg-emerald-500/15 border border-emerald-400/30 rounded-xl p-3 flex items-center gap-2">
                      <Sprout size={16} className="text-emerald-300 shrink-0" />
                      <span className="text-sm font-bold text-white">{c}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-amber-300 mb-2">{t.secondaryCrops}</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {crops.secondary.map(c => (
                    <div key={c} className="bg-amber-500/10 border border-amber-400/25 rounded-xl p-3 flex items-center gap-2">
                      <Sun size={16} className="text-amber-300 shrink-0" />
                      <span className="text-sm font-semibold text-amber-100">{c}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-rose-300 mb-2">{t.avoidCrops}</p>
                <div className="space-y-1.5">
                  {crops.avoid.map(c => (
                    <div key={c} className="bg-rose-500/10 border border-rose-400/20 rounded-xl px-3 py-2 text-xs text-rose-200 line-through">
                      {c}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-amber-500/10 border border-amber-400/30 rounded-2xl p-4">
                <p className="text-xs font-bold text-amber-300 mb-1">{t.seasonTip}</p>
                <p className="text-sm text-amber-100 leading-relaxed">{crops.seasonTip}</p>
              </div>
            </section>

            {/* Indigenous Soil Improvement & NPK */}
            <section className="dark-card rounded-3xl p-6 space-y-4">
              <div>
                <h3 className="font-black text-white text-lg flex items-center gap-2">
                  <Droplets size={20} className="text-sky-400" /> {t.soilImpTitle}
                </h3>
                <p className="text-xs text-emerald-200/70 mt-0.5">{t.soilImpSub}</p>
              </div>

              <div className="space-y-3">
                {remedies.map(r => <RemedyCard key={r.id} remedy={r} lang={lang} t={t} />)}
              </div>

              {activeNpk.length > 0 && (
                <div className="pt-3 border-t border-emerald-500/20 space-y-3">
                  <h4 className="font-bold text-base text-amber-300 flex items-center gap-2">
                    <Zap size={18} /> {t.npkFixTitle}
                  </h4>
                  {activeNpk.map(({ key, data }) => (
                    <div key={key} className="bg-[#061811]/85 rounded-2xl border border-amber-400/25 p-4 space-y-2">
                      <p className="font-bold text-sm text-white">🌿 {data.remedy}</p>
                      <p className="text-xs text-emerald-100/80 leading-relaxed">{data.indigenous}</p>
                      <p className="text-xs text-rose-300 font-semibold">{t.avoidLabel} {data.avoid}</p>
                      <AudioButton text={`${data.remedy}. ${data.indigenous}`} lang={lang} label={t.listen} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* E + F: Bio-Input Formulator + Q10 Clock (2-col on desktop) */}
        {showBio && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Bio-Inputs (7 cols) */}
            <section className="lg:col-span-7 dark-card rounded-3xl p-6 space-y-4">
              <div>
                <h3 className="font-black text-white text-lg flex items-center gap-2">
                  <FlaskConical size={20} className="text-emerald-400" /> {t.bioFormTitle}
                </h3>
                <p className="text-xs text-emerald-200/70">{t.bioFormSub} ({farmData.landAcres} {t.acresUnit})</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {bioFormulas.map((f, idx) => (
                  <div key={f.name} className="bg-[#061811]/85 rounded-2xl border border-emerald-500/20 p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <BioInputIllustration index={idx} className="w-12 h-12 shrink-0" />
                      <div>
                        <p className="font-bold text-sm text-white leading-tight">{f.name}</p>
                        <p className="text-[11px] text-emerald-300/75">{f.purpose}</p>
                      </div>
                    </div>
                    <div className="space-y-1.5 border-t border-emerald-500/15 pt-2.5">
                      {f.ingredients.map(ing => (
                        <div key={ing.item} className="flex items-center justify-between text-xs">
                          <span className="text-emerald-100/80">{ing.item}</span>
                          <span className="font-bold text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-full">
                            {ing.qty}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] text-emerald-200/60 italic">{f.how}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Q10 Fermentation Clock + Pot Picture (5 cols) */}
            <section className="lg:col-span-5 dark-card rounded-3xl p-6 space-y-4">
              <h3 className="font-black text-white text-lg flex items-center gap-2">
                <Clock size={20} className="text-amber-400" /> {t.clockTitle}
              </h3>

              <div className="flex items-center gap-4 bg-[#061811]/85 rounded-2xl p-3 border border-emerald-500/20">
                <FermentingPotSvg className="w-20 h-20 shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-emerald-200/75">{t.readyIn}</p>
                  <p className="text-3xl font-black text-amber-400">{readyHours} {t.hrs}</p>
                  <p className="text-[11px] text-emerald-300/70">= {Math.floor(readyHours/24)}d {readyHours%24}h · {t.stirNote}</p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-emerald-200">{t.tempLabel}</label>
                  <span className="text-base font-black text-amber-400">{temp}°C</span>
                </div>
                <input type="range" min="10" max="45" step="1" value={temp}
                  onChange={e => { const v = parseInt(e.target.value); setTemp(v); lsSet('parampara_temp', v); }}
                  className="w-full accent-[#F59E0B] cursor-pointer" />
              </div>

              <div>
                {batchStart ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-emerald-200">
                      <span>{elapsedHours.toFixed(1)}h / {readyHours}h</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-xs font-bold text-emerald-300 text-center">
                      {pct >= 100 ? t.batchReadyMsg : t.batchWaitMsg}
                    </p>
                    <button onClick={clearBatch}
                      className="w-full text-xs text-rose-300 border border-rose-400/30 rounded-xl py-2 hover:bg-rose-500/10 cursor-pointer">
                      {t.clearTimerBtn}
                    </button>
                  </div>
                ) : (
                  <button onClick={startBatch}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-[#042F2E] text-sm font-black py-3 rounded-xl cursor-pointer transition-colors">
                    {t.startBatchBtn}
                  </button>
                )}
              </div>

              <div>
                <p className="text-xs font-bold text-emerald-200 mb-2">{t.growthCurveTitle} {temp}°C</p>
                <ResponsiveContainer width="100%" height={150}>
                  <LineChart data={growthData} margin={{ top: 4, right: 8, bottom: 4, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#A7F3D0' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#A7F3D0' }} />
                    <Tooltip contentStyle={{ background: '#071A12', border: '1px solid #10B981', borderRadius: 12, color: '#fff' }} />
                    <ReferenceLine x={readyHours} stroke="#FBBF24" strokeDasharray="4 4" />
                    <Line type="monotone" dataKey="cfu" stroke="#34D399" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        )}

        {/* G + H: Economic Comparison + Roots of Wisdom (2-col on desktop) */}
        {showWisdom && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="dark-card rounded-3xl p-6 space-y-4">
              <h3 className="font-black text-white text-lg flex items-center gap-2">
                <TrendingUp size={20} className="text-emerald-400" /> {t.econTitle}
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={econData} margin={{ top: 4, right: 8, bottom: 4, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="cycle" tick={{ fontSize: 11, fill: '#A7F3D0' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#A7F3D0' }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: '#071A12', border: '1px solid #10B981', borderRadius: 12, color: '#fff' }}
                    formatter={v => `₹${v.toLocaleString('en-IN')}`} />
                  <Legend iconType="circle" />
                  <Bar dataKey="chemical"   name="Chemical"   fill="#F87171" radius={[6,6,0,0]} />
                  <Bar dataKey="indigenous" name="Indigenous" fill="#34D399" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
              <p className="text-xs text-center text-emerald-200/80">{t.econNote}</p>
            </section>

            <section className="dark-card rounded-3xl p-6 space-y-4">
              <h3 className="font-black text-white text-lg flex items-center gap-2">
                <BookOpen size={20} className="text-amber-300" /> {t.wisdomTitle}
              </h3>
              <div className="space-y-3">
                {shastraWisdom.map(s => <ShastraCard key={s.id} shastra={s} lang={lang} t={t} />)}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
