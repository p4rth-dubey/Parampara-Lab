import React from 'react';
import { ArrowRight, ShieldCheck, Flame, Sprout, Milk, CheckCircle2, Award } from 'lucide-react';
import AudioButton from './AudioButton';
import { generateVoiceSummary } from '../engine/soilLogic';

/* ─── Score Ring Gauge ─────────────────────────────────────── */
function ScoreGauge({ score }) {
  const circumference = 2 * Math.PI * 40;
  const filled = (score / 100) * circumference;

  const color = score >= 75 ? '#2D6A4F' : score >= 45 ? '#D97706' : '#E11D48';
  const label = score >= 75 ? 'Healthy' : score >= 45 ? 'Fair' : 'Depleted';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="#E5E7EB" strokeWidth="8" />
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeDasharray={`${filled} ${circumference}`}
            strokeLinecap="round"
            className="score-ring-circle"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black text-[#1F2937]">{score}</span>
          <span className="text-[10px] text-gray-400 font-bold">/100</span>
        </div>
      </div>
      <span
        className="px-3 py-1 rounded-full text-xs font-extrabold border"
        style={{
          color,
          borderColor: color + '44',
          backgroundColor: color + '18'
        }}
      >
        {label} Soil
      </span>
    </div>
  );
}

const remedyIcons = {
  wood_ash:              Flame,
  sour_buttermilk:       Milk,
  crop_mulch:            Sprout,
  maintenance_jeevamrut: Sprout,
};

export default function ModuleDiagnosis({ lang, t, soilDiagnosis, currentSoil, onProceedToFormulator }) {
  const voiceText = generateVoiceSummary(soilDiagnosis, lang);

  const metricCards = [
    {
      label: 'Soil Texture',
      value: soilDiagnosis.texture === 'clay'
        ? (t.blackSoil || 'Clay / Black Soil')
        : soilDiagnosis.texture === 'sandy'
          ? (t.sandySoil || 'Sandy Soil')
          : (t.alluvialSoil || 'Loamy Soil'),
      sub: soilDiagnosis.texture === 'clay'
        ? 'High moisture retention'
        : soilDiagnosis.texture === 'sandy'
          ? 'Rapid water drainage'
          : 'Optimal aeration & drainage',
      color: '#2D6A4F',
    },
    {
      label: 'Soil pH',
      value: soilDiagnosis.ph === 'acidic'
        ? 'Acidic (< 6.5)'
        : soilDiagnosis.ph === 'alkaline'
          ? 'Alkaline (> 7.5)'
          : 'Neutral (6.5–7.5)',
      sub: soilDiagnosis.ph === 'acidic'
        ? 'Wood ash treatment needed'
        : soilDiagnosis.ph === 'alkaline'
          ? 'Sour buttermilk + mulch'
          : 'Ideal growing range',
      color: soilDiagnosis.ph === 'neutral' ? '#2D6A4F' : '#D97706',
    },
    {
      label: 'Organic Matter',
      value: soilDiagnosis.soilColor === 'dark' ? 'Rich Living Humus' : 'Low Organic Carbon',
      sub: soilDiagnosis.soilColor === 'dark' ? 'Good biological reserve' : 'Needs crop residue cover',
      color: soilDiagnosis.soilColor === 'dark' ? '#2D6A4F' : '#E11D48',
    },
    {
      label: 'Earthworm Activity',
      value: soilDiagnosis.earthworms === 'zero'
        ? '0 Worms – Depleted'
        : soilDiagnosis.earthworms === 'few'
          ? '1–5 Worms – Moderate'
          : '5+ Worms – Abundant',
      sub: soilDiagnosis.earthworms === 'zero'
        ? 'Ghanjeevamrut + mulch urgent'
        : soilDiagnosis.earthworms === 'few'
          ? 'Reviving with bio-inputs'
          : 'Active aerating tunnels',
      color: soilDiagnosis.earthworms === 'many' ? '#2D6A4F' : soilDiagnosis.earthworms === 'few' ? '#D97706' : '#E11D48',
    },
  ];

  return (
    <div className="space-y-8">

      {/* ── Module Header ─────────────────────────────────────── */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E0D8] shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#2D6A4F] bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Module 3 · Field Health Report
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#1F2937]">
              {t.diagHeader}
            </h2>
            <p className="text-xs text-gray-500">
              {currentSoil?.name || 'Regional Zone'} + Verified Mitti Parikshan Results
            </p>
          </div>
          <AudioButton
            text={voiceText}
            lang={lang}
            label={t.listenAudio}
            className="shrink-0 self-start"
          />
        </div>

        {/* Score + Metric Grid */}
        <div className="flex flex-col md:flex-row gap-6 items-start">
          {/* Score Gauge */}
          <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-gray-200 flex flex-col items-center gap-3 md:w-52 w-full">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              {t.diagScoreLabel}
            </span>
            <ScoreGauge score={soilDiagnosis.score} />
          </div>

          {/* 4 Metrics */}
          <div className="grid grid-cols-2 gap-3 flex-1 w-full">
            {metricCards.map(({ label, value, sub, color }) => (
              <div key={label} className="bg-[#FAF8F5] p-4 rounded-2xl border border-gray-200 space-y-1">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                  {label}
                </span>
                <p className="text-sm font-extrabold" style={{ color }}>
                  {value}
                </p>
                <p className="text-[11px] text-gray-500 leading-snug">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Prescribed Remedies ───────────────────────────────── */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E0D8] shadow-sm space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#2D6A4F]" />
            <h3 className="text-xl font-extrabold text-[#1F2937]">
              {t.prescribedRemedies}
            </h3>
          </div>
          <span className="text-xs font-bold text-[#D97706] bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
            100% Zero Cash Outlay
          </span>
        </div>

        <div className="space-y-4">
          {soilDiagnosis.remedies.map((remedy) => {
            const title = t[remedy.titleKey] || remedy.id;
            const desc  = t[remedy.descKey]  || '';
            const Icon  = remedyIcons[remedy.id] || Sprout;
            const speech = `${title}. ${desc}. Dosage: ${remedy.dosage}. Timing: ${remedy.timing}.`;

            return (
              <div key={remedy.id} className="p-5 rounded-2xl bg-[#FAF8F5] border-2 border-emerald-700/15 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#2D6A4F] text-amber-300 flex items-center justify-center shrink-0 shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#1F2937] text-base leading-snug">{title}</h4>
                      <span className="text-xs text-[#D97706] font-semibold">Dosage: {remedy.dosage}</span>
                    </div>
                  </div>
                  <AudioButton text={speech} lang={lang} label={t.listenAudio} />
                </div>

                <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1 border-t border-gray-200/60">
                  <div className="text-gray-600">
                    <span className="font-semibold text-gray-800">Timing:</span> {remedy.timing}
                  </div>
                  <div className="text-gray-600">
                    <span className="font-semibold text-gray-800">Bio Mechanism:</span> {remedy.keyChemical}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center pt-2">
          <button
            onClick={onProceedToFormulator}
            className="inline-flex items-center justify-center gap-3 bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-base px-8 py-4 rounded-2xl shadow-lg shadow-[#D97706]/20 transition-all active:scale-95 cursor-pointer select-none w-full sm:w-auto"
          >
            {t.applyInFormulatorBtn}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
