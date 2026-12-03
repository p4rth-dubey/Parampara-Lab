import React, { useState } from 'react';
import {
  MapPin, Sprout, ChevronRight, Globe, Sparkles,
  Search, Leaf, Sun, Droplets, Mountain
} from 'lucide-react';
import { indianStates, soilProfiles } from '../data/indiaData';
import { uiTranslations } from '../data/uiTranslations';
import { SoilTypeIllustration } from './FarmIllustrations';
import { SqueezeRibbonSvg, GlassJarSvg } from './SoilVisuals';
import AudioButton from './AudioButton';

const LANG_OPTIONS = [
  { code: 'hi', label: 'हिन्दी' },
  { code: 'mr', label: 'मराठी' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'en', label: 'English' },
];

const soilList = Object.values(soilProfiles);

export default function LandingPage({ onSubmit, lang, setLang }) {
  const t = uiTranslations[lang] || uiTranslations.en;
  const [form, setForm] = useState({
    farmerName: '',
    state: '',
    district: '',
    village: '',
    soilType: '',
    landAcres: 1,
    farmingExperience: '',
  });
  const [errors, setErrors] = useState({});
  const [stateSearch, setStateSearch] = useState('');
  const [showSoilTest, setShowSoilTest] = useState(false);

  const filteredStates = indianStates.filter(s =>
    s.name.toLowerCase().includes(stateSearch.toLowerCase())
  );

  const handleChange = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    setErrors(e => ({ ...e, [key]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.state)    e.state    = t.errState;
    if (!form.soilType) e.soilType = t.errSoil;
    if (!form.district.trim()) e.district = t.errDistrict;
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const stateObj = indianStates.find(s => s.code === form.state);
    const soilObj  = soilProfiles[form.soilType];
    onSubmit({ ...form, stateObj, soilObj });
  };

  const selectedState = indianStates.find(s => s.code === form.state);
  const heroVoiceText = `${t.heroTitle1} ${t.heroTitle2} ${t.heroDesc}`;

  return (
    <div className="w-full">
      {/* ═══ FULL-WIDTH HERO BANNER ═══════════════════════════════════════════ */}
      <div className="relative overflow-hidden border-b border-emerald-500/20 bg-gradient-to-br from-[#062217]/95 via-[#0B3323]/90 to-[#062217]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            {/* Left hero copy */}
            <div className="max-w-3xl space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 bg-amber-500/15 border border-amber-400/35 rounded-full px-4 py-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span className="text-amber-200 text-xs font-bold tracking-wider uppercase">
                    {t.heroBadge}
                  </span>
                </div>
                <AudioButton text={heroVoiceText} lang={lang} label={t.listen} />
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
                {t.heroTitle1}{' '}
                <span className="text-amber-300">{t.heroTitle2}</span>
              </h2>

              <p className="text-emerald-100/80 text-sm sm:text-base leading-relaxed">
                {t.heroDesc}
              </p>

              {/* Language quick pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {LANG_OPTIONS.map(({ code, label }) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                      lang === code
                        ? 'bg-emerald-400 text-[#042F2E] shadow-lg shadow-emerald-500/20'
                        : 'bg-white/10 text-emerald-100 hover:bg-white/20 border border-emerald-500/25'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right quick stats grid */}
            <div className="grid grid-cols-2 gap-3 lg:w-[380px] shrink-0">
              {[
                { icon: <Leaf className="w-5 h-5" />,     label: `4 ${t.stat3}`,  sub: 'Jeevamrut, Kunapajala' },
                { icon: <MapPin className="w-5 h-5" />,   label: `36 ${t.stat1}`, sub: 'All India' },
                { icon: <Sun className="w-5 h-5" />,      label: `5 ${t.sec3Title.replace(' *', '')}`, sub: 'Visual Guide' },
                { icon: <Droplets className="w-5 h-5" />, label: t.stat4,         sub: `${t.stat2}: ₹0` },
              ].map(({ icon, label, sub }) => (
                <div key={label} className="dark-card rounded-2xl p-4">
                  <div className="text-amber-300 mb-1.5">{icon}</div>
                  <div className="text-white font-bold text-sm">{label}</div>
                  <div className="text-emerald-300/70 text-xs mt-0.5">{sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ═══ FULL-WIDTH 2-COLUMN FORM WORKSPACE ═══════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <div className="mb-6">
          <h3 className="text-2xl font-black text-white">{t.formTitle} 🌾</h3>
          <p className="text-sm text-emerald-200/70 mt-1">{t.formSub}</p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* ── LEFT COLUMN (5 cols): Identity + Location ─────────────────── */}
          <div className="lg:col-span-5 space-y-6">
            {/* Section 1: Farmer Identity */}
            <div className="dark-card rounded-3xl p-6 space-y-4">
              <SectionHeader number="1" title={t.sec1Title} icon={<Sprout className="w-4 h-4" />} />
              <div className="space-y-4">
                <FormField label={t.farmerNameLabel}>
                  <input
                    type="text"
                    value={form.farmerName}
                    onChange={e => handleChange('farmerName', e.target.value)}
                    placeholder={t.farmerNamePlaceholder}
                    className="input-field"
                  />
                </FormField>

                <FormField label={t.expLabel}>
                  <select
                    value={form.farmingExperience}
                    onChange={e => handleChange('farmingExperience', e.target.value)}
                    className="input-field"
                  >
                    <option value="">{t.expSelect}</option>
                    <option value="beginner">{t.exp1}</option>
                    <option value="moderate">{t.exp2}</option>
                    <option value="experienced">{t.exp3}</option>
                    <option value="veteran">{t.exp4}</option>
                  </select>
                </FormField>
              </div>
            </div>

            {/* Section 2: Location */}
            <div className="dark-card rounded-3xl p-6 space-y-4">
              <SectionHeader number="2" title={t.sec2Title} icon={<MapPin className="w-4 h-4" />} />

              <FormField label={t.stateLabel} error={errors.state}>
                <div className="space-y-2.5">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-300/60" />
                    <input
                      type="text"
                      value={stateSearch}
                      onChange={e => setStateSearch(e.target.value)}
                      placeholder={t.stateSearchPlaceholder}
                      className="input-field pl-9"
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                    {filteredStates.map(state => (
                      <div
                        key={state.code}
                        onClick={() => { handleChange('state', state.code); setStateSearch(''); }}
                        className={`p-2.5 rounded-xl border cursor-pointer select-none text-xs font-semibold transition-all ${
                          form.state === state.code
                            ? 'border-emerald-400 bg-emerald-500/25 text-white shadow-sm'
                            : 'border-emerald-500/20 hover:border-emerald-400/50 text-emerald-100/80 bg-[#061811]/70'
                        }`}
                      >
                        {state.name}
                      </div>
                    ))}
                  </div>
                </div>
                {selectedState && (
                  <div className="mt-2 p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-xs text-emerald-200">
                    <span className="font-bold text-white">{selectedState.name}</span> · {selectedState.zone}
                  </div>
                )}
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label={t.districtLabel} error={errors.district}>
                  <input
                    type="text"
                    value={form.district}
                    onChange={e => handleChange('district', e.target.value)}
                    placeholder={t.districtPlaceholder}
                    className="input-field"
                  />
                </FormField>

                <FormField label={t.villageLabel}>
                  <input
                    type="text"
                    value={form.village}
                    onChange={e => handleChange('village', e.target.value)}
                    placeholder={t.villagePlaceholder}
                    className="input-field"
                  />
                </FormField>
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN (7 cols): Soil Pictures + Land Size + CTA ────── */}
          <div className="lg:col-span-7 space-y-6">
            {/* Section 3: Soil Type with Visual Pictures */}
            <div className="dark-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <SectionHeader number="3" title={t.sec3Title} icon={<Mountain className="w-4 h-4" />} />
                <button
                  type="button"
                  onClick={() => setShowSoilTest(s => !s)}
                  className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/35 hover:bg-amber-500/25 cursor-pointer transition-colors"
                >
                  {t.howToTestBtn}
                </button>
              </div>

              {showSoilTest && (
                <div className="bg-[#061811]/90 border border-amber-400/30 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <p className="text-sm font-bold text-amber-300">{t.soilTypeTestTitle}</p>
                    <AudioButton text={`${t.soilTypeTestTitle}. ${t.soilTypeTestSteps}`} lang={lang} label={t.listen} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-white/5 rounded-xl p-2"><SqueezeRibbonSvg className="w-full h-24" /></div>
                    <div className="bg-white/5 rounded-xl p-2"><GlassJarSvg className="w-full h-24" /></div>
                  </div>
                  <p className="text-xs text-emerald-100/90 leading-relaxed">{t.soilTypeTestSteps}</p>
                </div>
              )}

              {errors.soilType && (
                <p className="text-xs text-rose-400 font-semibold">⚠ {errors.soilType}</p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {soilList.map(soil => {
                  const isSelected = form.soilType === soil.id;
                  return (
                    <div
                      key={soil.id}
                      onClick={() => handleChange('soilType', soil.id)}
                      className={`relative rounded-2xl border-2 p-3 cursor-pointer select-none transition-all ${
                        isSelected
                          ? 'border-amber-400 bg-emerald-500/20 shadow-lg shadow-emerald-900/40 scale-[1.01]'
                          : 'border-emerald-500/20 hover:border-emerald-400/50 bg-[#061811]/80'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center shadow">
                          <svg className="w-3.5 h-3.5 text-[#042F2E]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                      {/* Visual Picture */}
                      <SoilTypeIllustration type={soil.id} className="w-full h-24 rounded-xl mb-2.5" />
                      <p className="font-bold text-sm text-white leading-snug">{soil.name}</p>
                      <p className="text-[11px] text-emerald-200/70 mt-1 line-clamp-2">{soil.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 4: Land Size */}
            <div className="dark-card rounded-3xl p-6 space-y-4">
              <SectionHeader number="4" title={t.sec4Title} icon={<Globe className="w-4 h-4" />} />
              <div className="bg-[#061811]/80 rounded-2xl p-5 border border-emerald-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-emerald-100">{t.sec4Title} ({t.acresUnit})</label>
                  <span className="text-3xl font-black text-amber-400">
                    {form.landAcres}
                    <span className="text-sm font-bold text-emerald-200/70 ml-1.5">{t.acresUnit}</span>
                  </span>
                </div>
                <input
                  type="range" min="0.5" max="50" step="0.5"
                  value={form.landAcres}
                  onChange={e => handleChange('landAcres', Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer accent-[#F59E0B]"
                  style={{ background: `linear-gradient(to right, #F59E0B ${(form.landAcres - 0.5)/49.5*100}%, rgba(255,255,255,0.12) ${(form.landAcres - 0.5)/49.5*100}%)` }}
                />
                <div className="flex justify-between text-[11px] text-emerald-300/60 font-bold">
                  <span>{t.smallLabel}</span>
                  <span>{t.medLabel}</span>
                  <span>{t.largeLabel}</span>
                </div>
              </div>
            </div>

            {/* Submit CTA */}
            <div>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-[#D97706] to-[#F59E0B] hover:from-[#B45309] hover:to-[#D97706] text-[#071A12] font-black text-lg px-8 py-4 rounded-2xl shadow-xl shadow-amber-900/30 transition-all active:scale-[0.99] cursor-pointer select-none"
              >
                <Sprout className="w-6 h-6" />
                {t.submitLandingBtn}
                <ChevronRight className="w-5 h-5" />
              </button>
              <p className="text-center text-xs text-emerald-300/60 mt-3">{t.privacyNote}</p>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}

/* ─── Helper Sub-components ──────────────────────────────────── */
function SectionHeader({ number, title, icon }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-amber-300 flex items-center justify-center font-black text-sm shrink-0">
        {number}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-emerald-300">{icon}</span>
        <h4 className="font-bold text-base text-white">{title}</h4>
      </div>
    </div>
  );
}

function FormField({ label, error, children }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-emerald-200/80 uppercase tracking-wider block">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-rose-400 font-semibold">⚠ {error}</p>}
    </div>
  );
}
