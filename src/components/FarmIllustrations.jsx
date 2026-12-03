import React from 'react';

/* ── 1. Soil Type Pictures (5 Indian Soil Types) ───────────────────────────── */
export function SoilTypeIllustration({ type, className = 'w-full h-24' }) {
  switch (type) {
    case 'black_cotton':
      return (
        <svg viewBox="0 0 160 96" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="bcSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#134E4A" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>
          </defs>
          <rect width="160" height="96" rx="12" fill="url(#bcSky)" />
          {/* Dark cracked soil */}
          <path d="M0 58 Q40 53 80 58 T160 56 L160 96 L0 96 Z" fill="#1F2937" />
          <path d="M25 65 L35 78 L28 92 M75 62 L68 76 L80 90 M120 64 L132 80 L125 94" stroke="#111827" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {/* Cotton plant & white bolls */}
          <path d="M80 58 L80 28 M80 44 L62 34 M80 38 L98 30" stroke="#34D399" strokeWidth="3" strokeLinecap="round" fill="none" />
          <circle cx="60" cy="32" r="7" fill="#F9FAFB" />
          <circle cx="56" cy="30" r="5" fill="#FFFFFF" />
          <circle cx="100" cy="28" r="7" fill="#F9FAFB" />
          <circle cx="80" cy="22" r="8" fill="#FFFFFF" />
          <path d="M72 28 Q80 33 88 28" stroke="#059669" strokeWidth="2.5" fill="none" />
        </svg>
      );

    case 'alluvial_loam':
      return (
        <svg viewBox="0 0 160 96" className={className} aria-hidden="true">
          <rect width="160" height="96" rx="12" fill="#064E3B" />
          {/* River stream */}
          <path d="M0 54 Q50 48 95 56 T160 52 L160 96 L0 96 Z" fill="#78350F" />
          <path d="M0 64 Q45 58 85 66 T160 62 L160 74 Q115 78 75 72 T0 74 Z" fill="#38BDF8" opacity="0.75" />
          {/* Golden wheat stalks */}
          {[32, 46, 114, 128].map((x, i) => (
            <g key={i}>
              <line x1={x} y1="56" x2={x} y2="24" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
              <ellipse cx={x - 3} cy="28" rx="3" ry="5" fill="#FDE68A" transform={`rotate(-20 ${x} 28)`} />
              <ellipse cx={x + 3} cy="25" rx="3" ry="5" fill="#F59E0B" transform={`rotate(20 ${x} 25)`} />
              <ellipse cx={x} cy="20" rx="3" ry="5" fill="#FDE68A" />
            </g>
          ))}
        </svg>
      );

    case 'red_yellow':
      return (
        <svg viewBox="0 0 160 96" className={className} aria-hidden="true">
          <rect width="160" height="96" rx="12" fill="#14532D" />
          {/* Red-terracotta soil */}
          <path d="M0 56 Q45 50 90 57 T160 54 L160 96 L0 96 Z" fill="#B45309" />
          <circle cx="30" cy="76" r="4" fill="#92400E" />
          <circle cx="115" cy="72" r="5" fill="#78350F" />
          <circle cx="85" cy="84" r="3" fill="#D97706" />
          {/* Groundnut / Millet plant */}
          <path d="M80 56 L80 26 M80 42 L64 32 M80 42 L96 32" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" fill="none" />
          <ellipse cx="62" cy="30" rx="8" ry="4" fill="#22C55E" transform="rotate(-20 62 30)" />
          <ellipse cx="98" cy="30" rx="8" ry="4" fill="#22C55E" transform="rotate(20 98 30)" />
          {/* Underground groundnut pods */}
          <ellipse cx="70" cy="68" rx="6" ry="3.5" fill="#FDE68A" />
          <ellipse cx="90" cy="70" rx="6" ry="3.5" fill="#FDE68A" />
        </svg>
      );

    case 'sandy_arid':
      return (
        <svg viewBox="0 0 160 96" className={className} aria-hidden="true">
          <rect width="160" height="96" rx="12" fill="#0F2E20" />
          {/* Sun */}
          <circle cx="128" cy="24" r="12" fill="#FBBF24" />
          <circle cx="128" cy="24" r="17" fill="#FBBF24" opacity="0.2" />
          {/* Sand dunes */}
          <path d="M0 62 Q45 45 95 60 T160 55 L160 96 L0 96 Z" fill="#D97706" />
          <path d="M0 72 Q60 60 120 74 T160 70 L160 96 L0 96 Z" fill="#F59E0B" opacity="0.7" />
          {/* Bajra / Desert grass */}
          <line x1="48" y1="62" x2="48" y2="26" stroke="#84CC16" strokeWidth="2.5" />
          <ellipse cx="48" cy="24" rx="4" ry="10" fill="#BEF264" />
          <line x1="60" y1="64" x2="64" y2="34" stroke="#84CC16" strokeWidth="2" />
          <ellipse cx="64" cy="32" rx="3.5" ry="8" fill="#BEF264" />
        </svg>
      );

    case 'laterite':
    default:
      return (
        <svg viewBox="0 0 160 96" className={className} aria-hidden="true">
          <rect width="160" height="96" rx="12" fill="#064E3B" />
          {/* Brick-red laterite rock/soil */}
          <path d="M0 58 Q50 52 100 58 T160 54 L160 96 L0 96 Z" fill="#9A3412" />
          <rect x="22" y="68" width="16" height="9" rx="2" fill="#7C2D12" />
          <rect x="112" y="72" width="18" height="10" rx="2" fill="#7C2D12" />
          {/* Coconut / Tropical palm */}
          <path d="M80 58 Q83 38 78 22" stroke="#A16207" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M78 22 Q58 14 48 26 M78 22 Q62 28 54 38 M78 22 Q98 14 108 26 M78 22 Q94 28 102 38" stroke="#34D399" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="74" cy="27" r="3.5" fill="#78350F" />
          <circle cx="82" cy="27" r="3.5" fill="#78350F" />
        </svg>
      );
  }
}

