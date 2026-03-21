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
  providedMain: { dia: number; count: number };
  providedTie: { dia: number; pitch: number };
}

export interface ColumnResult {
  axialCapacity: number; // Pu (kN)
  factoredLoad: number; // Pu_req (kN)
  minEccentricity: { ex: number; ey: number; limit_x: number; limit_y: number; status: 'Safe' | 'Unsafe' };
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

  // 1. Minimum Eccentricity (Cl 25.4)
  const ex = (L / 500) + (D / 30);
  const ey = (L / 500) + (b / 30);
  const limit_x = 0.05 * D;
  const limit_y = 0.05 * b;
  const eccSafe = ex <= Math.max(20, limit_x) && ey <= Math.max(20, limit_y);

  // 2. Axial Capacity (Cl 39.3)
  const astProv = inputs.providedMain.count * (Math.PI * inputs.providedMain.dia ** 2 / 4);
  const ac = (b * D) - astProv;
  const Pu_capacity = (0.4 * fck * ac + 0.67 * fy * astProv) / 1000; // kN

  // 3. Reinforcement Limits (Cl 26.5.3.1)
  const astMin = 0.008 * b * D;
  const astMax = 0.06 * b * D;
  const reinfSafe = astProv >= astMin && astProv <= astMax && Pu_capacity >= Pu_req;

  // 4. Lateral Ties (Cl 26.5.3.2)
  const minTieDia = Math.max(6, inputs.providedMain.dia / 4);
  const maxPitch = Math.min(b, D, 16 * inputs.providedMain.dia, 300);
  const tiesSafe = inputs.providedTie.dia >= minTieDia && inputs.providedTie.pitch <= maxPitch;

  return {
    axialCapacity: Pu_capacity,
    factoredLoad: Pu_req,
    minEccentricity: { ex, ey, limit_x, limit_y, status: eccSafe ? 'Safe' : 'Unsafe' },
    reinforcement: {
      astRequired: astMin, // Placeholder for actual required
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
    overallStatus: (reinfSafe && eccSafe && tiesSafe) ? 'Safe' : 'Unsafe'
  };
}
