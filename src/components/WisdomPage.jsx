import React from 'react';
import { BookOpen, TrendingUp, Sparkles } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import AudioButton from './AudioButton';
import { shastraWisdom } from '../data/shastraWisdom';
import { translations } from '../data/translations';
import { uiTranslations } from '../data/uiTranslations';
import { computeFiveYearSimulation } from '../engine/bioMath';

const SIM_CROPS = [
  { id: 'wheat',   label: 'Wheat' },
  { id: 'soybean', label: 'Soybean' },
  { id: 'cotton',  label: 'Cotton' },
  { id: 'tomato',  label: 'Tomato' },
  { id: 'rice',    label: 'Rice' },
];

export default function WisdomPage({ lang, farmProfile, setFarmProfile, soilReport }) {
  const tr = translations[lang] || translations.en;
  const ui = uiTranslations[lang] || uiTranslations.en;
  const acres = farmProfile.landAcres || 1;
  const crop  = farmProfile.crop || 'wheat';

  const simData = computeFiveYearSimulation({ crop, acres, soilReport });
  const totalSavings5Y = simData.reduce((sum, r) => sum + r.savings, 0);
  const totalIndProfit5Y = simData.reduce((sum, r) => sum + r.indProfit, 0);
  const totalChemProfit5Y = simData.reduce((sum, r) => sum + r.chemProfit, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      {/* ── Ancient Wisdom Cards ─────────────────────────────────────────── */}
      <section className="dark-card rounded-3xl p-6 space-y-5">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <BookOpen size={24} className="text-amber-300" /> {tr.navWisdom}
          </h2>
          <p className="text-xs sm:text-sm text-emerald-200/75 mt-1">{ui.wisdomTitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {shastraWisdom.map(s => {
            const title = tr[s.titleKey] || s.author;
            const plain = tr[s.textKey] || s.modernBioParallel;
            return (
              <div key={s.id} className="bg-[#061811]/85 border border-amber-400/25 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
                      {s.era}
                    </span>
                    <AudioButton text={`${title}. ${plain}`} lang={lang} label={ui.listen} />
                  </div>
                  <h3 className="font-black text-base text-white">{title}</h3>
                  <p className="text-xs font-mono text-amber-200 italic leading-relaxed">"{s.sanskritQuote}"</p>
                  <p className="text-xs text-emerald-100/90 leading-relaxed">{plain}</p>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-400/25 rounded-xl p-3">
                  <p className="text-[11px] font-bold text-emerald-300 flex items-center gap-1 mb-1">
                    <Sparkles size={12} /> Microbial Science
                  </p>
                  <p className="text-[11px] text-emerald-100/80 leading-relaxed">{s.modernBioParallel}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Dynamic 5-Year Impact Simulator ──────────────────────────────── */}
      <section className="dark-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <TrendingUp size={22} className="text-emerald-400" /> {tr.simTitle}
            </h3>
            <p className="text-xs sm:text-sm text-emerald-200/75 mt-0.5">
              Calculated live from Soil Vitality Score ({soilReport?.score ?? 65}/100) · {acres} {ui.acresUnit} · {crop.toUpperCase()}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SIM_CROPS.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setFarmProfile(prev => ({ ...prev, crop: c.id }))}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                  crop === c.id
                    ? 'bg-emerald-400 text-[#042F2E]'
                    : 'bg-white/10 text-emerald-100 hover:bg-white/20 border border-emerald-500/20'
                }`}
              >
                {c.label}
              </button>
            ))}
            <div className="flex items-center gap-2 bg-[#061811] px-3 py-1.5 rounded-xl border border-emerald-500/25">
              <input
                type="range" min="0.5" max="25" step="0.5" value={acres}
                onChange={e => setFarmProfile(prev => ({ ...prev, landAcres: Number(e.target.value) }))}
                className="w-20 accent-[#F59E0B] cursor-pointer"
              />
              <span className="text-xs font-black text-amber-300">{acres} ac</span>
            </div>
          </div>
        </div>

        {/* Live 5-Year KPI Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-4">
            <p className="text-[11px] text-emerald-300/75 font-bold uppercase">5-Year Indigenous Net Profit</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">₹{totalIndProfit5Y.toLocaleString('en-IN')}</p>
          </div>
          <div className="bg-[#061811]/85 border border-rose-500/20 rounded-2xl p-4">
            <p className="text-[11px] text-rose-300/75 font-bold uppercase">5-Year Chemical Net Profit</p>
            <p className="text-2xl font-black text-rose-300 mt-1">₹{totalChemProfit5Y.toLocaleString('en-IN')}</p>
          </div>
          <div className="bg-amber-500/15 border border-amber-400/35 rounded-2xl p-4">
            <p className="text-[11px] text-amber-300 font-bold uppercase">5-Year Chemical Input Savings</p>
            <p className="text-2xl font-black text-amber-300 mt-1">₹{totalSavings5Y.toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-4">
            <p className="text-xs font-bold text-emerald-200 mb-3">{tr.simNetProfit} ({acres} {ui.acresUnit})</p>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={simData} margin={{ top: 4, right: 8, bottom: 4, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#A7F3D0' }} />
                <YAxis tick={{ fontSize: 10, fill: '#A7F3D0' }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: '#071A12', border: '1px solid #10B981', borderRadius: 12, color: '#fff' }}
                  formatter={v => `₹${v.toLocaleString('en-IN')}`} />
                <Legend iconType="circle" />
                <Bar dataKey="chemProfit" name="Chemical" fill="#F87171" radius={[6,6,0,0]} />
                <Bar dataKey="indProfit"  name="Indigenous" fill="#34D399" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-4">
            <p className="text-xs font-bold text-emerald-200 mb-3">{tr.simCarbon}</p>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={simData} margin={{ top: 4, right: 8, bottom: 4, left: -15 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#A7F3D0' }} />
                <YAxis tick={{ fontSize: 10, fill: '#A7F3D0' }} />
                <Tooltip contentStyle={{ background: '#071A12', border: '1px solid #10B981', borderRadius: 12, color: '#fff' }} />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="chemCarbon" name="Chemical Soil C%" stroke="#F87171" strokeWidth={2.5} />
                <Line type="monotone" dataKey="indCarbon"  name="Indigenous Soil C%" stroke="#FBBF24" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
