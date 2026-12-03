import React, { useState, useEffect, useMemo } from 'react';
import {
  Sprout, Wifi, WifiOff, Download, LayoutDashboard,
  FlaskConical, Calculator, Grid, BookOpen, Home
} from 'lucide-react';
import OverviewLandingPage from './components/OverviewLandingPage';
import HomeDashboardPage from './components/HomeDashboardPage';
import SoilLabPage from './components/SoilLabPage';
import FormulatorPage from './components/FormulatorPage';
import CompanionDesignerPage from './components/CompanionDesignerPage';
import WisdomPage from './components/WisdomPage';
import { translations } from './data/translations';
import { uiTranslations } from './data/uiTranslations';
import { evaluateSoilHealth } from './engine/soilLogic';

const lsGet = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const lsSet = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};

const DEFAULT_PROFILE = {
  farmerName: 'Kisan Mitr',
  stateCode: 'MH',
  stateName: 'Maharashtra',
  district: 'Nashik',
  soilType: 'black_cotton',
  landAcres: 2,
  crop: 'wheat',
  temp: 28,
  cropDay: 14,
  locationVerified: true,
  verifiedLabel: 'Nashik, Maharashtra',
};

const DEFAULT_DIY = {
  texture: 'clay',
  ph: 'alkaline',
  organicMatter: 'medium',
  waterAbsorption: 'moderate',
  salinity: 'none',
  weedIndicator: 'mixed',
};

