import React from 'react';

// Hand ribbon squeeze test illustration
export function SqueezeRibbonSvg({ className = "w-full h-36" }) {
  return (
    <svg viewBox="0 0 320 160" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="160" rx="12" fill="#F4EFEA" />
      {/* Hand outline */}
      <path d="M40 130 C40 90, 70 70, 110 70 C130 70, 145 80, 155 95 C165 75, 185 75, 195 90 C205 105, 200 120, 190 140" stroke="#78350F" strokeWidth="3" fill="#FED7AA" strokeLinecap="round" />
      {/* Thumb pushing soil */}
      <path d="M110 70 C125 50, 150 45, 170 60 C175 75, 160 85, 140 85" stroke="#78350F" strokeWidth="3" fill="#FDBA74" />
      {/* Soil ribbon forming */}
      <path d="M150 78 Q 210 65 260 85 Q 280 95 290 115" stroke="#523013" strokeWidth="14" strokeLinecap="round" strokeDasharray="4 2" fill="none" />
      {/* Ruler scale indicator */}
      <line x1="160" y1="125" x2="280" y2="125" stroke="#2D6A4F" strokeWidth="2" strokeDasharray="6 3" />
      <text x="220" y="142" fontSize="11" fill="#2D6A4F" fontWeight="bold" textAnchor="middle">&gt; 5 cm = Sticky Clay</text>
      <text x="75" y="32" fontSize="12" fill="#78350F" fontWeight="bold">Thumb Squeeze Ribbon</text>
    </svg>
  );
}

// Glass jar sedimentation layers
export function GlassJarSvg({ className = "w-full h-36" }) {
  return (
    <svg viewBox="0 0 320 160" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="160" rx="12" fill="#F4EFEA" />
      {/* Glass Jar Body */}
      <rect x="40" y="25" width="70" height="115" rx="8" stroke="#334155" strokeWidth="3" fill="#F8FAFC" opacity="0.9" />
      <rect x="45" y="15" width="60" height="10" rx="3" stroke="#334155" strokeWidth="2" fill="#94A3B8" />
      
      {/* Water layer */}
      <rect x="42" y="30" width="66" height="40" fill="#93C5FD" opacity="0.6" />
      {/* Floating organic humus */}
      <ellipse cx="75" cy="35" rx="28" ry="4" fill="#451A03" />
      <circle cx="65" cy="42" r="2" fill="#78350F" />
      <circle cx="85" cy="40" r="3" fill="#78350F" />

      {/* Clay layer (Top settled) */}
      <rect x="42" y="70" width="66" height="20" fill="#A87146" />
      {/* Silt layer (Middle) */}
      <rect x="42" y="90" width="66" height="22" fill="#785338" />
      {/* Sand layer (Bottom settled first) */}
      <rect x="42" y="112" width="66" height="25" rx="2" fill="#C2976D" />

      {/* Annotation pointers */}
      <line x1="115" y1="35" x2="155" y2="35" stroke="#78350F" strokeWidth="1.5" />
      <text x="162" y="38" fontSize="10" fill="#78350F" fontWeight="bold">Humus / Bio-matter (Floating)</text>

      <line x1="115" y1="80" x2="155" y2="80" stroke="#A87146" strokeWidth="1.5" />
      <text x="162" y="83" fontSize="10" fill="#78350F" fontWeight="bold">Clay Layer (Fine Particles)</text>

      <line x1="115" y1="100" x2="155" y2="100" stroke="#785338" strokeWidth="1.5" />
      <text x="162" y="103" fontSize="10" fill="#78350F" fontWeight="bold">Silt Layer (Soft Loam)</text>

      <line x1="115" y1="125" x2="155" y2="125" stroke="#C2976D" strokeWidth="1.5" />
      <text x="162" y="128" fontSize="10" fill="#78350F" fontWeight="bold">Sand Layer (Settles in 1 min)</text>
    </svg>
  );
}

