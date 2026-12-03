import { indianStates } from '../data/indiaData';
import { predictSoilFromCoordinates } from '../data/regionalSoils';

const INDIA_BOUNDS = { minLat: 6.5, maxLat: 37.5, minLon: 68.0, maxLon: 97.5 };

export function validateGpsLocation(lat, lon) {
  const numLat = Number(lat);
  const numLon = Number(lon);

  if (
    Number.isNaN(numLat) ||
    Number.isNaN(numLon) ||
    numLat < INDIA_BOUNDS.minLat ||
    numLat > INDIA_BOUNDS.maxLat ||
    numLon < INDIA_BOUNDS.minLon ||
    numLon > INDIA_BOUNDS.maxLon
  ) {
    return { valid: false, verified: false, reason: 'outside_india', fallbackRequired: true };
  }

  const predicted = predictSoilFromCoordinates(numLat, numLon);
  return {
    valid: true,
    verified: true,
    lat: Number(numLat.toFixed(4)),
    lon: Number(numLon.toFixed(4)),
    baselineSoilId: predicted.id,
    regionLabel: predicted.regionEn,
    zone: 'India Verified Agro-Zone',
  };
}

export function validateManualLocation(stateCode, district) {
  const stateObj = indianStates.find(s => s.code === stateCode);
  const cleanDistrict = (district || '').trim();

  if (!stateObj) {
    return { valid: false, verified: false, errorKey: 'errState' };
  }
  if (cleanDistrict.length < 2 || /^\d+$/.test(cleanDistrict)) {
    return { valid: false, verified: false, errorKey: 'errDistrictValid' };
  }

  return {
    valid: true,
    verified: true,
    stateObj,
    district: cleanDistrict,
    baselineSoilId: stateObj.soils[0] || 'alluvial_loam',
    zone: stateObj.zone,
  };
}

export function matchIndianStateByName(rawState = '') {
  const clean = rawState.toLowerCase().trim();
  if (!clean) return null;
  return (
    indianStates.find(s => s.name.toLowerCase() === clean) ||
    indianStates.find(s => clean.includes(s.name.toLowerCase()) || s.name.toLowerCase().includes(clean)) ||
    null
  );
}

/**
 * Generates an embedded Google Maps URL for the verified coordinates or District/State
 */
export function getGoogleMapEmbedUrl({ lat, lon, district, stateName }) {
  if (lat && lon) {
    return `https://maps.google.com/maps?q=${lat},${lon}&z=12&output=embed`;
  }
  const query = encodeURIComponent(`${district || ''}, ${stateName || 'India'}, India`);
  return `https://maps.google.com/maps?q=${query}&z=10&output=embed`;
}

/**
 * Reverse-geocodes GPS coordinates into real Indian State & District (when online)
 */
export async function reverseGeocodeIndia(lat, lon) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data?.address || {};
    const stateObj = matchIndianStateByName(addr.state || addr.state_district || '');
    const districtName = addr.state_district || addr.county || addr.city || addr.town || addr.village || '';
    return {
      stateObj,
      district: districtName.replace(/\s+District$/i, '').trim(),
      displayName: data.display_name || '',
    };
  } catch {
    return null;
  }
}

/**
 * Searches real Indian cities, districts, villages, or pincodes via Nominatim
 */
export async function searchIndiaPlaces(query) {
  const q = (query || '').trim();
  if (q.length < 3) return [];
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?countrycodes=in&format=json&addressdetails=1&limit=5&q=${encodeURIComponent(q)}`
    );
    if (!res.ok) return [];
    const list = await res.json();
    return (list || []).map(item => {
      const addr = item.address || {};
      const stateObj = matchIndianStateByName(addr.state || '');
      const dist = (addr.state_district || addr.county || addr.city || addr.town || addr.village || item.name || '').replace(/\s+District$/i, '').trim();
      return {
        id: item.place_id,
        label: item.display_name,
        lat: Number(Number(item.lat).toFixed(4)),
        lon: Number(Number(item.lon).toFixed(4)),
        stateObj,
        district: dist,
      };
    });
  } catch {
    return [];
  }
}
