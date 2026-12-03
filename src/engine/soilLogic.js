import { indianStates } from '../data/indiaData';
import { cropDatabase } from '../data/cropDatabase';

/**
 * Parampara-Lab Soil Vitality & Remedy Engine (6-Point Weighted 100-Point Model)
 *
 * Weights (Total = 100 pts):
 *  1. Texture (Hand Squeeze / Jar):  20 pts
 *  2. pH (Red Cabbage / Fizz):       20 pts
 *  3. Organic Matter (Color/Worms):  20 pts
 *  4. Water Absorption (Sponge):     15 pts
 *  5. Salinity (White Crust/Taste):  15 pts
 *  6. Weed Indicator (Natural Flora):10 pts
 */

export const SCORE_WEIGHTS = {
  texture: 20,
  ph: 20,
  organicMatter: 20,
  waterAbsorption: 15,
  salinity: 15,
  weedIndicator: 10,
};

export function evaluateSoilHealth({
  texture = 'loam',          // 'sandy' | 'loam' | 'clay'
  ph = 'neutral',            // 'acidic' | 'neutral' | 'alkaline'
  organicMatter = 'medium',  // 'low' | 'medium' | 'high'
  waterAbsorption = 'moderate', // 'poor' | 'moderate' | 'sponge'
  salinity = 'none',         // 'high' | 'mild' | 'none'
  weedIndicator = 'mixed',   // 'sedge' | 'broadleaf' | 'mixed'
} = {}) {
  const breakdown = {
    texture:         texture === 'loam' ? 20 : texture === 'clay' ? 16 : 10,
    ph:              ph === 'neutral' ? 20 : 10,
    organicMatter:   organicMatter === 'high' ? 20 : organicMatter === 'medium' ? 13 : 5,
    waterAbsorption: waterAbsorption === 'sponge' ? 15 : waterAbsorption === 'moderate' ? 10 : 4,
    salinity:        salinity === 'none' ? 15 : salinity === 'mild' ? 9 : 3,
    weedIndicator:   weedIndicator === 'broadleaf' ? 10 : weedIndicator === 'mixed' ? 7 : 3,
  };

  const score = Math.min(
    100,
    Object.values(breakdown).reduce((sum, pts) => sum + pts, 0)
  );

  let status = 'good';
  if (score < 45) status = 'poor';
  else if (score < 75) status = 'fair';

  const remedies = [];

  if (ph === 'acidic') {
    remedies.push({
      id: 'wood_ash',
      titleKey: 'remedyWoodAshTitle',
      descKey: 'remedyWoodAshDesc',
      dosage: '200–300 kg / acre',
      timing: 'Broadcast 15 days before sowing',
      keyChemical: 'Potassium Carbonate (K2CO3) + Calcium Oxide (CaO)',
      cost: '₹0 (Kitchen Chulha Ash)',
    });
  }

  if (ph === 'alkaline' || salinity === 'high') {
    remedies.push({
      id: 'sour_buttermilk',
      titleKey: 'remedyAlkalineTitle',
      descKey: 'remedyAlkalineDesc',
      dosage: '10–15 L sour chhaas + Gliricidia green leaf mulch / acre',
      timing: 'Drench during field prep & with Jeevamrut',
      keyChemical: 'Lactic Acid + Humic Acids (buffers excess Na+/OH-)',
      cost: '₹0 (Farm churned whey)',
    });
  }

  if (organicMatter === 'low' || waterAbsorption === 'poor') {
    remedies.push({
      id: 'crop_mulch',
      titleKey: 'remedyMulchTitle',
      descKey: 'remedyMulchDesc',
      dosage: '2–3 tons crop straw (Achhadan) + 250 kg Ghanjeevamrut / acre',
      timing: 'Immediately post-sowing',
      keyChemical: 'Lignocellulose breakdown -> Humus & Earthworm revival',
      cost: '₹0 (Retain crop residue instead of burning)',
    });
  }

  if (weedIndicator === 'sedge') {
    remedies.push({
      id: 'drainage_deep_root',
      titleKey: 'remedySedgeTitle',
      descKey: 'remedySedgeDesc',
      dosage: 'Raised-bed ridges + Dhaincha green manure',
      timing: 'Pre-monsoon / Summer ploughing',
      keyChemical: 'Aeration breaks anaerobic compaction & suppresses Cyperus sedge',
      cost: '₹0 (Manual ridge shaping)',
    });
  }

  if (remedies.length === 0) {
    remedies.push({
      id: 'maintenance_jeevamrut',
      titleKey: 'remedyMaintenanceTitle',
      descKey: 'remedyMaintenanceDesc',
      dosage: '200 L Jeevamrut every 15 days with irrigation',
      timing: 'Active vegetative & flowering stages',
      keyChemical: 'Continuous rhizosphere microbial inoculation',
      cost: '₹0 (Desi cow dung & urine)',
    });
  }

  return {
    score,
    status,
    breakdown,
    texture,
    ph,
    organicMatter,
    waterAbsorption,
    salinity,
    weedIndicator,
    remedies,
    needsExtraJaggery: organicMatter === 'low',
    needsExtraButtermilk: ph === 'alkaline' || salinity === 'high',
    needsWoodAsh: ph === 'acidic',
  };
}

