import React, { useState } from 'react';
import { FlaskConical, Award, CheckCircle, Leaf, Droplets } from 'lucide-react';
import AudioButton from './AudioButton';
import { SqueezeRibbonSvg, GlassJarSvg, PhIndicatorSvg, EarthwormSoilSvg } from './SoilVisuals';
import { OrganicMatterIllustration, MoistureIllustration } from './FarmIllustrations';
import { translations } from '../data/translations';
import { uiTranslations } from '../data/uiTranslations';
import { SCORE_WEIGHTS, generateVoiceSummary, recommendCrops } from '../engine/soilLogic';

function TapOption({ active, label, desc, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
        active
          ? 'border-amber-400 bg-emerald-500/20 text-white'
          : 'border-emerald-500/20 bg-[#061811]/75 text-emerald-100/85 hover:border-emerald-400/45'
      }`}
    >
      <div>
        <p className="text-xs sm:text-sm font-bold">{label}</p>
        {desc && <p className="text-[11px] text-emerald-200/70 mt-0.5">{desc}</p>}
      </div>
      {active && <CheckCircle size={16} className="text-amber-400 shrink-0 mt-0.5" />}
    </button>
  );
}

export default function SoilLabPage({ lang, diyTests, setDiyTests, soilReport, farmProfile }) {
  const tr = translations[lang] || translations.en;
  const ui = uiTranslations[lang] || uiTranslations.en;

  const [season, setSeason] = useState('All');
  const updateTest = (key, val) => setDiyTests(prev => ({ ...prev, [key]: val }));
  const voiceSummary = generateVoiceSummary(soilReport, lang);
  const crops = recommendCrops({
    soilType: farmProfile.soilType,
    stateCode: farmProfile.stateCode,
    diyTests,
    season,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      {/* ── Header + Live 100-Point Vitality Score Bar ───────────────────── */}
      <div className="dark-card rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-black text-white flex items-center gap-2.5">
            <FlaskConical size={24} className="text-amber-400" /> {tr.soilLabTitle}
          </h2>
          <p className="text-sm text-emerald-200/75">{tr.soilLabSub}</p>
          <div className="pt-1">
            <AudioButton text={voiceSummary} lang={lang} label={ui.listen} />
          </div>
        </div>

        {/* Live Weighted Score Breakdown */}
        <div className="bg-[#061811]/90 border border-emerald-400/30 rounded-2xl p-4 flex items-center gap-5 shrink-0">
          <div className="text-center">
            <p className="text-[11px] font-bold text-emerald-300 uppercase">{tr.vitalityScore}</p>
            <p className={`text-4xl font-black ${
              soilReport.score >= 75 ? 'text-emerald-400' : soilReport.score >= 45 ? 'text-amber-400' : 'text-rose-400'
            }`}>
              {soilReport.score}<span className="text-sm text-emerald-200/60">/100</span>
            </p>
          </div>
          <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-[11px] border-l border-emerald-500/20 pl-4">
            {Object.entries(SCORE_WEIGHTS).map(([k, max]) => (
              <div key={k} className="flex items-center justify-between gap-2">
                <span className="text-emerald-200/70 capitalize">{k.replace(/([A-Z])/g, ' $1').slice(0, 7)}</span>
                <span className="font-bold text-amber-300">{soilReport.breakdown[k]}/{max}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── 6-Point DIY Test Cards (2-col grid) ──────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Test 1: Texture (20 pts) */}
        <section className="dark-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-base text-white">{tr.test1Title} (20 pts)</h3>
            <AudioButton text={`${tr.test1Title}. ${tr.test1Guide}`} lang={lang} label={ui.listen} />
          </div>
          <div className="grid grid-cols-2 gap-3 bg-[#061811]/70 p-2.5 rounded-2xl border border-emerald-500/15">
            <SqueezeRibbonSvg className="w-full h-24" />
            <GlassJarSvg className="w-full h-24" />
          </div>
          <p className="text-xs text-emerald-100/80 leading-relaxed">{tr.test1Guide}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <TapOption active={diyTests.texture === 'sandy'} label={tr.test1Opt1} desc={tr.test1Opt1Desc} onClick={() => updateTest('texture', 'sandy')} />
            <TapOption active={diyTests.texture === 'loam'}  label={tr.test1Opt2} desc={tr.test1Opt2Desc} onClick={() => updateTest('texture', 'loam')} />
            <TapOption active={diyTests.texture === 'clay'}  label={tr.test1Opt3} desc={tr.test1Opt3Desc} onClick={() => updateTest('texture', 'clay')} />
          </div>
        </section>

        {/* Test 2: pH (20 pts) */}
        <section className="dark-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-base text-white">{tr.test2Title} (20 pts)</h3>
            <AudioButton text={`${tr.test2Title}. ${tr.test2Guide}`} lang={lang} label={ui.listen} />
          </div>
          <div className="bg-[#061811]/70 p-2.5 rounded-2xl border border-emerald-500/15">
            <PhIndicatorSvg className="w-full h-24" />
          </div>
          <p className="text-xs text-emerald-100/80 leading-relaxed">{tr.test2Guide}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <TapOption active={diyTests.ph === 'acidic'}   label={tr.test2Opt1} desc={tr.test2Opt1Desc} onClick={() => updateTest('ph', 'acidic')} />
            <TapOption active={diyTests.ph === 'neutral'}  label={tr.test2Opt2} desc={tr.test2Opt2Desc} onClick={() => updateTest('ph', 'neutral')} />
            <TapOption active={diyTests.ph === 'alkaline'} label={tr.test2Opt3} desc={tr.test2Opt3Desc} onClick={() => updateTest('ph', 'alkaline')} />
          </div>
        </section>

        {/* Test 3: Organic Matter & Earthworms (20 pts) */}
        <section className="dark-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-base text-white">{tr.test3Title} (20 pts)</h3>
            <AudioButton text={`${tr.test3Title}. ${tr.test3Guide}`} lang={lang} label={ui.listen} />
          </div>
          <div className="grid grid-cols-2 gap-3 items-center bg-[#061811]/70 p-2.5 rounded-2xl border border-emerald-500/15">
            <EarthwormSoilSvg className="w-full h-24" />
            <div className="flex justify-center gap-2">
              <OrganicMatterIllustration level="low" className="w-16 h-14" />
              <OrganicMatterIllustration level="high" className="w-16 h-14" />
            </div>
          </div>
          <p className="text-xs text-emerald-100/80 leading-relaxed">{tr.test3Guide}</p>
          <div className="grid grid-cols-3 gap-2.5">
            <TapOption active={diyTests.organicMatter === 'low'}    label={ui.omLow}  desc={ui.omLowSub}  onClick={() => updateTest('organicMatter', 'low')} />
            <TapOption active={diyTests.organicMatter === 'medium'} label={ui.omMed}  desc={ui.omMedSub}  onClick={() => updateTest('organicMatter', 'medium')} />
            <TapOption active={diyTests.organicMatter === 'high'}   label={ui.omHigh} desc={ui.omHighSub} onClick={() => updateTest('organicMatter', 'high')} />
          </div>
        </section>

        {/* Test 4: Water Absorption (15 pts) */}
        <section className="dark-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-base text-white">{tr.test4Title} (15 pts)</h3>
            <AudioButton text={`${tr.test4Title}. ${tr.test4Guide}`} lang={lang} label={ui.listen} />
          </div>
          <div className="flex justify-around bg-[#061811]/70 p-2.5 rounded-2xl border border-emerald-500/15">
            <MoistureIllustration level="dry" className="w-20 h-16" />
            <MoistureIllustration level="normal" className="w-20 h-16" />
            <MoistureIllustration level="waterlogged" className="w-20 h-16" />
          </div>
          <p className="text-xs text-emerald-100/80 leading-relaxed">{tr.test4Guide}</p>
          <div className="grid grid-cols-3 gap-2.5">
            <TapOption active={diyTests.waterAbsorption === 'poor'}     label={tr.absorbPoor}   onClick={() => updateTest('waterAbsorption', 'poor')} />
            <TapOption active={diyTests.waterAbsorption === 'moderate'} label={tr.absorbMod}    onClick={() => updateTest('waterAbsorption', 'moderate')} />
            <TapOption active={diyTests.waterAbsorption === 'sponge'}   label={tr.absorbSponge} onClick={() => updateTest('waterAbsorption', 'sponge')} />
          </div>
        </section>

        {/* Test 5: Salinity (15 pts) */}
        <section className="dark-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-base text-white">{tr.test5Title} (15 pts)</h3>
            <AudioButton text={`${tr.test5Title}. ${tr.test5Guide}`} lang={lang} label={ui.listen} />
          </div>
          <p className="text-xs text-emerald-100/80 leading-relaxed">{tr.test5Guide}</p>
          <div className="grid grid-cols-3 gap-2.5">
            <TapOption active={diyTests.salinity === 'none'} label={tr.salNone} onClick={() => updateTest('salinity', 'none')} />
            <TapOption active={diyTests.salinity === 'mild'} label={tr.salMild} onClick={() => updateTest('salinity', 'mild')} />
            <TapOption active={diyTests.salinity === 'high'} label={tr.salHigh} onClick={() => updateTest('salinity', 'high')} />
          </div>
        </section>

        {/* Test 6: Weed Indicator (10 pts) */}
        <section className="dark-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-base text-white">{tr.test6Title} (10 pts)</h3>
            <AudioButton text={`${tr.test6Title}. ${tr.test6Guide}`} lang={lang} label={ui.listen} />
          </div>
          <p className="text-xs text-emerald-100/80 leading-relaxed">{tr.test6Guide}</p>
          <div className="grid grid-cols-3 gap-2.5">
            <TapOption active={diyTests.weedIndicator === 'sedge'}     label={tr.weedSedge} onClick={() => updateTest('weedIndicator', 'sedge')} />
            <TapOption active={diyTests.weedIndicator === 'mixed'}     label={tr.weedMixed} onClick={() => updateTest('weedIndicator', 'mixed')} />
            <TapOption active={diyTests.weedIndicator === 'broadleaf'} label={tr.weedBroad} onClick={() => updateTest('weedIndicator', 'broadleaf')} />
          </div>
        </section>
      </div>

      {/* ── Customized ₹0 Remedies & Crop Fit ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="dark-card rounded-3xl p-6 space-y-3">
          <h3 className="font-bold text-lg text-white flex items-center gap-2">
            <Droplets size={18} className="text-sky-400" /> {tr.prescribedRemedies}
          </h3>
          {soilReport.remedies.map(r => {
            const title = tr[r.titleKey] || r.id;
            const desc  = tr[r.descKey] || r.keyChemical;
            return (
              <div key={r.id} className="bg-[#061811]/85 border border-emerald-500/20 rounded-2xl p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-sm text-amber-300">{title}</p>
                  <AudioButton text={`${title}. ${desc}. ${r.dosage}`} lang={lang} label={ui.listen} />
                </div>
                <p className="text-xs text-emerald-100/85 leading-relaxed">{desc}</p>
                <p className="text-[11px] text-emerald-300 font-semibold">📏 {r.dosage} · ⏰ {r.timing} · 💰 {r.cost}</p>
              </div>
            );
          })}
        </section>

        <section className="dark-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <Leaf size={18} className="text-emerald-400" /> {ui.cropRecTitle}
            </h3>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
              {crops.stateName}
            </span>
          </div>

          {/* Season Filter Pills */}
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Kharif', 'Rabi', 'Zaid'].map(s => (
              <button
                key={s}
                type="button"
                onClick={() => setSeason(s)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  season === s
                    ? 'bg-amber-400 text-[#071A12]'
                    : 'bg-white/10 text-emerald-100 hover:bg-white/20'
                }`}
              >
                {s === 'All' ? 'All Seasons' : s}
              </button>
            ))}
          </div>

          <div>
            <p className="text-xs font-bold text-emerald-300 mb-2">{ui.primaryCrops}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {crops.primary.map(c => (
                <div key={c.id} className="bg-emerald-500/15 border border-emerald-400/30 rounded-xl p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold text-white">🌱 {c.name}</span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-400 text-[#042F2E]">
                      {c.matchPct}% Match
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-200/80">
                    {c.season} · Est: {c.yieldPerAcre} {c.nitrogenFixer ? '· 🌿 N-Fixer' : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {crops.secondary.length > 0 && (
            <div>
              <p className="text-xs font-bold text-amber-300 mb-2">{ui.secondaryCrops}</p>
              <div className="flex flex-wrap gap-2">
                {crops.secondary.map(c => (
                  <span key={c.id} className="bg-amber-500/10 border border-amber-400/25 rounded-lg px-3 py-1.5 text-xs font-semibold text-amber-100">
                    {c.name} ({c.matchPct}%)
                  </span>
                ))}
              </div>
            </div>
          )}

          {crops.avoid.length > 0 && (
            <div>
              <p className="text-xs font-bold text-rose-300 mb-1.5">{ui.avoidCrops}</p>
              <div className="space-y-1.5">
                {crops.avoid.map(c => (
                  <p key={c.id} className="text-xs text-rose-200/90 bg-rose-500/10 border border-rose-400/20 rounded-lg px-3 py-1.5">
                    ✕ <strong>{c.name}</strong> — {c.avoidReason || `Low suitability (${c.matchPct}%)`}
                  </p>
                ))}
              </div>
            </div>
          )}

          <div className="bg-amber-500/10 border border-amber-400/25 rounded-2xl p-4">
            <p className="text-xs font-bold text-amber-300 mb-1">{ui.seasonTip}</p>
            <p className="text-xs text-amber-100 leading-relaxed">{crops.seasonTip}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
