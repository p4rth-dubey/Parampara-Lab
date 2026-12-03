/**
 * Parampara-Lab Precision Bio-Input Formulator & Q10 Fermentation Kinetics
 */

export function computeFermentationHours(temperatureCelsius) {
  const T = Math.min(Math.max(Number(temperatureCelsius) || 28, 10), 45);
  const readyHours = Math.round(96 * Math.pow(2, (28 - T) / 10));
  return Math.min(Math.max(readyHours, 36), 240);
}

export function generateBacterialGrowthCurve(readyHours) {
  const steps = 16;
  const stepSize = Math.max(1, Math.round((readyHours * 1.3) / steps));
  const points = [];

  for (let i = 0; i <= steps; i++) {
    const hour = i * stepSize;
    let cfu = 0;

    if (hour <= readyHours * 0.2) {
      cfu = Number((0.5 + (hour / (readyHours * 0.2)) * 1.5).toFixed(1));
    } else if (hour <= readyHours) {
      const progress = (hour - readyHours * 0.2) / (readyHours * 0.8);
      cfu = Number((2.0 + Math.pow(progress, 2.2) * 48.0).toFixed(1));
    } else {
      const overProgress = (hour - readyHours) / (readyHours * 0.3);
      cfu = Number(Math.max(15, 50.0 - overProgress * 22.0).toFixed(1));
    }

    points.push({
      hour,
      hourLabel: `${hour}h`,
      microbialCFU: cfu,
      isPeak: Math.abs(hour - readyHours) < stepSize * 0.6,
    });
  }
  return points;
}

/**
 * Clean, modular dynamic ingredient scaling for all 6 indigenous bio-inputs
 */
export function scaleBioFormulations(crop = 'wheat', acres = 1.0, soilProfile = {}) {
  const safeAcres = Math.max(0.5, Number(acres) || 1.0);
  const jaggeryFactor = soilProfile?.needsExtraJaggery ? 1.2 : 1.0;
  const extraButtermilkL = soilProfile?.needsExtraButtermilk ? Number((2.0 * safeAcres).toFixed(1)) : 0;

  const seedKgPerAcre = { wheat: 40, soybean: 30, cotton: 3, tomato: 0.1, rice: 25 }[crop] || 25;

  return {
    acres: safeAcres,
    crop,
    jeevamrut: {
      id: 'jeevamrut',
      name: 'Jeevamrut (जीवामृत)',
      category: 'Soil Tonic',
      waterLiters: Math.round(200 * safeAcres),
      cowDungKg: Number((10 * safeAcres).toFixed(1)),
      cowUrineLiters: Number((5 * safeAcres).toFixed(1)),
      jaggeryGrams: Math.round(1500 * safeAcres * jaggeryFactor),
      besanGrams: Math.round(1500 * safeAcres),
      virginSoilGrams: Math.round(250 * safeAcres),
      sourButtermilkLiters: extraButtermilkL || null,
      applicationMethod: 'Filter & drench with irrigation every 15 days. Stir clockwise twice daily.',
    },
    kunapajala: {
      id: 'kunapajala',
      name: 'Kunapajala (कुणपजल)',
      category: 'Liquid Nutrition',
      waterLiters: Math.round(100 * safeAcres),
      pulseBrothKg: Number((5 * safeAcres).toFixed(1)),
      oilCakeKg: Number((2.5 * safeAcres).toFixed(1)),
      cowUrineLiters: Number((5 * safeAcres).toFixed(1)),
      jaggeryGrams: Math.round(1000 * safeAcres),
      applicationMethod: 'Foliar spray at 10% dilution (10L in 90L water) during vegetative & flowering stage.',
    },
    beejamrut: {
      id: 'beejamrut',
      name: 'Beejamrut (बीजामृत)',
      category: 'Seed Shield',
      seedCoverageKg: Number((seedKgPerAcre * safeAcres).toFixed(1)),
      waterLiters: Math.max(5, Math.round(5 * safeAcres)),
      cowDungKg: Number(Math.max(2, 2.5 * safeAcres).toFixed(1)),
      cowUrineLiters: Number(Math.max(2, 2.5 * safeAcres).toFixed(1)),
      virginLimeGrams: Math.max(25, Math.round(25 * safeAcres)),
      virginSoilGrams: Math.max(50, Math.round(50 * safeAcres)),
      applicationMethod: 'Coat seeds gently by hand, dry in shade 30 mins, sow immediately.',
    },
    neemashtra: {
      id: 'neemashtra',
      name: 'Neemashtra (नीमास्त्र)',
      category: 'Sucking Pest Control',
      waterLiters: Math.round(100 * safeAcres),
      crushedNeemKg: Number((5 * safeAcres).toFixed(1)),
      cowDungKg: Number((2 * safeAcres).toFixed(1)),
      cowUrineLiters: Number((5 * safeAcres).toFixed(1)),
      applicationMethod: 'Ferment 48 hrs in shade, filter and spray undiluted for aphids, whiteflies & jassids.',
    },
    agniastra: {
      id: 'agniastra',
      name: 'Agniastra (अग्न्यास्त्र)',
      category: 'Borer & Caterpillar Control',
      cowUrineLiters: Math.round(10 * safeAcres),
      crushedNeemKg: Number((2.5 * safeAcres).toFixed(1)),
      greenChilliGrams: Math.round(500 * safeAcres),
      garlicGrams: Math.round(500 * safeAcres),
      tobaccoOrDaturaGrams: Math.round(250 * safeAcres),
      applicationMethod: 'Simmer until 4 boils, cool 48 hrs, dilute 3L in 100L water for stem/fruit borers.',
    },
    dashparni: {
      id: 'dashparni',
      name: 'Dashparni Ark (दशपर्णी अर्क)',
      category: 'Broad-Spectrum Pest Shield',
      waterLiters: Math.round(100 * safeAcres),
      cowUrineLiters: Math.round(10 * safeAcres),
      cowDungKg: Number((2 * safeAcres).toFixed(1)),
      tenBitterLeavesKg: Number((5 * safeAcres).toFixed(1)),
      turmericGingerGrams: Math.round(500 * safeAcres),
      applicationMethod: 'Ferment 30 days in shade, dilute 2.5L in 100L water against heavy pest outbreaks.',
    },
  };
}

