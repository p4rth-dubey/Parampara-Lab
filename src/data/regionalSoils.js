export const regionalSoilDatabase = [
  {
    id: "black_cotton",
    typeKey: "blackSoil",
    name: "Black Cotton Soil (Regur)",
    regions: "Maharashtra, Gujarat, Madhya Pradesh, Northern Karnataka",
    color: "#374151",
    accentColor: "#4B5563",
    latRange: [18.0, 24.0],
    lonRange: [72.5, 79.5],
    defaultTexture: "clay",
    defaultPh: "alkaline",
    defaultOrganic: "medium",
    waterRetention: "High (Sticky when wet, cracks when dry)",
    keyNutrients: "High in Calcium & Magnesium, deficient in Nitrogen & Organic Carbon",
    diyCheckHint: "Take wet soil and roll between fingers: forms long flexible ribbon (>5 cm)."
  },
  {
    id: "alluvial_loam",
    typeKey: "alluvialSoil",
    name: "Alluvial River Loam",
    regions: "Punjab, Haryana, Uttar Pradesh, Bihar, West Bengal, Coastal Deltas",
    color: "#78716C",
    accentColor: "#A8A29E",
    latRange: [24.0, 31.5],
    lonRange: [74.0, 88.0],
    defaultTexture: "loam",
    defaultPh: "neutral",
    defaultOrganic: "high",
    waterRetention: "Balanced (Spongy moisture absorption)",
    keyNutrients: "Rich in Potash, balanced silt/clay, moderate Organic Matter",
    diyCheckHint: "Take wet soil: forms soft pliable ball and short ribbon (<2.5 cm)."
  },
  {
    id: "red_yellow",
    typeKey: "redSoil",
    name: "Red & Yellow Porous Soil",
    regions: "Tamil Nadu, Karnataka, Telangana, Odisha, Jharkhand",
    color: "#B45309",
    accentColor: "#D97706",
    latRange: [10.0, 22.0],
    lonRange: [75.0, 86.0],
    defaultTexture: "loam",
    defaultPh: "acidic",
    defaultOrganic: "low",
    waterRetention: "Low to Moderate (Free draining)",
    keyNutrients: "Rich in Iron & Aluminum oxides, highly deficient in Phosphate & Humus",
    diyCheckHint: "Reddish hue; drops water quickly; cabbage water test often shows pink hue."
  },
  {
    id: "sandy_arid",
    typeKey: "sandySoil",
    name: "Sandy / Arid Desert Soil",
    regions: "Rajasthan, North Gujarat, Southwestern Punjab",
    color: "#D97706",
    accentColor: "#F59E0B",
    latRange: [24.5, 29.5],
    lonRange: [69.5, 75.0],
    defaultTexture: "sandy",
    defaultPh: "alkaline",
    defaultOrganic: "low",
    waterRetention: "Very Low (Water drains immediately)",
    keyNutrients: "High soluble salts, low organic carbon and microbial population",
    diyCheckHint: "Feels gritty; soil ball crumbles to dust as soon as pressure is released."
  }
];

export function predictSoilFromCoordinates(lat, lon) {
  // If coordinates are inside India
  for (const soil of regionalSoilDatabase) {
    if (
      lat >= soil.latRange[0] &&
      lat <= soil.latRange[1] &&
      lon >= soil.lonRange[0] &&
      lon <= soil.lonRange[1]
    ) {
      return soil;
    }
  }
  // Default fallback based on latitude
  if (lat > 25.0) return regionalSoilDatabase[1]; // Alluvial
  if (lon < 73.0) return regionalSoilDatabase[3]; // Sandy / Arid
  if (lon > 78.0 && lat < 18.0) return regionalSoilDatabase[2]; // Red
  return regionalSoilDatabase[0]; // Black Cotton Soil default
}
