import React, { useState, useEffect } from 'react';
import {
  MapPin, Navigation, CheckCircle2, AlertTriangle, Clock, Sprout,
  Check, FlaskConical, ArrowRight, ShieldCheck, Search
} from 'lucide-react';
import AudioButton from './AudioButton';
import { SoilTypeIllustration } from './FarmIllustrations';
import { FermentingPotSvg } from './SoilVisuals';
import { indianStates, soilProfiles } from '../data/indiaData';
import { translations } from '../data/translations';
import { uiTranslations } from '../data/uiTranslations';
import {
  validateGpsLocation,
  validateManualLocation,
  getGoogleMapEmbedUrl,
  reverseGeocodeIndia,
  searchIndiaPlaces,
} from '../engine/locationValidator';
import { generateSmartTasks, recommendCrops } from '../engine/soilLogic';
import { computeFermentationHours } from '../engine/bioMath';

export default function HomeDashboardPage({
  lang,
  farmProfile,
  setFarmProfile,
  soilReport,
  diyTests = {},
  lastCropScan = null,
  activeBatches,
  onStartBatch,
  onClearBatch,
  completedTasks,
  onToggleTask,
  onNavigate,
}) {
  const tr = translations[lang] || translations.en;
  const ui = uiTranslations[lang] || uiTranslations.en;

  const [gpsStatus, setGpsStatus] = useState('idle'); // 'idle' | 'loading' | 'verified' | 'fallback'
  const [gpsMessage, setGpsMessage] = useState('');
  const [stateCode, setStateCode] = useState(farmProfile.stateCode || 'MH');
  const [district, setDistrict] = useState(farmProfile.district || 'Nashik');
  const [placeQuery, setPlaceQuery] = useState('');
  const [placeResults, setPlaceResults] = useState([]);
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [locError, setLocError] = useState('');
  const [cropDay, setCropDay] = useState(farmProfile.cropDay ?? 14);
  const [now, setNow] = useState(Date.now());

  const handlePlaceSearch = async () => {
    if (placeQuery.trim().length < 3) return;
    setSearchingPlace(true);
    const results = await searchIndiaPlaces(placeQuery);
    setPlaceResults(results);
    setSearchingPlace(false);
  };

  const handleSelectPlace = (item) => {
    const chosenState = item.stateObj || indianStates.find(s => s.code === stateCode) || indianStates[0];
    const chosenDist = item.district || district;
    const gpsCheck = validateGpsLocation(item.lat, item.lon);
    setStateCode(chosenState.code);
    setDistrict(chosenDist);
    setPlaceResults([]);
    setPlaceQuery('');
    setGpsStatus('verified');
    setGpsMessage(`${chosenDist}, ${chosenState.name} (${item.lat}°N, ${item.lon}°E)`);
    setFarmProfile(prev => ({
      ...prev,
      lat: item.lat,
      lon: item.lon,
      stateCode: chosenState.code,
      stateName: chosenState.name,
      district: chosenDist,
      locationVerified: true,
      verifiedLabel: `${chosenDist}, ${chosenState.name}`,
      soilType: gpsCheck.valid ? gpsCheck.baselineSoilId : (chosenState.soils[0] || 'alluvial_loam'),
    }));
  };

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const soilObj = soilProfiles[farmProfile.soilType] || soilProfiles.black_cotton;
  const readyHours = computeFermentationHours(farmProfile.temp || 28);
  const smartTasks = generateSmartTasks(soilReport, cropDay);
  const cropRecs = recommendCrops({
    soilType: farmProfile.soilType,
    stateCode: farmProfile.stateCode,
    diyTests,
  });
  const doneCount = smartTasks.filter(t => completedTasks[t.id]).length;
  const progressPct = smartTasks.length ? Math.round((doneCount / smartTasks.length) * 100) : 0;

  const handleGpsDetect = () => {
    if (!navigator.geolocation) {
      setGpsStatus('fallback');
      setGpsMessage(tr.gpsFallbackMsg);
      return;
    }
    setGpsStatus('loading');
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const res = validateGpsLocation(latitude, longitude);
        if (res.valid) {
          const rev = await reverseGeocodeIndia(latitude, longitude);
          const resolvedState = rev?.stateObj;
          const resolvedDist = rev?.district || farmProfile.district;
          if (resolvedState) setStateCode(resolvedState.code);
          if (resolvedDist) setDistrict(resolvedDist);

          const label = resolvedState && resolvedDist
            ? `${resolvedDist}, ${resolvedState.name}`
            : res.regionLabel;

          setGpsStatus('verified');
          setGpsMessage(`${label} (${res.lat}°N, ${res.lon}°E)`);
          setFarmProfile(prev => ({
            ...prev,
            lat: res.lat,
            lon: res.lon,
            stateCode: resolvedState ? resolvedState.code : prev.stateCode,
            stateName: resolvedState ? resolvedState.name : prev.stateName,
            district: resolvedDist || prev.district,
            locationVerified: true,
            verifiedLabel: label,
            soilType: res.baselineSoilId,
          }));
        } else {
          setGpsStatus('fallback');
          setGpsMessage(tr.gpsFallbackMsg);
        }
      },
      () => {
        setGpsStatus('fallback');
        setGpsMessage(tr.gpsFallbackMsg);
      },
      { timeout: 6000 }
    );
  };

  const handleManualVerify = (e) => {
    e.preventDefault();
    const res = validateManualLocation(stateCode, district);
    if (!res.valid) {
      setLocError(tr[res.errorKey] || ui[res.errorKey] || 'Invalid location');
      return;
    }
    setLocError('');
    setGpsStatus('verified');
    setGpsMessage(`${res.district}, ${res.stateObj.name} (${res.zone})`);
    setFarmProfile(prev => ({
      ...prev,
      lat: null,
      lon: null,
      stateCode: res.stateObj.code,
      stateName: res.stateObj.name,
      district: res.district,
      locationVerified: true,
      verifiedLabel: `${res.district}, ${res.stateObj.name}`,
      soilType: res.baselineSoilId,
    }));
  };

  const dashVoice = `${tr.dashTitle}. ${tr.vitalityScore}: ${soilReport.score} / 100. ${smartTasks.length} ${tr.smartTasksTitle}.`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      {/* ── Top Command Header ───────────────────────────────────────────── */}
      <div className="dark-card rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="flex items-center gap-4">
          <SoilTypeIllustration type={farmProfile.soilType} className="w-24 h-16 rounded-xl shrink-0 hidden sm:block" />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-2xl font-black text-white">
                {ui.namaste}, {farmProfile.farmerName || 'Kisan Mitr'}! 🙏
              </h2>
              <input
                type="text"
                value={farmProfile.farmerName || ''}
                onChange={e => setFarmProfile(prev => ({ ...prev, farmerName: e.target.value }))}
                placeholder="Your name..."
                className="bg-white/10 border border-emerald-400/30 rounded-lg px-2.5 py-1 text-xs text-white placeholder:text-emerald-200/50 w-32 focus:outline-none focus:border-amber-400"
              />
              {farmProfile.locationVerified && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/35">
                  <ShieldCheck size={12} /> {tr.locVerifiedBadge}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-emerald-200/80 mt-1">{tr.dashSub}</p>
            <p className="text-xs text-amber-300 font-semibold mt-1">
              📍 {farmProfile.verifiedLabel || `${farmProfile.district}, ${farmProfile.stateName}`} · {soilObj.name} · {farmProfile.landAcres} {ui.acresUnit}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <AudioButton text={dashVoice} lang={lang} label={ui.listen} />
          <button
            type="button"
            onClick={() => onNavigate('soil')}
            className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/35 font-bold text-xs px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer"
          >
            <FlaskConical size={14} /> {tr.vitalityScore}: {soilReport.score}/100 <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* ── Personalized Solutions Summary Strip ─────────────────────────── */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* 1. Prescribed Soil Remedies */}
        <div className="dark-card rounded-3xl p-5 space-y-3 border border-emerald-400/30">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-amber-300 uppercase tracking-wider">🧪 Your Soil Solutions</h3>
            <button type="button" onClick={() => onNavigate('soil')} className="text-[11px] text-emerald-300 hover:underline cursor-pointer">
              Edit Lab →
            </button>
          </div>
          <div className="space-y-2">
            {soilReport.remedies.slice(0, 2).map(r => (
              <div key={r.id} className="bg-[#061811]/85 border border-emerald-500/20 rounded-xl p-3">
                <p className="text-xs font-bold text-white">{tr[r.titleKey] || r.id}</p>
                <p className="text-[11px] text-emerald-200/80 mt-0.5">{r.dosage}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Top Recommended Crops */}
        <div className="dark-card rounded-3xl p-5 space-y-3 border border-emerald-400/30">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-emerald-300 uppercase tracking-wider">🌱 Best Crops For You</h3>
            <button type="button" onClick={() => onNavigate('soil')} className="text-[11px] text-amber-300 hover:underline cursor-pointer">
              All Crops →
            </button>
          </div>
          <div className="space-y-2">
            {cropRecs.primary.slice(0, 3).map(c => (
              <div key={c.id} className="bg-[#061811]/85 border border-emerald-500/20 rounded-xl px-3 py-2 flex items-center justify-between">
                <span className="text-xs font-bold text-white">{c.name}</span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-400 text-[#042F2E]">
                  {c.matchPct}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Latest Crop Scan Solution */}
        <div className="dark-card rounded-3xl p-5 space-y-3 border border-amber-400/30">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-amber-300 uppercase tracking-wider">📷 Latest Crop Scan</h3>
            <button type="button" onClick={() => onNavigate('formulator')} className="text-[11px] text-emerald-300 hover:underline cursor-pointer">
              Scan Crop →
            </button>
          </div>
          {lastCropScan ? (
            <div className="bg-[#061811]/85 border border-emerald-500/20 rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">{lastCropScan.cropName}</span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                  lastCropScan.isHealthy ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}>
                  {lastCropScan.healthLabel}
                </span>
              </div>
              <p className="text-[11px] text-emerald-100/80 leading-snug">{lastCropScan.prescription}</p>
            </div>
          ) : (
            <div className="bg-[#061811]/85 border border-emerald-500/20 rounded-xl p-4 text-center space-y-2">
              <p className="text-xs text-emerald-200/75">No crop photo scanned yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('formulator')}
                className="bg-amber-500 hover:bg-amber-400 text-[#071A12] font-black text-xs px-3.5 py-1.5 rounded-lg cursor-pointer"
              >
                Scan Crop Photo
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ── Main 2-Column Dashboard Grid ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT (5 cols): Location Verification + Active Fermentation Batches */}
        <div className="lg:col-span-5 space-y-6">
          {/* Location Validation Card */}
          <section className="dark-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <MapPin size={18} className="text-amber-400" /> {tr.locSectionTitle}
              </h3>
              <button
                type="button"
                onClick={handleGpsDetect}
                disabled={gpsStatus === 'loading'}
                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-500 text-[#042F2E] hover:bg-emerald-400 flex items-center gap-1.5 cursor-pointer"
              >
                <Navigation size={13} />
                {gpsStatus === 'loading' ? tr.gpsDetecting : tr.gpsDetectBtn}
              </button>
            </div>

            {gpsMessage && (
              <div className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
                gpsStatus === 'verified'
                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                  : 'bg-amber-500/15 border-amber-400/35 text-amber-200'
              }`}>
                {gpsStatus === 'verified' ? <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-300" /> : <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-300" />}
                <span>{gpsMessage}</span>
              </div>
            )}

            {/* Search any Indian village, city, or pincode */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/60" />
                  <input
                    type="text"
                    value={placeQuery}
                    onChange={e => setPlaceQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handlePlaceSearch())}
                    placeholder="Search village, city, district or pincode..."
                    className="input-field pl-8 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={handlePlaceSearch}
                  disabled={searchingPlace}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#071A12] text-xs font-black cursor-pointer shrink-0"
                >
                  {searchingPlace ? '...' : 'Find'}
                </button>
              </div>

              {placeResults.length > 0 && (
                <div className="bg-[#04140D] border border-emerald-400/35 rounded-xl divide-y divide-emerald-500/15 max-h-40 overflow-y-auto">
                  {placeResults.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectPlace(item)}
                      className="w-full text-left px-3 py-2 text-xs text-emerald-100 hover:bg-emerald-500/20 cursor-pointer"
                    >
                      📍 {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleManualVerify} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-emerald-200/75 uppercase block mb-1">{ui.stateLabel}</label>
                  <select
                    value={stateCode}
                    onChange={e => setStateCode(e.target.value)}
                    className="input-field"
                  >
                    {indianStates.map(s => (
                      <option key={s.code} value={s.code}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-emerald-200/75 uppercase block mb-1">{ui.districtLabel}</label>
                  <input
                    type="text"
                    value={district}
                    onChange={e => setDistrict(e.target.value)}
                    className="input-field"
                    placeholder={ui.districtPlaceholder}
                  />
                </div>
              </div>
              {locError && <p className="text-xs text-rose-400 font-semibold">⚠ {locError}</p>}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-emerald-400/30 text-emerald-100 text-xs font-bold cursor-pointer transition-colors"
              >
                {tr.verifyLocBtn}
              </button>
            </form>

            {/* Live Embedded Google Maps Preview */}
            {navigator.onLine && (
              <div className="rounded-2xl overflow-hidden border border-emerald-500/30 bg-[#04140D]">
                <iframe
                  title="Farm Location Google Map"
                  src={getGoogleMapEmbedUrl({
                    lat: farmProfile.lat,
                    lon: farmProfile.lon,
                    district: farmProfile.district,
                    stateName: farmProfile.stateName,
                  })}
                  className="w-full h-44 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </section>

          {/* Active Fermentation Batches Widget */}
          <section className="dark-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Clock size={18} className="text-amber-400" /> {tr.activeBatchesTitle}
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('formulator')}
                className="text-xs font-bold text-amber-300 hover:underline cursor-pointer"
              >
                + {tr.navFormulator}
              </button>
            </div>

            {activeBatches.length === 0 ? (
              <div className="bg-[#061811]/80 border border-emerald-500/20 rounded-2xl p-4 text-center space-y-3">
                <FermentingPotSvg className="w-16 h-16 mx-auto" />
                <p className="text-xs text-emerald-200/75">{tr.noActiveBatches}</p>
                <button
                  type="button"
                  onClick={() => onStartBatch('Jeevamrut Batch #1')}
                  className="bg-amber-500 hover:bg-amber-400 text-[#071A12] font-bold text-xs px-4 py-2 rounded-xl cursor-pointer"
                >
                  {tr.startQuickBatch}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {activeBatches.map(batch => {
                  const elapsedHrs = (now - batch.startedAt) / 3600000;
                  const remainingHrs = Math.max(0, Math.round(readyHours - elapsedHrs));
                  const pct = Math.min(100, Math.round((elapsedHrs / readyHours) * 100));
                  return (
                    <div key={batch.id} className="bg-[#061811]/85 border border-emerald-500/25 rounded-2xl p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-white">🫙 {batch.name}</span>
                        <span className="text-xs font-black text-amber-300">
                          {remainingHrs === 0 ? ui.batchReadyMsg : `${tr.readyInShort} ${remainingHrs} ${ui.hrs}`}
                        </span>
                      </div>
                      <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-emerald-300/75">
                        <span>🔄 {tr.stirReminder}</span>
                        <button
                          type="button"
                          onClick={() => onClearBatch(batch.id)}
                          className="text-rose-300 hover:underline cursor-pointer"
                        >
                          {ui.clearTimerBtn}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT (7 cols): Smart "What to Do Next" Task Tracker */}
        <div className="lg:col-span-7 dark-card rounded-3xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                <Sprout size={20} className="text-emerald-400" /> {tr.smartTasksTitle}
              </h3>
              <p className="text-xs text-emerald-200/70 mt-0.5">
                {tr.farmProgress}: {doneCount}/{smartTasks.length} ({progressPct}%)
              </p>
            </div>
            <div className="flex items-center gap-3 bg-[#061811]/80 px-3.5 py-2 rounded-xl border border-emerald-500/20">
              <span className="text-xs font-bold text-emerald-200">{tr.cropDayLabel}:</span>
              <input
                type="range" min="0" max="60" step="1" value={cropDay}
                onChange={e => {
                  const d = Number(e.target.value);
                  setCropDay(d);
                  setFarmProfile(prev => ({ ...prev, cropDay: d }));
                }}
                className="w-24 accent-[#F59E0B] cursor-pointer"
              />
              <span className="text-sm font-black text-amber-400 w-8 text-right">D{cropDay}</span>
            </div>
          </div>

          {/* Season Progress Bar */}
          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all duration-300" style={{ width: `${progressPct}%` }} />
          </div>

          {/* Dynamic Task Cards */}
          <div className="space-y-3">
            {smartTasks.map(task => {
              const isDone = Boolean(completedTasks[task.id]);
              const title = tr[task.titleKey] || task.input;
              const desc  = tr[task.descKey] || '';
              return (
                <div
                  key={task.id}
                  className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                    isDone
                      ? 'bg-emerald-500/10 border-emerald-500/30 opacity-75'
                      : task.isDueNow
                        ? 'bg-[#061811]/90 border-amber-400/45 shadow-md'
                        : 'bg-[#061811]/70 border-emerald-500/20'
                  }`}
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                        task.isDueNow ? 'bg-amber-400 text-[#071A12]' : 'bg-white/10 text-emerald-200'
                      }`}>
                        Day {task.day}
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-300">{task.input}</span>
                    </div>
                    <p className={`font-bold text-sm ${isDone ? 'line-through text-emerald-300/60' : 'text-white'}`}>
                      {title}
                    </p>
                    <p className="text-xs text-emerald-100/75 leading-relaxed">{desc}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <AudioButton text={`${title}. ${desc}`} lang={lang} label={ui.listen} />
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                        isDone
                          ? 'bg-emerald-500 text-[#042F2E]'
                          : 'bg-white/10 hover:bg-emerald-500/25 text-white border border-emerald-400/30'
                      }`}
                    >
                      <Check size={14} />
                      {isDone ? tr.doneLabel : tr.markDone}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
