import React, { useState } from 'react';
import { Compass, Layers, ShieldCheck, Bug, Sprout } from 'lucide-react';
import AudioButton from './AudioButton';
import { translations } from '../data/translations';
import { uiTranslations } from '../data/uiTranslations';

const CROP_BLUEPRINTS = {
  cotton: {
    label: 'Cotton (कपास)',
    spacing: '90 cm × 45 cm',
    ratio: '10 Rows Cotton : 2 Strips Marigold/Coriander',
    borderSeed: '250 g Marigold + 500 g Castor / acre',
    trapSeed: '1.5 kg Coriander / acre',
    pestsControlled: 'Bollworm (Helicoverpa), Whitefly, Aphids',
  },
  wheat: {
    label: 'Wheat (गेहूं)',
    spacing: '22.5 cm Row-to-Row',
    ratio: '12 Rows Wheat : 2 Rows Mustard + Coriander',
    borderSeed: '200 g Marigold / acre',
    trapSeed: '1 kg Mustard + 1 kg Coriander / acre',
    pestsControlled: 'Wheat Aphids, Armyworm, Termites',
  },
  tomato: {
    label: 'Tomato (टमाटर)',
    spacing: '75 cm × 60 cm',
    ratio: '8 Rows Tomato : 2 Rows Marigold + Coriander',
    borderSeed: '300 g African Marigold / acre',
    trapSeed: '1.5 kg Coriander / acre',
    pestsControlled: 'Root-Knot Nematode, Fruit Borer, Thrips',
  },
  soybean: {
    label: 'Soybean (सोयाबीन)',
    spacing: '45 cm × 10 cm',
    ratio: '10 Rows Soybean : 2 Rows Maize/Mustard',
    borderSeed: '250 g Marigold / acre',
    trapSeed: '1.2 kg Mustard + Coriander / acre',
    pestsControlled: 'Girdle Beetle, Spodoptera, Pod Borer',
  },
  rice: {
    label: 'Rice / Paddy (धान)',
    spacing: '20 cm × 15 cm',
    ratio: 'Bund Planting: Marigold + Cowpea on Embankments',
    borderSeed: '300 g Marigold + 1 kg Cowpea on bunds',
    trapSeed: 'Bund Pollinator Strips (Coriander)',
    pestsControlled: 'Stem Borer, Brown Planthopper, Leaf Folder',
  },
};

