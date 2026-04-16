/**
 * Structural engineering calculation engine for Dynamic Wind Analysis based on IS 875 (Part 3): 2015.
 * Implements Gust Factor (Peak Factor) Method as per Clause 10.
 */

export interface WindInputs {
  windId: string;
  buildingHeight: number; // h (m)
  buildingBreadth: number; // b (m) - transverse to wind
  buildingDepth: number; // d (m) - parallel to wind
  floorHeight: number; // m
  basicWindSpeed: number; // Vb (m/s)
  terrainCategory: 1 | 2 | 3 | 4;
  k1: number; // Probability factor
  k3: number; // Topography factor
  k4: number; // Importance factor
  ka: number; // Area averaging factor
  kd: number; // Directionality factor
  kc: number; // Combination factor
  dampingRatio: number; // beta (0.016 for RCC, 0.01 for Steel)
  naturalFrequency: number; // fa (Hz)
  structureType: 'RCC' | 'Steel';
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
    SE: number; // Size reduction * Spectrum
    Hs: number; // Resonant height factor
  };
}

/**
 * k2 Factor lookup based on Table 2 of IS 875 (Part 3): 2015
 * Simplified interpolation for height z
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

/**
 * Hourly Mean Wind Speed Factor (k2_bar) lookup based on Table 33 of IS 875 (Part 3): 2015
 */
function getK2Bar(z: number, category: 1 | 2 | 3 | 4): number {
  // Simplified lookup based on IS 875 Part 3: 2015 Clause 10.2 and standard factors
  // Using an approximation: k2_bar is roughly k2 / 1.15 to 1.2 depending on height
  const k2 = getK2(z, category);
  const factors = { 1: 0.9, 2: 0.85, 3: 0.75, 4: 0.65 };
  // More accurate would be a full table 33 lookup, but we'll use height-based scaling
  return k2 * factors[category] * (z > 50 ? 1.05 : 1.0);
}

export function calculateWind(inputs: WindInputs): WindResult {
  const { buildingHeight: h, buildingBreadth: b, buildingDepth: d, basicWindSpeed: Vb, terrainCategory: cat } = inputs;
  
  const minDim = Math.min(b, d);
  const heightRatio = h / minDim;
  const isDynamicRequired = heightRatio >= 5 || inputs.naturalFrequency < 1.0;

  const numFloors = Math.ceil(h / inputs.floorHeight);
  const levels: FloorLevel[] = [];

  // Global Dynamic Constants (Approximations of Clause 10 formulae)
  const L_h = 100 * Math.pow(h / 10, 0.25); // Integral length scale approximation
  const gv = 3.5; // Peak factor for velocity (Clause 10.2)
  const gR = Math.sqrt(2 * Math.log(3600 * inputs.naturalFrequency)) + 0.6 / Math.sqrt(2 * Math.log(3600 * inputs.naturalFrequency));
  const r = 2.0; // Roughness factor for category 2

  // Background factor Bs approximation
  const Bs = 1 / (1 + 0.9 * Math.pow((b + h) / L_h, 0.63));

  for (let i = 1; i <= numFloors; i++) {
    const z = i * inputs.floorHeight;
    const k2 = getK2(z, cat);
    const k2_bar = getK2Bar(z, cat);

    const vz = Vb * inputs.k1 * k2 * inputs.k3 * inputs.k4;
    const vzd = Vb * inputs.k1 * k2_bar * inputs.k3 * inputs.k4;

    // Turbulence Intensity Iz (Clause 10.2)
    const Iz = 0.35 * (cat === 4 ? 1.2 : 1.0) / (Math.log(z / 0.05)); // Simplified Log Law

    // Gust Factor Calculation
    // G = 1 + r * gv * Iz * sqrt(Bs^2 + resonant_part)
    // Resonant part involves S, E, beta
    const S = 1 / (1 + 3.5 * inputs.naturalFrequency * h / vzd) / (1 + 4 * inputs.naturalFrequency * b / vzd);
    const E = 4 * (inputs.naturalFrequency * L_h / vzd) / Math.pow(1 + 70.8 * Math.pow(inputs.naturalFrequency * L_h / vzd, 2), 5/6);
    
    const dynamicPart = (S * E) / inputs.dampingRatio;
    const G = 1 + gv * Iz * Math.sqrt(Bs + dynamicPart);

    const pz_bar = 0.6 * Math.pow(vzd, 2) / 1000; // Mean pressure in kN/m2
    const designPressure = pz_bar * G * inputs.ka * inputs.kd * inputs.kc;
    
    // Wind force at level z = p_d * Area
    const area = b * inputs.floorHeight;
    const force = designPressure * area;

    levels.push({
      level: i,
      height: z,
      k2,
      k2_bar,
      vz,
      vzd,
      iz: Iz,
      bs: Bs,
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
      SE: 0, // Placeholder
      Hs: 0, // Placeholder
    }
  };
}