/* ── 2. Organic Matter Pictures ────────────────────────────────────────────── */
export function OrganicMatterIllustration({ level, className = 'w-20 h-16' }) {
  if (level === 'low') {
    return (
      <svg viewBox="0 0 100 72" className={className} aria-hidden="true">
        <rect width="100" height="72" rx="10" fill="#1C1917" />
        <path d="M10 42 L90 42 L85 64 L15 64 Z" fill="#A8A29E" />
        <path d="M30 42 L38 55 L32 64 M62 42 L55 56 L66 64" stroke="#57534E" strokeWidth="2.5" fill="none" />
        <circle cx="50" cy="22" r="8" fill="#EF4444" opacity="0.25" />
        <path d="M46 18 L54 26 M54 18 L46 26" stroke="#FCA5A5" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (level === 'medium') {
    return (
      <svg viewBox="0 0 100 72" className={className} aria-hidden="true">
        <rect width="100" height="72" rx="10" fill="#0F2E20" />
        <path d="M10 42 L90 42 L85 64 L15 64 Z" fill="#78350F" />
        <path d="M50 42 L50 20 M50 32 L38 24 M50 28 L62 22" stroke="#4ADE80" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <circle cx="38" cy="24" r="4" fill="#22C55E" />
        <circle cx="62" cy="22" r="4" fill="#22C55E" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 72" className={className} aria-hidden="true">
      <rect width="100" height="72" rx="10" fill="#064E3B" />
      <path d="M8 40 Q50 34 92 40 L88 64 L12 64 Z" fill="#292524" />
      {/* Rich humus dots & earthworm */}
      <circle cx="28" cy="52" r="2.5" fill="#57534E" />
      <circle cx="72" cy="54" r="2.5" fill="#57534E" />
      <path d="M40 54 Q48 48 56 54 T70 52" stroke="#FB7185" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Lush sprout */}
      <path d="M50 40 L50 16" stroke="#34D399" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="40" cy="22" rx="9" ry="5" fill="#4ADE80" transform="rotate(-25 40 22)" />
      <ellipse cx="60" cy="20" rx="9" ry="5" fill="#22C55E" transform="rotate(25 60 20)" />
    </svg>
  );
}

/* ── 3. Moisture Pictures ──────────────────────────────────────────────────── */
export function MoistureIllustration({ level, className = 'w-20 h-16' }) {
  if (level === 'dry') {
    return (
      <svg viewBox="0 0 100 72" className={className} aria-hidden="true">
        <rect width="100" height="72" rx="10" fill="#291A0D" />
        <circle cx="76" cy="18" r="9" fill="#F59E0B" />
        <path d="M8 44 L92 44 L92 66 L8 66 Z" fill="#92400E" />
        <path d="M24 44 L32 58 M52 44 L45 62 M74 44 L80 58" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (level === 'waterlogged') {
    return (
      <svg viewBox="0 0 100 72" className={className} aria-hidden="true">
        <rect width="100" height="72" rx="10" fill="#0C2438" />
        <path d="M8 46 L92 46 L92 66 L8 66 Z" fill="#3F2E21" />
        <path d="M8 38 Q30 34 50 38 T92 38 L92 48 L8 48 Z" fill="#38BDF8" opacity="0.8" />
        <path d="M28 24 Q28 30 24 30 Q20 30 20 24 Q24 18 28 24 Z" fill="#7DD3FC" />
        <path d="M72 20 Q72 26 68 26 Q64 26 64 20 Q68 14 72 20 Z" fill="#7DD3FC" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 72" className={className} aria-hidden="true">
      <rect width="100" height="72" rx="10" fill="#064E3B" />
      <path d="M8 44 L92 44 L92 66 L8 66 Z" fill="#573B26" />
      <path d="M54 22 Q54 30 48 30 Q42 30 42 22 Q48 13 54 22 Z" fill="#38BDF8" />
      <circle cx="30" cy="54" r="2.5" fill="#38BDF8" opacity="0.8" />
      <circle cx="68" cy="56" r="2.5" fill="#38BDF8" opacity="0.8" />
      <path d="M25 44 L25 28 M75 44 L75 26" stroke="#4ADE80" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/* ── 4. NPK Leaf Symptom Pictures ──────────────────────────────────────────── */
export function NpkSymptomIllustration({ type, className = 'w-14 h-14' }) {
  const leafFill =
    type === 'nitrogen_low'   ? '#FACC15' :
    type === 'phosphorus_low' ? '#A855F7' : '#22C55E';
  const edgeStroke =
    type === 'potassium_low'  ? '#B45309' : '#14532D';

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="12" fill="#0B2419" />
      <path
        d="M32 10 C46 16, 52 30, 46 44 C42 52, 22 52, 18 44 C12 30, 18 16, 32 10 Z"
        fill={leafFill}
        stroke={edgeStroke}
        strokeWidth={type === 'potassium_low' ? '4' : '2'}
      />
      <line x1="32" y1="14" x2="32" y2="54" stroke="#064E3B" strokeWidth="2" />
      <path d="M32 26 L23 20 M32 34 L41 28 M32 40 L22 35" stroke="#064E3B" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/* ── 5. Farming Method Pictures ────────────────────────────────────────────── */
export function FarmingMethodIllustration({ method, className = 'w-20 h-16' }) {
  if (method === 'chemical') {
    return (
      <svg viewBox="0 0 100 72" className={className} aria-hidden="true">
        <rect width="100" height="72" rx="10" fill="#2A1215" />
        {/* Bottle / Flask */}
        <rect x="38" y="22" width="24" height="36" rx="5" fill="#EF4444" opacity="0.85" />
        <rect x="44" y="14" width="12" height="8" rx="2" fill="#FCA5A5" />
        <path d="M44 36 L56 48 M56 36 L44 48" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (method === 'mixed') {
    return (
      <svg viewBox="0 0 100 72" className={className} aria-hidden="true">
        <rect width="100" height="72" rx="10" fill="#1E291B" />
        <circle cx="36" cy="36" r="14" fill="#F59E0B" opacity="0.8" />
        <circle cx="64" cy="36" r="14" fill="#22C55E" opacity="0.8" />
        <path d="M46 36 L54 36 M50 32 L50 40" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 72" className={className} aria-hidden="true">
      <rect width="100" height="72" rx="10" fill="#064E3B" />
      {/* Clay pot + leaf */}
      <ellipse cx="50" cy="46" rx="18" ry="14" fill="#D97706" />
      <rect x="38" y="28" width="24" height="6" rx="3" fill="#B45309" />
      <path d="M50 28 Q58 14 70 16 Q64 28 50 28 Z" fill="#4ADE80" />
      <path d="M50 28 Q42 14 30 18 Q36 28 50 28 Z" fill="#22C55E" />
    </svg>
  );
}

/* ── 6. Bio-Input Recipe Pictures ──────────────────────────────────────────── */
export function BioInputIllustration({ index = 0, className = 'w-14 h-14' }) {
  const colors = [
    { pot: '#D97706', liquid: '#FDE68A', accent: '#34D399' }, // Jeevamrut
    { pot: '#B45309', liquid: '#FBBF24', accent: '#60A5FA' }, // Kunapajala
    { pot: '#059669', liquid: '#A7F3D0', accent: '#FBBF24' }, // Beejamrut
    { pot: '#15803D', liquid: '#86EFAC', accent: '#F87171' }, // Neemashtra
  ];
  const c = colors[index % colors.length];
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#071A12" />
      <ellipse cx="32" cy="40" rx="16" ry="14" fill={c.pot} />
      <ellipse cx="32" cy="28" rx="12" ry="4" fill={c.liquid} />
      <path d="M32 26 Q38 12 48 14 Q42 26 32 26 Z" fill={c.accent} />
      <circle cx="28" cy="22" r="2" fill="#FFFFFF" opacity="0.7" />
      <circle cx="35" cy="18" r="1.5" fill="#FFFFFF" opacity="0.7" />
    </svg>
  );
}
