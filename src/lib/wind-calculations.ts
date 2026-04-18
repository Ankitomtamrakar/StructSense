'use client';
/**
 * Structural engineering calculation engine for Dynamic Wind Analysis based on IS 875 (Part 3): 2015.
 * Implements Gust Factor (Peak Factor) Method as per Clause 10.
 */

export type WindStructureType = 'Welded Steel Structures' | 'Bolted Steel Structures / RCC Structures' | 'Prestressed Concrete Structures';

export interface WindInputs {
  windId: string;
  buildingHeight: number; // h (m)
  buildingBreadth: number; // b (m) - transverse to wind (X)
  buildingDepth: number; // d (m) - parallel to wind (Y)
  floorHeight: number; // m
  basicWindSpeed: number; // Vb (m/s)
  terrainCategory: 1 | 2 | 3 | 4;
  k1: number; // Probability factor
  k3: number; // Topography factor
  k4: number; // Importance factor
  ka: number; // Area averaging factor
  kd: number; // Directionality factor
  kc: number; // Combination factor
  cf: number; // Force Coefficient
  dampingRatio: number; // beta (0.016 for RCC, 0.01 for Steel)
  naturalFrequencyX: number; // fa_x (Hz) - Along wind
  naturalFrequencyY: number; // fa_y (Hz) - Across wind
  structureType: WindStructureType;
  customHeights?: number[]; 
}

export interface FloorLevel {
  level: number;
  height: number; // z (m)
  k2: number;
  k2_bar: number; // hourly mean k2
  vz: number; // Design wind speed (m/s)
  vzd: number; // Hourly mean wind speed (m/s)
  iz: number; // Turbulence intensity
  bs: number; // Background factor
  phi: number; // Second order turbulence factor
  G: number; // Gust factor
  pz_bar: number; // Mean design wind pressure (kN/m2)
  force: number; // Design wind force (kN)
}

export interface WindResult {
  levels: FloorLevel[];
  globalParams: {
    heightRatio: number; // h/min(b,d)
    isDynamicRequired: boolean;
    L_h: number; // integral length scale
    gv: number; // peak factor for upwind velocity
    gR: number; // peak factor for resonant response
    SE: number; // Size reduction * Spectrum (for display)
    z0: number; // Aerodynamic roughness height
    r: number; // Roughness factor
    vzd_h: number; // Mean speed at h
    iz_h: number; // Turbulence intensity at height h
    N: number; // Reduced frequency
    E: number; // Spectrum density
    S: number; // Size reduction factor
    b_avg: number; // Average breadth
  };
}

/**
 * k2 Factor lookup based on Table 2 of IS 875 (Part 3): 2015
 */
function getK2(z: number, category: 1 | 2 | 3 | 4): number {
  const table = {
    1: [[10, 1.05], [15, 1.09], [20, 1.12], [30, 1.15], [50, 1.20], [100, 1.26], [150, 1.30], [200, 1.34], [250, 1.37], [300, 1.40], [400, 1.45], [500, 1.49]],
    2: [[10, 1.00], [15, 1.05], [20, 1.07], [30, 1.12], [50, 1.17], [100, 1.24], [150, 1.28], [200, 1.32], [250, 1.35], [300, 1.38], [400, 1.43], [500, 1.47]],
    3: [[10, 0.91], [15, 0.97], [20, 1.01], [30, 1.06], [50, 1.12], [100, 1.20], [150, 1.24], [200, 1.27], [250, 1.31], [300, 1.34], [400, 1.39], [500, 1.43]],
    4: [[10, 0.80], [15, 0.80], [20, 0.80], [30, 0.97], [50, 1.02], [100, 1.12], [150, 1.17], [200, 1.21], [250, 1.24], [300, 1.27], [400, 1.33], [500, 1.37]],
  };

  const points = table[category];
  if (z <= points[0][0]) return points[0][1];
  if (z >= points[points.length - 1][0]) return points[points.length - 1][1];

  for (let i = 0; i < points.length - 1; i++) {
    if (z >= points[i][0] && z <= points[i + 1][0]) {
      const x1 = points[i][0], y1 = points[i][1];
      const x2 = points[i + 1][0], y2 = points[i + 1][1];
      return y1 + (y2 - y1) * (z - x1) / (x2 - x1);
    }
  }
  return 1.0;
}