export default function App() {
  const [booting, setBooting] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setBooting(false), 1200);
    return () => clearTimeout(id);
  }, []);

  const [lang, setLang] = useState(() => lsGet('parampara_lang', 'hi'));
  useEffect(() => lsSet('parampara_lang', lang), [lang]);

  const [activePage, setActivePage] = useState(() => lsGet('parampara_page_v3', 'landing'));
  useEffect(() => lsSet('parampara_page_v3', activePage), [activePage]);

  const [farmProfile, setFarmProfile] = useState(() => lsGet('parampara_profile_v2', DEFAULT_PROFILE));
  useEffect(() => lsSet('parampara_profile_v2', farmProfile), [farmProfile]);

  const [diyTests, setDiyTests] = useState(() => lsGet('parampara_diy_v2', DEFAULT_DIY));
  useEffect(() => lsSet('parampara_diy_v2', diyTests), [diyTests]);

  const [activeBatches, setActiveBatches] = useState(() => lsGet('parampara_batches', []));
  useEffect(() => lsSet('parampara_batches', activeBatches), [activeBatches]);

  const [completedTasks, setCompletedTasks] = useState(() => lsGet('parampara_tasks_done', {}));
  useEffect(() => lsSet('parampara_tasks_done', completedTasks), [completedTasks]);

  const [lastCropScan, setLastCropScan] = useState(() => lsGet('parampara_last_scan', null));
  useEffect(() => lsSet('parampara_last_scan', lastCropScan), [lastCropScan]);

  const soilReport = useMemo(() => evaluateSoilHealth(diyTests), [diyTests]);

  const handleStartBatch = (name) => {
    const newBatch = { id: Date.now().toString(), name, startedAt: Date.now() };
    setActiveBatches(prev => [newBatch, ...prev.slice(0, 3)]);
    setActivePage('home');
    window.scrollTo(0, 0);
  };

  const handleClearBatch = (id) => {
    setActiveBatches(prev => prev.filter(b => b.id !== id));
  };

  const handleToggleTask = (id) => {
    setCompletedTasks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const navigateTo = (page) => {
    setActivePage(page);
    window.scrollTo(0, 0);
  };

  const [installPrompt, setInstallPrompt] = useState(null);
  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);
  const handleInstall = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then(() => setInstallPrompt(null));
  };

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on  = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online',  on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  const tr = translations[lang] || translations.en;
  const ui = uiTranslations[lang] || uiTranslations.en;

  const NAV_ITEMS = [
    { id: 'landing',    label: tr.navOverview,   icon: Home },
    { id: 'home',       label: tr.navDash,       icon: LayoutDashboard },
    { id: 'soil',       label: tr.navSoilLab,    icon: FlaskConical },
    { id: 'formulator', label: tr.navFormulator, icon: Calculator },
    { id: 'companion',  label: tr.navCompanion,  icon: Grid },
    { id: 'wisdom',     label: tr.navWisdom,     icon: BookOpen },
  ];

  if (booting) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[#071A12]">
        <div className="w-20 h-20 rounded-3xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mb-5 animate-pulse shadow-2xl shadow-emerald-900/50">
          <Sprout size={42} className="text-emerald-300" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Parampara-Lab</h1>
        <p className="text-xs sm:text-sm font-bold text-amber-300 tracking-widest uppercase mt-2 max-w-md">
          {ui.tagline}
        </p>
        <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden mt-6">
          <div className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 animate-[shimmer_1.1s_ease-in-out_infinite] w-3/4 rounded-full" />
        </div>
        <p className="text-[11px] text-emerald-300/70 mt-3">RSBVP 2026 · Loading Indigenous Agro-Lab...</p>
      </div>
    );
  }

  const showNav = activePage !== 'landing';

  return (
    <div className={`min-h-screen flex flex-col text-[#ECFDF5] ${showNav ? 'pb-20 md:pb-0' : ''}`}>
      {/* ── Sticky Header + Desktop 5-Page Nav ───────────────────────────── */}
      <header className="sticky top-0 z-50 bg-[#071A12]/95 backdrop-blur-md text-white border-b border-emerald-500/25 shadow-xl">
        <div className="bg-gradient-to-r from-[#B45309] via-[#D97706] to-[#B45309] text-white text-center py-1.5 px-4">
          <p className="text-[11px] sm:text-xs font-black tracking-widest uppercase leading-tight">
            {ui.tagline}
          </p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-3 flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={() => navigateTo('landing')} className="flex items-center gap-3 text-left cursor-pointer">
            <div className="w-10 h-10 bg-emerald-500/20 border border-emerald-400/35 rounded-xl flex items-center justify-center">
              <Sprout size={22} className="text-emerald-300" />
            </div>
            <div>
              <h1 className="font-black text-lg tracking-tight leading-none text-white">Parampara-Lab</h1>
              <p className="text-emerald-300/80 text-[11px] font-medium leading-none mt-1">{ui.subtheme}</p>
            </div>
          </button>

          {/* Desktop Navigation Pills (Hidden on Landing Page) */}
          {showNav && (
            <nav className="hidden md:flex items-center gap-1.5 bg-[#061811]/90 p-1.5 rounded-2xl border border-emerald-500/20">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigateTo(id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    activePage === id
                      ? 'bg-emerald-400 text-[#042F2E] shadow'
                      : 'text-emerald-100/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon size={15} />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          )}

          {/* Status + Google Translate + Language Switcher */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 border ${
              isOnline
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                : 'bg-rose-500/15 text-rose-300 border-rose-400/30'
            }`}>
              {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
              {isOnline ? ui.live : ui.offline}
            </span>

            {installPrompt && (
              <button onClick={handleInstall}
                className="text-[11px] font-bold bg-[#D97706] hover:bg-[#B45309] text-white px-3 py-1 rounded-full flex items-center gap-1 cursor-pointer">
                <Download size={12} /> {ui.install}
              </button>
            )}

            <div id="google_translate_element" className="shrink-0" title="Google Translate" />

            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              aria-label="Select Language"
              className="bg-emerald-500/20 text-emerald-100 text-xs font-bold rounded-lg px-2.5 py-1.5 border border-emerald-400/35 cursor-pointer focus:outline-none"
            >
              <option value="hi" className="bg-[#071A12] text-white">हिन्दी (HI)</option>
              <option value="mr" className="bg-[#071A12] text-white">मराठी (MR)</option>
              <option value="gu" className="bg-[#071A12] text-white">ગુજરાતી (GU)</option>
              <option value="en" className="bg-[#071A12] text-white">English (EN)</option>
            </select>
          </div>
        </div>
      </header>

      {/* ── Active Page View ─────────────────────────────────────────────── */}
      <main className="flex-1 w-full tab-content-enter" key={activePage}>
        {activePage === 'landing' && (
          <OverviewLandingPage lang={lang} onNavigate={navigateTo} />
        )}
        {activePage === 'home' && (
          <HomeDashboardPage
            lang={lang}
            farmProfile={farmProfile}
            setFarmProfile={setFarmProfile}
            soilReport={soilReport}
            diyTests={diyTests}
            lastCropScan={lastCropScan}
            activeBatches={activeBatches}
            onStartBatch={handleStartBatch}
            onClearBatch={handleClearBatch}
            completedTasks={completedTasks}
            onToggleTask={handleToggleTask}
            onNavigate={navigateTo}
          />
        )}
        {activePage === 'soil' && (
          <SoilLabPage
            lang={lang}
            diyTests={diyTests}
            setDiyTests={setDiyTests}
            soilReport={soilReport}
            farmProfile={farmProfile}
          />
        )}
        {activePage === 'formulator' && (
          <FormulatorPage
            lang={lang}
            farmProfile={farmProfile}
            setFarmProfile={setFarmProfile}
            soilReport={soilReport}
            onStartBatch={handleStartBatch}
            onScanComplete={setLastCropScan}
          />
        )}
        {activePage === 'companion' && (
          <CompanionDesignerPage lang={lang} farmProfile={farmProfile} />
        )}
        {activePage === 'wisdom' && (
          <WisdomPage
            lang={lang}
            farmProfile={farmProfile}
            setFarmProfile={setFarmProfile}
            soilReport={soilReport}
          />
        )}
      </main>

      {/* ── Mobile Bottom Navigation Bar (Hidden on Landing Page) ────────── */}
      {showNav && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-[#071A12]/95 backdrop-blur-md border-t border-emerald-500/25 grid grid-cols-6">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigateTo(id)}
                className={`py-2.5 px-1 flex flex-col items-center justify-center gap-1 text-[10px] font-bold cursor-pointer ${
                  active ? 'text-amber-400 bg-emerald-500/15' : 'text-emerald-200/70'
                }`}
              >
                <Icon size={18} />
                <span className="truncate max-w-full">{label}</span>
              </button>
            );
          })}
        </nav>
      )}

      <footer className="text-center py-6 px-4 text-xs text-emerald-300/60 border-t border-emerald-500/20 bg-[#06150E]/80 mt-8">
        <p className="font-bold text-emerald-300">Parampara-Lab 🌿</p>
        <p className="mt-1">{ui.footerSub}</p>
        <p className="mt-0.5">{ui.footerNote}</p>
      </footer>
    </div>
  );
}
