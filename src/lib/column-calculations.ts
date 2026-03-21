/**
 * Structural engineering calculation engine for RCC Columns based on IS 456:2000.
 */

export interface ColumnInputs {
  columnId: string;
  width: number; // mm (b)
  depth: number; // mm (D)
  length: number; // m (Unsupported length)
  concreteGrade: number;
  steelGrade: string;
  axialLoad: number; // kN (Service)
  momentMajor: number; // kNm (Service)
  momentMinor: number; // kNm (Service)
  providedMain: { dia: number; count: number };
  providedTie: { dia: number; pitch: number };
}

export interface ColumnResult {
  axialCapacity: number; // Pu (kN)
  factoredLoad: number; // Pu_req (kN)
  factoredMomentMajor: number; // Mux (kNm)
  factoredMomentMinor: number; // Muy (kNm)
  minEccentricity: { 
    ex: number; 
    ey: number; 
    limit_x: number; 
    limit_y: number; 
    status: 'Safe' | 'Unsafe';
    isWithinLimitState: boolean; // True if e <= 0.05D (valid for axial formula)
  };
  reinforcement: {
    astRequired: number;
    astMin: number;
    astMax: number;
    astProvided: number;
    status: 'Safe' | 'Unsafe';
  };
  ties: {
    minDia: number;
    maxPitch: number;
    status: 'Safe' | 'Unsafe';
  };
  overallStatus: 'Safe' | 'Unsafe';
}

export function calculateColumn(inputs: ColumnInputs): ColumnResult {
  const b = inputs.width;
  const D = inputs.depth;
  const L = inputs.length * 1000;
  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);
  
  const Pu_req = 1.5 * inputs.axialLoad;
  const Mux = 1.5 * (inputs.momentMajor || 0);
  const Muy = 1.5 * (inputs.momentMinor || 0);

  // 1. Eccentricity Calculations (Cl 25.4)
  const ex_min = (L / 500) + (b / 30);
  const ey_min = (L / 500) + (D / 30);
  
  // Eccentricity from applied moments
  const ex_mom = Pu_req > 0 ? (Muy / Pu_req) * 1000 : 0;
  const ey_mom = Pu_req > 0 ? (Mux / Pu_req) * 1000 : 0;

  const ex_final = Math.max(20, ex_min, ex_mom);
  const ey_final = Math.max(20, ey_min, ey_mom);

  const limit_x = 0.05 * b;
  const limit_y = 0.05 * D;

  // The formula Pu = 0.4fck.Ac + 0.67fy.Asc is valid only if e <= 0.05 * dimension
  const isWithinLimitState = ex_final <= limit_x && ey_final <= limit_y;
  const eccSafe = true; // Eccentricity itself is a parameter, but we check if it fits our simplified model

  // 2. Axial Capacity (Cl 39.3)
  const astProv = inputs.providedMain.count * (Math.PI * inputs.providedMain.dia ** 2 / 4);
  const ac = (b * D) - astProv;
  const Pu_capacity = (0.4 * fck * ac + 0.67 * fy * astProv) / 1000; // kN

  // 3. Reinforcement Limits (Cl 26.5.3.1)
  const astMin = 0.008 * b * D;
  const astMax = 0.06 * b * D;
  const reinfSafe = astProv >= astMin && astProv <= astMax && Pu_capacity >= Pu_req && isWithinLimitState;

  // 4. Lateral Ties (Cl 26.5.3.2)
  const minTieDia = Math.max(6, inputs.providedMain.dia / 4);
  const maxPitch = Math.min(b, D, 16 * inputs.providedMain.dia, 300);
  const tiesSafe = inputs.providedTie.dia >= minTieDia && inputs.providedTie.pitch <= maxPitch;

  return {
    axialCapacity: Pu_capacity,
    factoredLoad: Pu_req,
    factoredMomentMajor: Mux,
    factoredMomentMinor: Muy,
    minEccentricity: { 
      ex: ex_final, 
      ey: ey_final, 
      limit_x, 
      limit_y, 
      status: isWithinLimitState ? 'Safe' : 'Unsafe',
      isWithinLimitState
    },
    reinforcement: {
      astRequired: astMin,
      astMin,
      astMax,
      astProvided: astProv,
      status: reinfSafe ? 'Safe' : 'Unsafe'
    },
    ties: {
      minDia: minTieDia,
      maxPitch,
      status: tiesSafe ? 'Safe' : 'Unsafe'
    },
    overallStatus: (reinfSafe && tiesSafe && isWithinLimitState) ? 'Safe' : 'Unsafe'
  };
}
