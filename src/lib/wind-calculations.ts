'use client';
/**
 * Structural engineering calculation engine for Dynamic Wind Analysis based on IS 875 (Part 3): 2015.
 * Implements Gust Factor Method (Cl 10.2) and Across-wind Response (Cl 10.3).
 */

export type WindStructureType = 'Welded Steel Structures' | 'Bolted Steel Structures / RCC Structures' | 'Prestressed Concrete Structures';

export interface WindInputs {
  windId: string;
  buildingHeight: number; // h (m)
  buildingBreadth: number; // b (m) - transverse to wind (X)
  buildingDepth: number; // d (m) - parallel to wind (Y)
  floorHeight: number; // m
  numberOfStoreys?: number; // Explicit control for table rows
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
  forceAlong: number; // Design wind force (kN) - Along Wind
  forceAcross: number; // Design wind force (kN) - Across Wind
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
  const { buildingHeight: h, buildingBreadth: b, buildingDepth: d, basicWindSpeed: Vb, terrainCategory: cat } = inputs;
  
  const minDim = Math.min(b, d);
  const heightRatio = minDim > 0 ? h / minDim : 0;
  const fa_x = inputs.naturalFrequencyX || 0.1; 
  const fa_y = inputs.naturalFrequencyY || 0.1;
  const isDynamicRequired = heightRatio >= 5 || fa_x < 1.0;

  const b_avg = b;
  const rho = 1.2; // air density kg/m3

  // 1. Aerodynamic Roughness Height z0 (Cl 6.3.2.1)
  const z0_map = { 1: 0.002, 2: 0.02, 3: 0.2, 4: 2.0 };
  const z0 = z0_map[cat];

  // 2. Turbulence intensity at height h (Cl 6.5)
  function getiz(z:number):number
  {
    const Iz1 = 0.3507 - 0.0535 * Math.log10(z / 0.002);
    const Iz4 = 0.466 - 0.1358 * Math.log10(z / 2.0);
    switch (cat) {
    case 1: return Iz1;
    case 2: return Iz1 + (1 / 7) * (Iz4 - Iz1);
    case 3: return Iz1 + (3 / 7) * (Iz4 - Iz1);
    case 4: return Iz4;
    default: return Iz1;
    }
  }

  const iz_h = getiz(h > 0 ? h : 10);

  // 3. Roughness Factor r (Cl 10.2 / Table 33)
  const r = 2*iz_h;

  // 4. Mean Design Speed at h (Vz,d,h)
  function getK2Bar(z: number): number {
    return 0.1423 * Math.log(z > 0 ? z / z0 : 10 / z0) * Math.pow(z0, 0.0706);
  }
  const vzd_h = Vb * inputs.k1 * getK2Bar(h > 0 ? h : 10) * (inputs.k3 || 1.0) * (inputs.k4 || 1.0);
  
  // 5. Effective Turbulence Length Scale Lh (Cl 10.2)
  const ell = cat === 4 ? 70 : 85;
  const L_h = ell * Math.pow((h > 0 ? h : 10) / 10, 0.25);

  // 6. Reduced Frequency (N) and Spectrum (E)
  const N = (fa_x * L_h) / (vzd_h || 1);
  const E = (Math.PI * N) / Math.pow(1 + 70.8 * Math.pow(N, 2), 5 / 6);
  
  // 7. Size Reduction Factor (S)
  const S = 1 / ((1 + 3.5 * fa_x * (h || 10) / (vzd_h || 1)) * (1 + 4 * fa_x * (b_avg || 10) / (vzd_h || 1)));
  
  // 8. Peak factors
  const gv = (cat === 1 || cat === 2) ? 3.0 : 4.0;
  const T = 3600;
  const gR = Math.sqrt(2 * Math.log(Math.max(1.1, fa_x*T)));

  // ACROSS-WIND CALCULATIONS (Cl 10.3)
  const ratio_db = d / b;
  let Cfs = 0.5; // Across-wind force coefficient estimation
  if (ratio_db <= 0.5) Cfs = 0.8;
  else if (ratio_db >= 2.0) Cfs = 0.3;
  else Cfs = 0.8 - (ratio_db - 0.5) * (0.5 / 1.5);

  const vzd_h_y = vzd_h; // Use same mean speed at top
  const N_y = (fa_y * L_h) / (vzd_h_y || 1);
  const E_y = (Math.PI * N_y) / Math.pow(1 + 70.8 * Math.pow(N_y, 2), 5 / 6);
  
  // Peak across-wind base shear Vy (Simplified per floor distribution)
  const rms_across_shear = 0.5 * rho * Math.pow(vzd_h_y, 2) * b * h * Cfs * Math.sqrt(Math.PI * E_y / (inputs.dampingRatio || 0.02));
  const peak_across_base_shear = rms_across_shear * gR;

  // Determine floor levels
  const numFloors = (inputs.customHeights && inputs.customHeights.length > 0)
    ? inputs.customHeights.length
    : (inputs.numberOfStoreys && inputs.numberOfStoreys > 0)
      ? inputs.numberOfStoreys
      : 0;
  
  const levels: FloorLevel[] = [];
  let sumH = 0;
  const heightList = Array.from({ length: numFloors }, (_, i) => {
    const h_val = (inputs.customHeights && inputs.customHeights[i] !== undefined)
      ? inputs.customHeights[i]
      : (i + 1) * (inputs.floorHeight || 3.0);
    sumH += h_val;
    return h_val;
  });

  for (let i = 1; i <= numFloors; i++) {
    const z = heightList[i-1];

    const k2 = getK2(z, cat);
    const k2_bar = getK2Bar(z);

    const vz = Vb * inputs.k1 * k2 * (inputs.k3 || 1.0) * (inputs.k4 || 1.0);
    const vzd = Vb * inputs.k1 * k2_bar * (inputs.k3 || 1.0) * (inputs.k4 || 1.0);

    const Iz = getiz(z > 0 ? z : 1);
    const Hs = 1 + Math.pow(z/(h || 10), 2);
    const Bs = 1 / (1 + Math.sqrt(0.26 * Math.pow((h || 10) - z, 2) + 0.46 * Math.pow(b_avg || 10, 2)) / L_h);
    const phi = (gv * iz_h * Math.sqrt(Bs)) / 2;

    const dynamicPart = (Hs * Math.pow(gR, 2) * S * E) / (inputs.dampingRatio || 0.02);
    const backgroundPart = Math.pow(gv, 2) * Bs * Math.pow(1+phi, 2);
    const G = 1 + r * Math.sqrt(backgroundPart + dynamicPart);

    const pz_bar = 0.6 * Math.pow(vzd, 2) / 1000;
    const designPressure = pz_bar * G * (inputs.ka || 1.0) * (inputs.kd || 1.0) * (inputs.kc || 1.0);
    const area = (b_avg || 10) * (inputs.floorHeight || 3.0);
    const forceAlong = (inputs.cf || 1.3) * designPressure * area;

    // Across-wind force distribution (proportional to height)
    const forceAcross = peak_across_base_shear * (z / (sumH || 1));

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
      forceAlong,
      forceAcross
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