// Red Cabbage & Vinegar/Baking soda pH indicator
export function PhIndicatorSvg({ className = "w-full h-36" }) {
  return (
    <svg viewBox="0 0 320 160" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="160" rx="12" fill="#F4EFEA" />
      
      {/* Beaker 1: Acidic (Pink / Red) */}
      <path d="M30 40 L30 115 C30 125 45 130 55 130 C65 130 80 125 80 115 L80 40 Z" stroke="#334155" strokeWidth="2.5" fill="#FFF1F2" />
      <path d="M32 75 C45 78 65 72 78 75 L78 115 C78 122 65 128 55 128 C45 128 32 122 32 115 Z" fill="#F43F5E" opacity="0.9" />
      <text x="55" y="145" fontSize="10" fill="#BE123C" fontWeight="bold" textAnchor="middle">Acidic (Pink)</text>

      {/* Beaker 2: Neutral (Purple) */}
      <path d="M125 40 L125 115 C125 125 140 130 150 130 C160 130 175 125 175 115 L175 40 Z" stroke="#334155" strokeWidth="2.5" fill="#FAF5FF" />
      <path d="M127 75 C140 78 160 72 173 75 L173 115 C173 122 160 128 150 128 C140 128 127 122 127 115 Z" fill="#7E22CE" opacity="0.9" />
      <text x="150" y="145" fontSize="10" fill="#6B21A8" fontWeight="bold" textAnchor="middle">Neutral (Purple)</text>

      {/* Beaker 3: Alkaline (Blue-Green) */}
      <path d="M220 40 L220 115 C220 125 235 130 245 130 C255 130 270 125 270 115 L270 40 Z" stroke="#334155" strokeWidth="2.5" fill="#ECFDF5" />
      <path d="M222 75 C235 78 255 72 268 75 L268 115 C268 122 255 128 245 128 C235 128 222 122 222 115 Z" fill="#0D9488" opacity="0.9" />
      <text x="245" y="145" fontSize="10" fill="#0F766E" fontWeight="bold" textAnchor="middle">Alkaline (Green/Blue)</text>

      {/* Top Banner */}
      <text x="150" y="24" fontSize="11" fill="#1F2937" fontWeight="bold" textAnchor="middle">Red Cabbage Natural Indicator Scale</text>
    </svg>
  );
}

// Soil sponge & living earthworm ecology
export function EarthwormSoilSvg({ className = "w-full h-36" }) {
  return (
    <svg viewBox="0 0 320 160" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="160" rx="12" fill="#F4EFEA" />
      
      {/* Left side: Pale hard soil (runoff) */}
      <rect x="20" y="30" width="120" height="100" rx="8" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
      <text x="80" y="48" fontSize="10" fill="#475569" fontWeight="bold" textAnchor="middle">Hard Pale Clod</text>
      {/* Water droplet sliding off */}
      <path d="M70 65 Q 85 70 100 65 Q 115 60 125 75" stroke="#38BDF8" strokeWidth="3" fill="none" />
      <text x="80" y="95" fontSize="9" fill="#DC2626" textAnchor="middle">Water repels & runs off</text>
      <text x="80" y="115" fontSize="9" fill="#64748B" textAnchor="middle">0 Earthworms • Dead</text>

      {/* Right side: Dark spongy soil with worms */}
      <rect x="180" y="30" width="120" height="100" rx="8" fill="#3E2723" stroke="#2D6A4F" strokeWidth="2" />
      <text x="240" y="48" fontSize="10" fill="#FEF3C7" fontWeight="bold" textAnchor="middle">Living Humus Sponge</text>
      {/* Absorbed droplets inside */}
      <circle cx="210" cy="70" r="3" fill="#60A5FA" />
      <circle cx="250" cy="65" r="4" fill="#60A5FA" />
      <circle cx="230" cy="85" r="3" fill="#60A5FA" />
      {/* Earthworm */}
      <path d="M205 105 Q 225 90 245 105 Q 265 120 275 100" stroke="#F87171" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="275" cy="100" r="2.5" fill="#EF4444" />
      <text x="240" y="122" fontSize="9" fill="#86EFAC" fontWeight="bold" textAnchor="middle">Absorbs 40% water • Living</text>
    </svg>
  );
}

// Matka / Clay barrel with clockwise stirring animation
export function FermentingPotSvg({ className = "w-28 h-28" }) {
  return (
    <svg viewBox="0 0 160 160" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Pot body */}
      <ellipse cx="80" cy="110" rx="55" ry="40" fill="#9A3412" stroke="#7C2D12" strokeWidth="3" />
      <path d="M55 70 Q 80 65 105 70 L 115 95 Q 80 105 45 95 Z" fill="#C2410C" />
      <rect x="62" y="60" width="36" height="10" rx="3" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.5" />
      
      {/* Wooden stirring stick sticking out */}
      <line x1="50" y1="20" x2="85" y2="105" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
      
      {/* Clockwise rotational arrows */}
      <path d="M95 30 A 25 25 0 0 1 125 55 A 25 25 0 0 1 105 80" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" fill="none" strokeDasharray="5 3" />
      <polygon points="105,75 108,85 98,82" fill="#16A34A" />
      
      {/* Microbe bubbles */}
      <circle cx="75" cy="95" r="3" fill="#FDE68A" opacity="0.8" />
      <circle cx="90" cy="100" r="4" fill="#FDE68A" opacity="0.8" />
      <circle cx="68" cy="112" r="2.5" fill="#FDE68A" opacity="0.8" />
    </svg>
  );
}
