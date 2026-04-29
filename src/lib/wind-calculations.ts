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
  numberOfStoreys?: number; 
  basicWindSpeed: number; // Vb (m/s)
  terrainCategory: 1 | 2 | 3 | 4;
  k1: number; 
  k3: number; 
  k4: number; 
  ka: number; 
  kd: number; 
  kc: number; 
  cf: number; 
  dampingRatio: number; // beta
  naturalFrequencyX: number; // fa_x (Hz)
  naturalFrequencyY: number; // fa_y (Hz)
  structureType: WindStructureType;
  customHeights?: number[]; 
}

export interface FloorLevel {
  level: number;
  height: number; 
  k2: number;
  k2_bar: number; 
  vz: number; 
  vzd: number; 
  iz: number; 
  bs: number; 
  hs: number;
  phi: number; 
  G: number; 
  pz_bar: number; 
  forceAlong: number; 
  forceAcross: number; 
}

export interface WindResult {
  levels: FloorLevel[];
  globalParams: {
    heightRatio: number; 
    isDynamicRequired: boolean;
    L_h: number; 
    gv: number; 
    gR: number; 
    SE: number; 
    z0: number; 
    r: number; 
    vzd_h: number; 
    iz_h: number; 
    N: number; 
    E: number; 
    S: number; 
    b_avg: number; 
  };
}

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
  const rho = 1.225; // Standard air density

  const z0_map = { 1: 0.002, 2: 0.02, 3: 0.2, 4: 2.0 };
  const z0 = z0_map[cat];

  function getiz(z: number): number {
    const Iz1 = 0.3507 - 0.0535 * Math.log10(Math.max(z, 0.1) / 0.002);
    const Iz4 = 0.466 - 0.1358 * Math.log10(Math.max(z, 0.1) / 2.0);
    switch (cat) {
      case 1: return Iz1;
      case 2: return Iz1 + (1 / 7) * (Iz4 - Iz1);
      case 3: return Iz1 + (3 / 7) * (Iz4 - Iz1);
      case 4: return Iz4;
      default: return Iz1;
    }
  }

  const iz_h = getiz(h > 0 ? h : 10);
  const r = 2 * iz_h;

  function getK2Bar(z: number): number {
    return 0.1423 * Math.log(Math.max(z, 0.1) / z0) * Math.pow(z0, 0.0706);
  }
  const vzd_h = Vb * inputs.k1 * getK2Bar(h > 0 ? h : 10) * (inputs.k3 || 1.0) * (inputs.k4 || 1.0);
  const ell = cat === 4 ? 70 : 85;
  const L_h = ell * Math.pow((h > 0 ? h : 10) / 10, 0.25);
  const N = (fa_x * L_h) / (vzd_h || 1);
  const E = (Math.PI * N) / Math.pow(1 + 70.8 * Math.pow(N, 2), 5 / 6);
  const S = 1 / ((1 + 3.5 * fa_x * (h || 10) / (vzd_h || 1)) * (1 + 4 * fa_x * (b || 10) / (vzd_h || 1)));
  const gv = (cat === 1 || cat === 2) ? 3.0 : 4.0;
  const T = 3600;
  const gR = Math.sqrt(2 * Math.log(Math.max(1.1, fa_x * T)));

  /**
   * ACROSS-WIND CALCULATIONS (Cl 10.3)
   * Refined estimation for buildings to prevent over-inflation.
   */
  const ratio_db = b > 0 ? d / b : 1;
  const Un = fa_y > 0 && b > 0 ? vzd_h / (fa_y * b) : 0; // Reduced Velocity
  
  // RMS Across-wind Force Coefficient estimation based on d/b
  let Cfs_rms = 0.08; 
  if (ratio_db <= 0.5) Cfs_rms = 0.10;
  else if (ratio_db >= 2.0) Cfs_rms = 0.04;
  else Cfs_rms = 0.10 - (ratio_db - 0.5) * (0.06 / 1.5);

  // Across-wind spectral density factor Sy (Simplified empirical response)
  const Sy = (0.05 * Un) / (1 + 0.05 * Math.pow(Un, 2)); 
  const acrossResonantMultiplier = Math.sqrt(Math.PI * Sy / (inputs.dampingRatio || 0.02));
  
  // Peak across-wind base shear derived from resonant response
  const peak_across_base_shear = 0.5 * rho * Math.pow(vzd_h, 2) * b * h * Cfs_rms * acrossResonantMultiplier * gR;

  const numFloors = (inputs.customHeights && inputs.customHeights.length > 0)
    ? inputs.customHeights.length
    : (inputs.numberOfStoreys && inputs.numberOfStoreys > 0)
      ? inputs.numberOfStoreys
      : 0;
  
  const levels: FloorLevel[] = [];
  const heightList = Array.from({ length: numFloors }, (_, i) => {
    return (inputs.customHeights && inputs.customHeights[i] !== undefined)
      ? inputs.customHeights[i]
      : (i + 1) * (inputs.floorHeight || 3.0);
  });

  const sumH = heightList.reduce((acc, curr) => acc + curr, 0);

  for (let i = 1; i <= numFloors; i++) {
    const z = heightList[i-1];
    const k2 = getK2(z, cat);
    const k2_bar = getK2Bar(z);
    const vzd = Vb * inputs.k1 * k2_bar * (inputs.k3 || 1.0) * (inputs.k4 || 1.0);
    const Bs = 1 / (1 + Math.sqrt(0.26 * Math.pow((h || 10) - z, 2) + 0.46 * Math.pow(b || 10, 2)) / L_h);
    const phi = (gv * iz_h * Math.sqrt(Bs)) / 2;
    const Hs = 1 + Math.pow(z/(h || 10), 2);
    const dynamicPart = (Hs * Math.pow(gR, 2) * S * E) / (inputs.dampingRatio || 0.02);
    const backgroundPart = Math.pow(gv, 2) * Bs * Math.pow(1+phi, 2);
    const G = 1 + r * Math.sqrt(backgroundPart + dynamicPart);
    const pz_bar = 0.6 * Math.pow(vzd, 2) / 1000;
    const designPressure = pz_bar * G * (inputs.ka || 1.0) * (inputs.kd || 1.0) * (inputs.kc || 1.0);
    const floorArea = b * (inputs.floorHeight || 3.0);
    const forceAlong = (inputs.cf || 1.3) * designPressure * floorArea;
    
    // Distribute across-wind force proportionally with height
    const forceAcross = peak_across_base_shear * (z / (sumH || 1));

    levels.push({
      level: i, height: z, k2, k2_bar, vz: Vb * inputs.k1 * k2 * inputs.k3 * inputs.k4,
      vzd, iz: getiz(z), bs: Bs, hs: Hs, phi, G, pz_bar, forceAlong, forceAcross
    });
  }

  return {
    levels,
    globalParams: { heightRatio, isDynamicRequired, L_h, gv, gR, SE: S * E, z0, r, vzd_h, iz_h, N, E, S, b_avg: b }
  };
}