/**
 * Generates dynamic "What to Do Next" action tasks based on Soil Vitality Score & Crop Day
 */
export function generateSmartTasks(profile, cropDay = 14) {
  const tasks = [
    {
      id: 'task_seed_beejamrut',
      day: 1,
      priority: 'high',
      titleKey: 'taskBeejamrutTitle',
      descKey: 'taskBeejamrutDesc',
      input: 'Beejamrut',
    },
    {
      id: 'task_jeevamrut_14',
      day: 14,
      priority: profile.score < 70 ? 'high' : 'medium',
      titleKey: 'taskJeevamrut14Title',
      descKey: 'taskJeevamrut14Desc',
      input: 'Jeevamrut',
    },
    {
      id: 'task_mulch_21',
      day: 21,
      priority: profile.organicMatter === 'low' ? 'high' : 'medium',
      titleKey: 'taskMulchTitle',
      descKey: 'taskMulchDesc',
      input: 'Achhadan Mulch',
    },
    {
      id: 'task_neemashtra_30',
      day: 30,
      priority: 'medium',
      titleKey: 'taskNeemashtra30Title',
      descKey: 'taskNeemashtra30Desc',
      input: 'Neemashtra',
    },
    {
      id: 'task_kunapajala_45',
      day: 45,
      priority: 'medium',
      titleKey: 'taskKunapajala45Title',
      descKey: 'taskKunapajala45Desc',
      input: 'Kunapajala',
    },
  ];

  if (profile.needsWoodAsh) {
    tasks.unshift({
      id: 'task_wood_ash',
      day: 0,
      priority: 'high',
      titleKey: 'taskWoodAshTitle',
      descKey: 'taskWoodAshDesc',
      input: 'Chulha Wood Ash',
    });
  }

  if (profile.needsExtraButtermilk) {
    tasks.unshift({
      id: 'task_buttermilk',
      day: 7,
      priority: 'high',
      titleKey: 'taskButtermilkTitle',
      descKey: 'taskButtermilkDesc',
      input: 'Sour Buttermilk',
    });
  }

  return tasks.map(t => ({
    ...t,
    isDueNow: cropDay >= t.day,
  }));
}

export function generateVoiceSummary(profile, lang = 'en') {
  const { score, texture, ph, organicMatter } = profile;

  if (lang === 'hi') {
    return `आपकी मिट्टी का स्वास्थ्य स्कोर ${score} प्रतिशत है। मिट्टी ${texture === 'clay' ? 'काली चिकनी' : texture === 'sandy' ? 'रेतीली' : 'दोमट'} है, pH ${ph === 'acidic' ? 'अम्लीय' : ph === 'alkaline' ? 'क्षारीय' : 'संतुलित'} है, और जैविक कार्बन ${organicMatter === 'low' ? 'कम' : organicMatter === 'high' ? 'उच्च' : 'मध्यम'} है। आपके खेत के लिए ₹0 खर्च वाले स्वदेशी उपाय तैयार हैं।`;
  }

  if (lang === 'mr') {
    return `तुमच्या मातीचा आरोग्य निर्देशांक ${score} गुण आहे. माती ${texture === 'clay' ? 'काळी चिकणमाती' : texture === 'sandy' ? 'रेताड' : 'दोमट'} असून सामू ${ph === 'acidic' ? 'आम्लयुक्त' : ph === 'alkaline' ? 'क्षारयुक्त' : 'संतुलित'} आहे. तुमच्या शेतासाठी ₹0 खर्चाचे स्वदेशी उपाय तयार आहेत.`;
  }

  if (lang === 'gu') {
    return `તમારી જમીનનો આરોગ્ય સ્કોર ${score} ટકા છે. જમીન ${texture === 'clay' ? 'કાળી ચીકણી' : texture === 'sandy' ? 'રેતાળ' : 'ગોરાડુ'} છે, અને pH ${ph === 'acidic' ? 'એસિડિક' : ph === 'alkaline' ? 'ક્ષારીય' : 'સંતુલિત'} છે. તમારા ખેતર માટે ₹0 ખર્ચના સ્વદેશી ઉપચાર તૈયાર છે.`;
  }

  return `Your Soil Vitality Score is ${score} out of 100. Soil texture is ${texture}, pH is ${ph}, and organic matter is ${organicMatter}. Your zero-cost indigenous remedies are ready.`;
}

