/**
 * Structural engineering calculation engine for RCC Isolated Footings based on IS 456:2000.
 */

export interface FoundationInputs {
  foundationId: string;
  columnWidth: number; // mm (parallel to B)
  columnDepth: number; // mm (parallel to L)
  axialLoad: number; // kN (Service)
  sbc: number; // kN/m² (Safe Bearing Capacity)
  footingLength: number; // mm (L)
  footingWidth: number; // mm (B)
  overallDepth: number; // mm (D)
  clearCover: number; // mm
  concreteGrade: number;
  steelGrade: string;
  providedMainL: { dia: number; spacing: number };
  providedMainB: { dia: number; spacing: number };
}

export interface FoundationResult {
  effectiveDepth: number;
  areaProvided: number; // m²
  netPressure: number; // kN/m² (Factored)
  analysis: {
    criticalMomentL: number; // kNm
    criticalMomentB: number; // kNm
    oneWayShearForce: number; // kN
    punchingShearForce: number; // kN
  };
  reinforcement: {
    astRequiredL: number;
    astRequiredB: number;
    astProvidedL: number;
    astProvidedB: number;
    status: 'Safe' | 'Unsafe';
  };
  checks: {
    bearing: {
      actual: number;
      allowed: number;
      status: 'Safe' | 'Unsafe';
    };
    oneWayShear: {
      tau_v: number;
      tau_c: number;
      status: 'Safe' | 'Unsafe';
    };
    punchingShear: {
      tau_v: number;
      tau_c: number;
      status: 'Safe' | 'Unsafe';
    };
    depth: {
      required: number;
      provided: number;
      status: 'Safe' | 'Unsafe';
    }
  };
  overallStatus: 'Safe' | 'Unsafe';
}

export function calculateFoundation(inputs: FoundationInputs): FoundationResult {
  const L = inputs.footingLength / 1000; // m
  const B = inputs.footingWidth / 1000; // m
  const a = inputs.columnDepth / 1000; // m (column dim parallel to L)
  const b = inputs.columnWidth / 1000; // m (column dim parallel to B)
  const P = inputs.axialLoad;
  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);
  const D = inputs.overallDepth;
  const cover = inputs.clearCover;
  
  // Effective depth (average)
  const d = D - cover - 12; // Assuming 12mm bars
  const area = L * B;

  // 1. Bearing Capacity Check (Service Load)
  // Total load = Load + ~10% self weight
  const totalServiceLoad = P * 1.1;
  const actualPressure = area > 0 ? totalServiceLoad / area : 0;
  const bearingStatus = actualPressure <= inputs.sbc ? 'Safe' : 'Unsafe';

  // 2. Net Upward Factored Pressure (For Concrete Design)
  const Pu = 1.5 * P;
  const qu = area > 0 ? Pu / area : 0;

  // 3. Bending Moment at Column Face
  // Moment about X-X (parallel to B, critical for reinforcement in L direction)
  const projectionL = (L - a) / 2;
  const MuL = (qu * B * projectionL * projectionL) / 2;

  // Moment about Y-Y (parallel to L, critical for reinforcement in B direction)
  const projectionB = (B - b) / 2;
  const MuB = (qu * L * projectionB * projectionB) / 2;

  const maxMu = Math.max(MuL, MuB);

  // 4. Depth Check (Bending)
  let Q = 0.138;
  if (fy >= 500) Q = 0.133;
  if (fy >= 550) Q = 0.131;
  // d_req = sqrt(Mu / (Q * fck * width))
  // For footing, we check per meter width or total width. Let's check per meter.
  const d_req = Math.sqrt((maxMu * 10**6) / (Q * fck * (maxMu === MuL ? B*1000 : L*1000)));

  // 5. One-Way Shear at distance 'd' from face
  const critL = projectionL - (d / 1000);
  const V1 = critL > 0 ? qu * B * critL : 0;
  const tau_v1 = (V1 * 1000) / (B * 1000 * d);
  // tau_c approx for footing (pt ~ 0.2%)
  const tau_c = 0.32; // Simplified
  const oneWayStatus = tau_v1 <= tau_c ? 'Safe' : 'Unsafe';

  // 6. Punching Shear (Two-Way Shear) at distance 'd/2' from face
  const critA = a + (d / 1000);
  const critB = b + (d / 1000);
  const Vp = qu * (area - critA * critB);
  const perimeter = 2 * (critA + critB) * 1000;
  const tau_vp = (Vp * 1000) / (perimeter * d);
  
  const ks = Math.min(0.5 + (b/a), 1.0);
  const tau_c_punch = ks * 0.25 * Math.sqrt(fck);
  const punchingStatus = tau_vp <= tau_c_punch ? 'Safe' : 'Unsafe';

  // 7. Reinforcement
  const calculateAst = (Mu: number, width: number) => {
    const term = 1 - (4.6 * Mu * 10**6) / (fck * width * d**2);
    if (term < 0) return 0;
    return (0.5 * fck / fy) * (1 - Math.sqrt(term)) * width * d;
  };

  const astMin = 0.0012 * (maxMu === MuL ? B*1000 : L*1000) * D;
  const astL = Math.max(calculateAst(MuL, B * 1000), astMin);
  const astB = Math.max(calculateAst(MuB, L * 1000), astMin);

  const barAreaL = (Math.PI * inputs.providedMainL.dia**2) / 4;
  const astProvL = (B * 1000 / inputs.providedMainL.spacing) * barAreaL;

  const barAreaB = (Math.PI * inputs.providedMainB.dia**2) / 4;
  const astProvB = (L * 1000 / inputs.providedMainB.spacing) * barAreaB;

  const reinfStatus = (astProvL >= astL && astProvB >= astB) ? 'Safe' : 'Unsafe';

  return {
    effectiveDepth: d,
    areaProvided: area,
    netPressure: qu,
    analysis: {
      criticalMomentL: MuL,
      criticalMomentB: MuB,
      oneWayShearForce: V1,
      punchingShearForce: Vp
    },
    reinforcement: {
      astRequiredL: astL,
      astRequiredB: astB,
      astProvidedL: astProvL,
      astProvidedB: astProvB,
      status: reinfStatus
    },
    checks: {
      bearing: { actual: actualPressure, allowed: inputs.sbc, status: bearingStatus },
      oneWayShear: { tau_v: tau_v1, tau_c, status: oneWayStatus },
      punchingShear: { tau_v: tau_vp, tau_c: tau_c_punch, status: punchingStatus },
      depth: { required: d_req, provided: d, status: d >= d_req ? 'Safe' : 'Unsafe' }
    },
    overallStatus: (bearingStatus === 'Safe' && oneWayStatus === 'Safe' && punchingStatus === 'Safe' && reinfStatus === 'Safe' && d >= d_req) ? 'Safe' : 'Unsafe'
  };
}