export default function CompanionDesignerPage({ lang, farmProfile = {} }) {
  const tr = translations[lang] || translations.en;
  const ui = uiTranslations[lang] || uiTranslations.en;

  const [crop, setCrop] = useState(farmProfile.crop || 'wheat');
  const [showBorder, setShowBorder] = useState(true);
  const [showTrap, setShowTrap] = useState(true);
  const [showIrrigation, setShowIrrigation] = useState(true);
  const [activeZone, setActiveZone] = useState('all'); // 'all' | 'border' | 'trap' | 'main'

  const acres = farmProfile.landAcres || 1;
  const bp = CROP_BLUEPRINTS[crop] || CROP_BLUEPRINTS.wheat;
  const voiceText = `${tr.companionTitle}. ${bp.label}: ${bp.ratio}. ${tr.marigoldTitle}: ${tr.marigoldDesc}. ${tr.corianderTitle}: ${tr.corianderDesc}. ${tr.mustardTitle}: ${tr.mustardDesc}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      {/* ── Top Header & Crop Selector ───────────────────────────────────── */}
      <div className="dark-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-white flex items-center gap-2">
              <Compass size={24} className="text-amber-400" /> {tr.companionTitle}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-200/75 mt-1">{tr.companionSub}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <AudioButton text={voiceText} lang={lang} label={ui.listen} />
            <button
              type="button"
              onClick={() => setShowBorder(s => !s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-all ${
                showBorder ? 'bg-amber-500/20 border-amber-400 text-amber-200' : 'bg-white/5 border-white/15 text-emerald-200/50'
              }`}
            >
              <Layers size={12} className="inline mr-1" /> {tr.borderCropLabel}
            </button>
            <button
              type="button"
              onClick={() => setShowTrap(s => !s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-all ${
                showTrap ? 'bg-sky-500/20 border-sky-400 text-sky-200' : 'bg-white/5 border-white/15 text-emerald-200/50'
              }`}
            >
              <Layers size={12} className="inline mr-1" /> {tr.trapCropLabel}
            </button>
            <button
              type="button"
              onClick={() => setShowIrrigation(s => !s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-all ${
                showIrrigation ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-white/5 border-white/15 text-emerald-200/50'
              }`}
            >
              💧 Furrow Channels
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.entries(CROP_BLUEPRINTS).map(([id, item]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCrop(id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                crop === id
                  ? 'bg-emerald-400 text-[#042F2E] shadow'
                  : 'bg-white/10 text-emerald-100 hover:bg-white/20 border border-emerald-500/20'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Architectural SVG Blueprint + Agronomic Specs ─────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 dark-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-emerald-300/80 font-mono">
            <span>PLOT: {acres} ACRE(S) · {bp.label.toUpperCase()}</span>
            <span>SPACING: {bp.spacing} · N ↑</span>
          </div>

          {/* Crisp CAD-style Agricultural Plot SVG */}
          <div className="bg-[#04140D] border border-emerald-500/30 rounded-2xl p-3 overflow-hidden">
            <svg viewBox="0 0 760 400" className="w-full h-auto" role="img" aria-label="2D Field Companion Blueprint">
              <defs>
                <pattern id="fieldGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(52,211,153,0.08)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="760" height="400" rx="12" fill="url(#fieldGrid)" />

              {/* Outer Border Perimeter (Marigold Trap Barrier) */}
              {showBorder && (
                <g
                  onClick={() => setActiveZone('border')}
                  className="cursor-pointer"
                  opacity={activeZone === 'all' || activeZone === 'border' ? 1 : 0.35}
                >
                  <rect
                    x="18" y="18" width="724" height="364" rx="10"
                    fill="none" stroke="#F59E0B" strokeWidth="16" strokeDasharray="10 6" opacity="0.55"
                  />
                  <rect
                    x="18" y="18" width="724" height="364" rx="10"
                    fill="none" stroke="#FBBF24" strokeWidth="1.5"
                  />
                  <text x="380" y="22" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">
                    BORDER SHIELD: MARIGOLD (1.5m PERIMETER)
                  </text>
                </g>
              )}

              {/* Irrigation Main Channel (Top & Left) */}
              {showIrrigation && (
                <g opacity="0.85">
                  <line x1="48" y1="52" x2="712" y2="52" stroke="#38BDF8" strokeWidth="3" strokeDasharray="8 4" />
                  <text x="60" y="46" fill="#7DD3FC" fontSize="9" fontFamily="monospace">IRRIGATION CHANNEL (JEEVAMRUT DRENCH)</text>
                </g>
              )}

              {/* Crop Rows (10 horizontal rows: 8 Main Crop, 2 Intercrop Trap Strips) */}
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((rowIdx) => {
                const y = 74 + rowIdx * 29;
                const isTrapRow = showTrap && (rowIdx === 3 || rowIdx === 7);
                const isCoriander = rowIdx === 3;
                const dimmed =
                  (activeZone === 'main' && isTrapRow) ||
                  (activeZone === 'trap' && !isTrapRow) ||
                  activeZone === 'border';

                return (
                  <g
                    key={rowIdx}
                    onClick={() => setActiveZone(isTrapRow ? 'trap' : 'main')}
                    className="cursor-pointer"
                    opacity={dimmed ? 0.25 : 1}
                  >
                    {/* Furrow ridge background */}
                    <rect
                      x="52" y={y - 8} width="656" height="16" rx="4"
                      fill={isTrapRow ? (isCoriander ? 'rgba(56,189,248,0.18)' : 'rgba(250,204,21,0.18)') : 'rgba(16,185,129,0.14)'}
                      stroke={isTrapRow ? (isCoriander ? '#38BDF8' : '#FACC15') : '#10B981'}
                      strokeOpacity="0.45"
                      strokeWidth="1"
                    />
                    {/* Plant nodes along row */}
                    {Array.from({ length: 18 }).map((_, colIdx) => {
                      const cx = 74 + colIdx * 36;
                      return (
                        <circle
                          key={colIdx}
                          cx={cx}
                          cy={y}
                          r={isTrapRow ? 4.2 : 4.8}
                          fill={isTrapRow ? (isCoriander ? '#38BDF8' : '#FACC15') : '#34D399'}
                        />
                      );
                    })}
                    <text x="698" y={y + 3} textAnchor="end" fill="#ECFDF5" fontSize="8.5" fontFamily="monospace" opacity="0.85">
                      {isTrapRow ? (isCoriander ? 'CORIANDER' : 'MUSTARD') : `ROW ${rowIdx + 1}`}
                    </text>
                  </g>
                );
              })}

              {/* Compass & Scale */}
              <g transform="translate(690, 360)">
                <circle cx="0" cy="0" r="14" fill="rgba(6,24,17,0.9)" stroke="#34D399" strokeWidth="1" />
                <text x="0" y="3.5" textAnchor="middle" fill="#FBBF24" fontSize="10" fontWeight="900">N↑</text>
              </g>
            </svg>
          </div>

          {/* Interactive Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setActiveZone('all')} className="px-2.5 py-1 rounded-lg bg-white/10 text-white font-bold cursor-pointer">
                Show All
              </button>
              <span className="flex items-center gap-1.5 text-emerald-300"><span className="w-3 h-3 rounded-full bg-emerald-400 inline-block" /> {tr.mainCropLabel}</span>
              <span className="flex items-center gap-1.5 text-amber-300"><span className="w-3 h-3 rounded-full bg-amber-400 inline-block" /> {tr.borderCropLabel}</span>
              <span className="flex items-center gap-1.5 text-sky-300"><span className="w-3 h-3 rounded-full bg-sky-400 inline-block" /> Coriander</span>
              <span className="flex items-center gap-1.5 text-yellow-300"><span className="w-3 h-3 rounded-full bg-yellow-400 inline-block" /> Mustard</span>
            </div>
            <span className="text-emerald-300/70 font-mono">Click any row/border to isolate</span>
          </div>
        </section>

        {/* Right Agronomic Specs & Pest Defense (4 cols) */}
        <section className="lg:col-span-4 space-y-4">
          <div className="dark-card rounded-3xl p-5 space-y-3 border border-emerald-400/30">
            <h3 className="font-black text-base text-white flex items-center gap-2">
              <Sprout size={18} className="text-emerald-400" /> Field Layout Specs ({acres} ac)
            </h3>
            <div className="space-y-2 text-xs">
              <div className="bg-[#061811]/85 rounded-xl p-3 border border-emerald-500/20">
                <p className="text-emerald-300/75 font-bold uppercase text-[10px]">Row Ratio</p>
                <p className="text-white font-bold mt-0.5">{bp.ratio}</p>
              </div>
              <div className="bg-[#061811]/85 rounded-xl p-3 border border-emerald-500/20">
                <p className="text-emerald-300/75 font-bold uppercase text-[10px]">Border & Trap Seed Rate</p>
                <p className="text-amber-300 font-bold mt-0.5">{bp.borderSeed}</p>
                <p className="text-sky-300 font-semibold mt-0.5">{bp.trapSeed}</p>
              </div>
              <div className="bg-[#061811]/85 rounded-xl p-3 border border-emerald-500/20">
                <p className="text-emerald-300/75 font-bold uppercase text-[10px] flex items-center gap-1"><Bug size={12} /> Pests Intercepted</p>
                <p className="text-emerald-100 font-semibold mt-0.5">{bp.pestsControlled}</p>
              </div>
            </div>
          </div>

          {[
            { title: tr.marigoldTitle,  desc: tr.marigoldDesc,  color: 'border-amber-400/35' },
            { title: tr.corianderTitle, desc: tr.corianderDesc, color: 'border-sky-400/35' },
            { title: tr.mustardTitle,   desc: tr.mustardDesc,   color: 'border-yellow-400/35' },
          ].map(card => (
            <div key={card.title} className={`dark-card rounded-2xl p-4 border ${card.color} space-y-1.5`}>
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-bold text-sm text-white flex items-center gap-1.5">
                  <ShieldCheck size={15} className="text-emerald-400 shrink-0" /> {card.title}
                </h4>
                <AudioButton text={`${card.title}. ${card.desc}`} lang={lang} label={ui.listen} />
              </div>
              <p className="text-xs text-emerald-100/80 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