export function calculateWind(inputs: WindInputs): WindResult {
  const { buildingHeight: h, buildingBreadth: b, basicWindSpeed: Vb, terrainCategory: cat } = inputs;
  
  const minDim = Math.min(b, inputs.buildingDepth);
  const heightRatio = h / minDim;
  const fa = inputs.naturalFrequencyX;
  const isDynamicRequired = heightRatio >= 5 || fa < 1.0;

  const b_avg = b;

  // 1. Aerodynamic Roughness Height z0 (Cl 6.3.2.1)
  const z0_map = { 1: 0.002, 2: 0.02, 3: 0.2, 4: 2.0 };
  const z0 = z0_map[cat];

  // 2. Turbulence intensity at height h (Cl 6.5)
  // Reference: IS 875 Part 3 Cl. 6.5 (a) and (d)
  function getiz(z:number):number
  {
    // Iz,1 = 0.3507 - 0.0535 * log10(z / z0,1)
    // Note: z0,1 for Category 1 is 0.002m
    const Iz1 = 0.3507 - 0.0535 * Math.log10(z / 0.002);

    // Iz,4 = 0.466 - 0.1358 * log10(z / z0,4)
    // Note: z0,4 for Category 4 is 2.0m
    const Iz4 = 0.466 - 0.1358 * Math.log10(z / 2.0);

    // Determine the final Turbulence Intensity (iz_h) based on selected category
    switch (cat) {
    case 1:
      return Iz1;
    case 2:
      // Iz,2 = Iz,1 + 1/7 * (Iz,4 - Iz,1)
      return Iz1 + (1 / 7) * (Iz4 - Iz1);
    case 3:
      // Iz,3 = Iz,1 + 3/7 * (Iz,4 - Iz,1)
      return Iz1 + (3 / 7) * (Iz4 - Iz1);
    case 4:
      return Iz4;
    default:
      return Iz1; // Default fallback
    }
  }

  const iz_h = getiz(h);

  // 3. Roughness Factor r (Cl 10.2 / Table 33)
  const r = 2*iz_h;

  // 4. Mean Design Speed at h (Vz,d,h)
  function getK2Bar(z: number): number {
    return 0.1423 * Math.log(z / z0) * Math.pow(z0, 0.0706);
  }
  const vzd_h = Vb * inputs.k1 * getK2Bar(h) * (inputs.k3 || 1.0) * (inputs.k4 || 1.0);
  
  // 5. Effective Turbulence Length Scale Lh (Cl 10.2)
  const ell = cat === 4 ? 70 : 85;
  const L_h = ell * Math.pow(h / 10, 0.25);

  // 6. Reduced Frequency (N) and Spectrum (E)
  const N = (fa * L_h) / vzd_h;
  const E = (Math.PI * N) / Math.pow(1 + 70.8 * Math.pow(N, 2), 5 / 6);
  
  // 7. Size Reduction Factor (S)
  const S = 1 / ((1 + 3.5 * fa * h / vzd_h) * (1 + 4 * fa * b_avg / vzd_h));
  
  // 8. Peak factors
  const gv = (cat === 1 || cat === 2) ? 3.0 : 4.0; // Upwind peak factor
  const T = 3600; // 1 hour analysis time
  const gR = Math.sqrt(2 * Math.log(fa*T));

  // Determine floor levels: if custom heights exist, use them. Otherwise generate from floorHeight.
  const numFloors = (inputs.customHeights && inputs.customHeights.length > 0)
    ? inputs.customHeights.length
    : Math.ceil(h / (inputs.floorHeight || 3.0));
  
  const levels: FloorLevel[] = [];

  for (let i = 1; i <= numFloors; i++) {
    const z = (inputs.customHeights && inputs.customHeights[i - 1] !== undefined)
      ? inputs.customHeights[i - 1]
      : i * (inputs.floorHeight || 3.0);

    const k2 = getK2(z, cat);
    const k2_bar = getK2Bar(z);

    const vz = Vb * inputs.k1 * k2 * (inputs.k3 || 1.0) * (inputs.k4 || 1.0);
    const vzd = Vb * inputs.k1 * k2_bar * (inputs.k3 || 1.0) * (inputs.k4 || 1.0);

    const Iz = getiz(z);

    // Height Factor for Resonant Response
    const Hs = 1 + Math.pow(z/h, 2);
     
    // Background Factor (Bs) at this level
    // Calculated as: Bs = 1 / (1 + sqrt(0.26 * (h-z)^2 + 0.26*bsh^2) / Lh)
    // bsh = average breadth of building between height z and h. Assumed b_avg.
    const Bs = 1 / (1 + Math.sqrt(0.26 * Math.pow(h - z, 2) + 0.26 * Math.pow(b_avg, 2)) / L_h);

    // Factor to account for second order turbulence intensity (phi)
    const phi = (gv * iz_h * Math.sqrt(Bs)) / 2;

    // Calculate Gust Factor G for this level per Clause 10.2
    const dynamicPart = (Hs * Math.pow(gR, 2) * S * E) / (inputs.dampingRatio || 0.016);
    const backgroundPart = Math.pow(gv, 2) * Bs * Math.pow(phi, 2);
    const G = 1 + r * Math.sqrt(backgroundPart + dynamicPart);

    const pz_bar = 0.6 * Math.pow(vzd, 2) / 1000; // kN/m2
    
    // F = Cf * Ae * pz * G
    const designPressure = pz_bar * G * (inputs.ka || 1.0) * (inputs.kd || 1.0) * (inputs.kc || 1.0);
    
    const area = b * (inputs.floorHeight || 3.0);
    const force = (inputs.cf || 1.2) * designPressure * area;

    levels.push({
      level: i,
      height: z,
      k2,
      k2_bar,
      vz,
      vzd,
      iz: Iz,
      bs: Bs,
      phi,
      G,
      pz_bar,
      force
    });
  }

  return {
    levels,
    globalParams: {
      heightRatio,
      isDynamicRequired,
      L_h,
      gv,
      gR,
      SE: S * E,
      z0,
      r,
      vzd_h,
      iz_h,
      N,
      E,
      S,
      b_avg
    }
  };
}