export const fiveYearImpactSimulation = [
  { year: 'Year 1', chemProfit: 22000, indProfit: 26500, chemCarbon: 0.42, indCarbon: 0.52, earthworms: 2 },
  { year: 'Year 2', chemProfit: 21000, indProfit: 32500, chemCarbon: 0.39, indCarbon: 0.68, earthworms: 5 },
  { year: 'Year 3', chemProfit: 19500, indProfit: 38000, chemCarbon: 0.35, indCarbon: 0.85, earthworms: 8 },
  { year: 'Year 4', chemProfit: 18000, indProfit: 43500, chemCarbon: 0.31, indCarbon: 1.02, earthworms: 12 },
  { year: 'Year 5', chemProfit: 16200, indProfit: 49500, chemCarbon: 0.28, indCarbon: 1.25, earthworms: 16 },
];

const CROP_ECONOMICS_PER_ACRE = {
  wheat:   { baseRev: 38000, chemCost: 13500, indCost: 1400 },
  soybean: { baseRev: 34000, chemCost: 12000, indCost: 1200 },
  cotton:  { baseRev: 52000, chemCost: 18500, indCost: 1800 },
  tomato:  { baseRev: 78000, chemCost: 24000, indCost: 2400 },
  rice:    { baseRev: 44000, chemCost: 15500, indCost: 1500 },
};

/**
 * Dynamic 5-Year Impact Simulator driven by Crop, Acres, and Soil Vitality Score
 */
export function computeFiveYearSimulation({ crop = 'wheat', acres = 1, soilReport = {} } = {}) {
  const econ = CROP_ECONOMICS_PER_ACRE[crop] || CROP_ECONOMICS_PER_ACRE.wheat;
  const safeAcres = Math.max(0.5, Number(acres) || 1);
  const startScore = Number(soilReport.score) || 65;

  const startCarbon =
    soilReport.organicMatter === 'high' ? 0.72 :
    soilReport.organicMatter === 'low'  ? 0.32 : 0.48;

  const startWorms = startScore >= 75 ? 5 : startScore >= 45 ? 2 : 0;

  // Transition dip in Y1 if soil is severely depleted (<50), then strong rebound
  const indYieldMultipliers = startScore < 50
    ? [0.88, 1.04, 1.18, 1.28, 1.36]
    : [0.98, 1.08, 1.18, 1.26, 1.34];

  const chemYieldMultipliers = [1.0, 0.96, 0.91, 0.86, 0.81];

  return [1, 2, 3, 4, 5].map((yr, i) => {
    const chemCostYr = Math.round(econ.chemCost * Math.pow(1.08, i) * safeAcres);
    const indCostYr  = Math.round(econ.indCost * Math.pow(0.88, i) * safeAcres);

    const chemRevYr = Math.round(econ.baseRev * chemYieldMultipliers[i] * safeAcres);
    const indRevYr  = Math.round(econ.baseRev * indYieldMultipliers[i] * safeAcres);

    const chemProfit = chemRevYr - chemCostYr;
    const indProfit  = indRevYr - indCostYr;

    return {
      year: `Year ${yr}`,
      chemCost: chemCostYr,
      indCost: indCostYr,
      chemProfit,
      indProfit,
      savings: chemCostYr - indCostYr,
      chemCarbon: Number(Math.max(0.18, startCarbon - i * 0.04).toFixed(2)),
      indCarbon:  Number(Math.min(1.60, startCarbon + (i + 1) * 0.14).toFixed(2)),
      earthworms: startWorms + (i + 1) * 3,
    };
  });
}
