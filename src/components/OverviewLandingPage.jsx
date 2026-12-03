import React, { useState } from 'react';
import {
  Sprout, LayoutDashboard, FlaskConical, Calculator, Grid, BookOpen,
  ArrowRight, Sparkles, WifiOff, Globe, Volume2, Leaf, TrendingUp, Clock, HelpCircle, CheckCircle2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import AudioButton from './AudioButton';
import { SoilTypeIllustration, BioInputIllustration, OrganicMatterIllustration } from './FarmIllustrations';
import { PhIndicatorSvg, FermentingPotSvg, SqueezeRibbonSvg, GlassJarSvg } from './SoilVisuals';
import { translations } from '../data/translations';
import { uiTranslations } from '../data/uiTranslations';
import { shastraWisdom } from '../data/shastraWisdom';
import { fiveYearImpactSimulation, computeFermentationHours } from '../engine/bioMath';

const DEMO_FARMS = [
  {
    id: 'mh_nashik',
    farmer: 'Ramesh Patil',
    location: 'Nashik, Maharashtra',
    soilType: 'black_cotton',
    soilLabel: 'Black Cotton Soil',
    acres: 3,
    ph: '7.9 (Alkaline)',
    score: 64,
    crops: ['Cotton', 'Soybean', 'Wheat'],
    remedy: 'Sour Buttermilk (10L/ac) + Jeevamrut (600L)',
  },
  {
    id: 'mp_indore',
    farmer: 'Suresh Verma',
    location: 'Indore, Madhya Pradesh',
    soilType: 'alluvial_loam',
    soilLabel: 'Alluvial / Loamy Soil',
    acres: 5,
    ph: '7.0 (Neutral)',
    score: 86,
    crops: ['Wheat', 'Chickpea', 'Mustard'],
    remedy: 'Maintenance Jeevamrut + Beejamrut Seed Shield',
  },
  {
    id: 'gj_anand',
    farmer: 'Kiranbhai Patel',
    location: 'Anand, Gujarat',
    soilType: 'sandy_arid',
    soilLabel: 'Sandy / Arid Soil',
    acres: 2,
    ph: '8.2 (Alkaline)',
    score: 52,
    crops: ['Pearl Millet (Bajra)', 'Guar', 'Sesame'],
    remedy: 'Dense Straw Mulch (Achhadan) + Ghanjeevamrut',
  },
];

export default function OverviewLandingPage({ lang, onNavigate }) {
  const tr = translations[lang] || translations.en;
  const ui = uiTranslations[lang] || uiTranslations.en;

  const [selectedDemoId, setSelectedDemoId] = useState('mh_nashik');
  const activeDemo = DEMO_FARMS.find(d => d.id === selectedDemoId) || DEMO_FARMS[0];

  const modules = [
    { id: 'home',       icon: LayoutDashboard, title: tr.navDash,       desc: tr.landMod1Desc, badge: 'GPS + Tasks',       accent: 'border-emerald-400/35 hover:border-emerald-300' },
    { id: 'soil',       icon: FlaskConical,    title: tr.navSoilLab,    desc: tr.landMod2Desc, badge: '100-Pt Score',      accent: 'border-amber-400/35 hover:border-amber-300' },
    { id: 'formulator', icon: Calculator,      title: tr.navFormulator, desc: tr.landMod3Desc, badge: '6 Bio-Inputs + Q10',accent: 'border-sky-400/35 hover:border-sky-300' },
    { id: 'companion',  icon: Grid,            title: tr.navCompanion,  desc: tr.landMod4Desc, badge: '2D Farm Map',       accent: 'border-yellow-400/35 hover:border-yellow-300' },
    { id: 'wisdom',     icon: BookOpen,        title: tr.navWisdom,     desc: tr.landMod5Desc, badge: 'Vedas + 5Y Sim',    accent: 'border-purple-400/35 hover:border-purple-300' },
  ];

  const bioInputs = [
    { name: 'Jeevamrut (जीवामृत)',      role: 'Soil Microbial Tonic (200L/ac)' },
    { name: 'Kunapajala (कुणपजल)',     role: 'Amino Acid Foliar Spray' },
    { name: 'Beejamrut (बीजामृत)',      role: 'Seed Anti-Fungal Shield' },
    { name: 'Neemashtra (नीमास्त्र)',    role: 'Aphid & Whitefly Repellent' },
    { name: 'Agniastra (अग्न्यास्त्र)', role: 'Borer & Caterpillar Control' },
    { name: 'Dashparni Ark (दशपर्णी)', role: 'Broad-Spectrum Pest Shield' },
  ];

  const q10Samples = [
    { temp: 15, season: 'Cold Winter', hrs: computeFermentationHours(15) },
    { temp: 22, season: 'Cool Morning', hrs: computeFermentationHours(22) },
    { temp: 28, season: 'Ideal Baseline', hrs: computeFermentationHours(28) },
    { temp: 35, season: 'Warm Summer', hrs: computeFermentationHours(35) },
    { temp: 40, season: 'Peak Heat', hrs: computeFermentationHours(40) },
  ];

  const heroVoice = `${tr.landHeroTitle}. ${tr.landHeroDesc}`;

  return (
    <div className="w-full space-y-12 pb-12">
      {/* ═══ 1. FULL-WIDTH HERO BANNER ═══════════════════════════════════════ */}
      <section className="border-b border-emerald-500/20 bg-gradient-to-br from-[#062217]/95 via-[#0B3323]/90 to-[#062217]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 bg-amber-500/15 border border-amber-400/35 rounded-full px-4 py-1.5 text-amber-200 text-xs font-bold uppercase tracking-wider">
                <Sparkles size={14} className="text-amber-300" /> {ui.heroBadge}
              </span>
              <AudioButton text={heroVoice} lang={lang} label={ui.listen} />
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
              {tr.landHeroTitle}
            </h2>

            <p className="text-sm sm:text-base text-emerald-100/85 leading-relaxed max-w-2xl">
              {tr.landHeroDesc}
            </p>

            <div className="border-l-4 border-amber-400 pl-4 py-1">
              <p className="text-amber-300 font-black text-sm sm:text-base italic">
                "{ui.tagline}"
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="bg-gradient-to-r from-[#D97706] to-[#F59E0B] hover:from-[#B45309] hover:to-[#D97706] text-[#071A12] font-black text-sm sm:text-base px-6 py-3.5 rounded-2xl shadow-lg flex items-center gap-2 cursor-pointer transition-all"
              >
                <LayoutDashboard size={18} /> {tr.landCtaDash} <ArrowRight size={17} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('soil')}
                className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 border border-emerald-400/40 font-bold text-sm sm:text-base px-6 py-3.5 rounded-2xl flex items-center gap-2 cursor-pointer transition-all"
              >
                <FlaskConical size={18} /> {tr.landCtaLab}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="dark-card rounded-2xl p-3 space-y-2">
              <SoilTypeIllustration type="black_cotton" className="w-full h-24 rounded-xl" />
              <p className="text-xs font-bold text-emerald-200 text-center">5 Indian Soil Profiles</p>
            </div>
            <div className="dark-card rounded-2xl p-3 space-y-2">
              <PhIndicatorSvg className="w-full h-24" />
              <p className="text-xs font-bold text-amber-300 text-center">₹0 Kitchen pH Tests</p>
            </div>
            <div className="dark-card rounded-2xl p-3 space-y-2">
              <FermentingPotSvg className="w-full h-24" />
              <p className="text-xs font-bold text-emerald-200 text-center">Q10 Bio-Clock</p>
            </div>
            <div className="dark-card rounded-2xl p-3 flex flex-col items-center justify-center text-center">
              <div className="text-3xl font-black text-amber-400">₹0</div>
              <p className="text-xs font-bold text-white mt-1">Chemical Cost</p>
              <p className="text-[11px] text-emerald-300/75">100% Indigenous</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 2. INTERACTIVE SAMPLE FARM DEMO DATA ════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h3 className="text-2xl font-black text-white">🌾 Live Demo Farm Profiles (Sample Data)</h3>
            <p className="text-sm text-emerald-200/75 mt-0.5">Select a sample Indian farm to preview how Parampara-Lab scores soil and prescribes remedies</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {DEMO_FARMS.map(d => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDemoId(d.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                  selectedDemoId === d.id
                    ? 'bg-amber-400 text-[#071A12] shadow'
                    : 'bg-white/10 text-emerald-100 hover:bg-white/20 border border-emerald-500/20'
                }`}
              >
                📍 {d.location}
              </button>
            ))}
          </div>
        </div>

        <div className="dark-card rounded-3xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4">
            <SoilTypeIllustration type={activeDemo.soilType} className="w-full h-36 rounded-2xl" />
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-4">
              <p className="text-[11px] text-emerald-300/75 font-bold uppercase">Farmer & Land</p>
              <p className="text-base font-black text-white mt-1">{activeDemo.farmer}</p>
              <p className="text-xs text-amber-300 font-semibold">{activeDemo.acres} Acres · {activeDemo.soilLabel}</p>
            </div>
            <div className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-4">
              <p className="text-[11px] text-emerald-300/75 font-bold uppercase">Vitality Score</p>
              <p className="text-3xl font-black text-emerald-400 mt-1">{activeDemo.score}<span className="text-sm text-emerald-200/60">/100</span></p>
              <p className="text-xs text-emerald-200/80">pH: {activeDemo.ph}</p>
            </div>
            <div className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-4">
              <p className="text-[11px] text-emerald-300/75 font-bold uppercase">Best Crops</p>
              <p className="text-xs font-bold text-white mt-1 leading-relaxed">{activeDemo.crops.join(' · ')}</p>
            </div>
            <div className="bg-emerald-500/15 border border-emerald-400/30 rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <p className="text-[11px] text-amber-300 font-bold uppercase">₹0 Prescription</p>
                <p className="text-xs text-white font-semibold mt-1">{activeDemo.remedy}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('soil')}
                className="text-[11px] font-black text-amber-300 mt-2 text-left hover:underline cursor-pointer"
              >
                Try in Soil Lab →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 3. ALL 5 MODULES SHOWCASE ════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-2xl font-black text-white">{tr.landModulesTitle}</h3>
            <p className="text-sm text-emerald-200/75 mt-0.5">{tr.landModulesSub}</p>
          </div>
          <AudioButton text={`${tr.landModulesTitle}. ${tr.landMod1Desc} ${tr.landMod2Desc} ${tr.landMod3Desc}`} lang={lang} label={ui.listen} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map(({ id, icon: Icon, title, desc, badge, accent }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`dark-card rounded-3xl p-6 text-left border ${accent} transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between space-y-4`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-amber-300">
                    <Icon size={22} />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-emerald-200">
                    {badge}
                  </span>
                </div>
                <h4 className="font-black text-lg text-white">{title}</h4>
                <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">{desc}</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 pt-2">
                <span>Open {title}</span> <ArrowRight size={14} />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ═══ 4. 6-POINT DIY VISUAL GALLERY + 6 BIO-INPUTS ════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Visual DIY Tests */}
        <div className="lg:col-span-6 dark-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-white">🧪 ₹0 Kitchen Soil Tests Preview</h3>
            <button type="button" onClick={() => onNavigate('soil')} className="text-xs font-bold text-amber-300 hover:underline cursor-pointer">
              Open Lab →
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-3 space-y-2">
              <SqueezeRibbonSvg className="w-full h-20" />
              <p className="text-xs font-bold text-white text-center">1. Hand Ribbon Test</p>
            </div>
            <div className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-3 space-y-2">
              <GlassJarSvg className="w-full h-20" />
              <p className="text-xs font-bold text-white text-center">2. Glass Jar Layers</p>
            </div>
            <div className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-3 space-y-2">
              <PhIndicatorSvg className="w-full h-20" />
              <p className="text-xs font-bold text-white text-center">3. Red Cabbage pH</p>
            </div>
            <div className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-3 flex flex-col items-center justify-center gap-2">
              <OrganicMatterIllustration level="high" className="w-20 h-16" />
              <p className="text-xs font-bold text-white text-center">4. Sponge & Worms</p>
            </div>
          </div>
        </div>

        {/* 6 Bio-Inputs Showcase */}
        <div className="lg:col-span-6 dark-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <Sprout size={20} className="text-emerald-400" /> 6 Traditional Bio-Inputs
            </h3>
            <button type="button" onClick={() => onNavigate('formulator')} className="text-xs font-bold text-amber-300 hover:underline cursor-pointer">
              {tr.navFormulator} →
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {bioInputs.map((b, idx) => (
              <div key={b.name} className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-3 flex flex-col items-center text-center gap-1.5">
                <BioInputIllustration index={idx} className="w-12 h-12" />
                <p className="text-xs font-bold text-white leading-snug">{b.name}</p>
                <p className="text-[10px] text-emerald-300/75">{b.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ 5. 5-YEAR IMPACT DATA & Q10 FERMENTATION TABLE ══════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 5-Year Impact Chart + Table */}
        <div className="lg:col-span-7 dark-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <TrendingUp size={20} className="text-emerald-400" /> 5-Year Impact Data (Per Acre)
            </h3>
            <button type="button" onClick={() => onNavigate('wisdom')} className="text-xs font-bold text-amber-300 hover:underline cursor-pointer">
              Open Simulator →
            </button>
          </div>

          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={fiveYearImpactSimulation} margin={{ top: 4, right: 8, bottom: 4, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#A7F3D0' }} />
              <YAxis tick={{ fontSize: 10, fill: '#A7F3D0' }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: '#071A12', border: '1px solid #10B981', borderRadius: 12, color: '#fff' }}
                formatter={v => `₹${v.toLocaleString('en-IN')}`} />
              <Legend iconType="circle" />
              <Bar dataKey="chemProfit" name="Chemical Profit" fill="#F87171" radius={[5,5,0,0]} />
              <Bar dataKey="indProfit"  name="Indigenous Profit" fill="#34D399" radius={[5,5,0,0]} />
            </BarChart>
          </ResponsiveContainer>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-emerald-500/20 text-emerald-300">
                  <th className="py-2">Year</th>
                  <th className="py-2">Chem Profit</th>
                  <th className="py-2">Indigenous Profit</th>
                  <th className="py-2">Soil Carbon</th>
                  <th className="py-2">Earthworms</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10 text-emerald-100/85">
                {fiveYearImpactSimulation.map(r => (
                  <tr key={r.year}>
                    <td className="py-2 font-bold text-white">{r.year}</td>
                    <td className="py-2 text-rose-300">₹{r.chemProfit.toLocaleString('en-IN')}</td>
                    <td className="py-2 text-emerald-300 font-bold">₹{r.indProfit.toLocaleString('en-IN')}</td>
                    <td className="py-2 text-amber-300">{r.indCarbon}%</td>
                    <td className="py-2">{r.earthworms}/sq-ft</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Q10 Temperature Table + 3 Steps */}
        <div className="lg:col-span-5 space-y-6">
          <div className="dark-card rounded-3xl p-6 space-y-3">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <Clock size={18} className="text-amber-400" /> Q10 Fermentation Clock Reference
            </h3>
            <p className="text-xs text-emerald-200/75">Formula: <code className="text-amber-300">96 × 2^((28 - T)/10)</code> hours</p>
            <div className="space-y-2">
              {q10Samples.map(row => (
                <div key={row.temp} className="flex items-center justify-between bg-[#061811]/85 border border-emerald-500/20 rounded-xl px-3.5 py-2 text-xs">
                  <span className="font-bold text-white">{row.temp}°C · <span className="text-emerald-300/75 font-normal">{row.season}</span></span>
                  <span className="font-black text-amber-300">{row.hrs} hrs</span>
                </div>
              ))}
            </div>
          </div>

          <div className="dark-card rounded-3xl p-6 space-y-3">
            <h3 className="text-lg font-black text-white">{tr.landHowTitle}</h3>
            {[
              { title: tr.landStep1Title, desc: tr.landStep1Desc, icon: '📍' },
              { title: tr.landStep2Title, desc: tr.landStep2Desc, icon: '🧪' },
              { title: tr.landStep3Title, desc: tr.landStep3Desc, icon: '🌱' },
            ].map(step => (
              <div key={step.title} className="bg-[#061811]/85 border border-emerald-500/20 rounded-xl p-3 flex items-start gap-3">
                <span className="text-xl">{step.icon}</span>
                <div>
                  <p className="font-bold text-xs text-white">{step.title}</p>
                  <p className="text-[11px] text-emerald-100/75 mt-0.5">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ 6. ANCIENT TEXTS & EXHIBITION HIGHLIGHTS ════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-5">
        <h3 className="text-2xl font-black text-white flex items-center gap-2">
          <BookOpen size={22} className="text-amber-300" /> Ancient Texts Meets Modern Microbiology
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {shastraWisdom.map(s => (
            <div key={s.id} className="dark-card rounded-3xl p-5 space-y-2.5">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300">{s.era}</span>
              <h4 className="font-black text-base text-white">{s.author}</h4>
              <p className="text-xs font-mono text-amber-200 italic">"{s.sanskritQuote}"</p>
              <p className="text-xs text-emerald-100/80 leading-relaxed">{s.modernBioParallel}</p>
            </div>
          ))}
        </div>

        <div className="dark-card rounded-3xl p-6 space-y-4">
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            <HelpCircle size={18} className="text-emerald-400" /> {tr.landSpecsTitle}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { icon: WifiOff, text: tr.landSpec1 },
              { icon: Globe,   text: tr.landSpec2 },
              { icon: Volume2, text: tr.landSpec3 },
              { icon: Leaf,    text: tr.landSpec4 },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-3">
                <Icon size={20} className="text-amber-300 shrink-0" />
                <span className="text-xs font-bold text-emerald-100">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