/**
 * Dynamic Crop Scoring & Recommendation Engine
 * Scores all 18 Indian crops (0-100%) using live 6-Point Soil Lab tests + Season + State
 */
export function recommendCrops({ soilType = 'black_cotton', stateCode = 'MH', diyTests = {}, season = 'All' } = {}) {
  const stateObj = indianStates.find(s => s.code === stateCode);
  const texture = diyTests.texture || 'loam';
  const ph = diyTests.ph || 'neutral';
  const salinity = diyTests.salinity || 'none';
  const waterAbsorption = diyTests.waterAbsorption || 'moderate';
  const organicMatter = diyTests.organicMatter || 'medium';

  const scored = cropDatabase
    .filter(c => season === 'All' || c.season === season)
    .map(crop => {
      let match = 50;
      const reasons = [];

      if (crop.textures.includes(texture)) {
        match += 20;
      } else {
        match -= 15;
        reasons.push(`Prefers ${crop.textures.join('/')} texture over ${texture}`);
      }

      if (crop.phIdeal.includes(ph)) {
        match += 15;
      } else {
        match -= 20;
        reasons.push(`Sensitive to ${ph} pH`);
      }

      if (salinity === 'high') {
        if (crop.saltTolerance === 'high') {
          match += 15;
        } else if (crop.saltTolerance === 'low') {
          match -= 35;
          reasons.push('Low salt tolerance — damaged by white salt crust');
        } else {
          match -= 10;
        }
      } else {
        match += 5;
      }

      if (waterAbsorption === 'poor' && crop.waterNeed === 'low' && crop.id !== 'rice') {
        match -= 12;
        reasons.push('Root rot risk in compacted poorly draining soil');
      } else if (texture === 'sandy' && crop.waterNeed === 'high') {
        match -= 25;
        reasons.push('Needs too much water for fast-draining sandy soil');
      } else {
        match += 5;
      }

      if (crop.states.includes(stateCode)) {
        match += 10;
      }

      if (organicMatter === 'low' && crop.nitrogenFixer) {
        match += 8;
      }

      return {
        ...crop,
        matchPct: Math.max(15, Math.min(99, match)),
        avoidReason: reasons[0] || '',
      };
    })
    .sort((a, b) => b.matchPct - a.matchPct);

  const primary = scored.filter(c => c.matchPct >= 75).slice(0, 6);
  const secondary = scored.filter(c => c.matchPct >= 55 && c.matchPct < 75).slice(0, 4);
  const avoid = scored.filter(c => c.matchPct < 55 || c.avoidReason).slice(-4).reverse();

  const dynamicTips = [];
  if (salinity === 'high') {
    dynamicTips.push('High salinity detected: prioritize salt-tolerant Barley, Mustard, or Dhaincha green manure before planting pulses.');
  } else if (ph === 'acidic') {
    dynamicTips.push('Acidic soil detected: broadcast 200-300 kg/acre Chulha wood ash 2 weeks before sowing to unlock Phosphorus.');
  } else if (ph === 'alkaline') {
    dynamicTips.push('Alkaline soil detected: drench with 10L/acre sour buttermilk + green leaf mulch to buffer pH.');
  }
  if (texture === 'sandy') {
    dynamicTips.push('Sandy texture drains fast: apply 5 cm straw mulching (Achhadan) to cut irrigation demand by 40%.');
  } else if (texture === 'clay') {
    dynamicTips.push('Clayey texture holds moisture well: avoid over-watering and form raised beds if water pools.');
  }
  if (organicMatter === 'low') {
    dynamicTips.push('Low organic matter: include a Nitrogen-fixing legume (Soybean, Chickpea, or Moong) in your rotation.');
  }
  if (dynamicTips.length === 0) {
    dynamicTips.push('Balanced living soil! Maintain fertility with 200L/acre Jeevamrut every 15 days and Beejamrut seed priming.');
  }

  return {
    stateName: stateObj ? (stateObj.name + ' (' + stateObj.zone + ')') : 'India Agro-Zone',
    primary,
    secondary,
    avoid,
    seasonTip: dynamicTips.join(' '),
  };
}
