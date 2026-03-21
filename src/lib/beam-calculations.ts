/**
 * Structural engineering calculation engine for RCC Beams based on IS 456:2000.
 */

export interface BeamInputs {
  beamId: string;
  span: number; // m
  width: number; // mm
  depth: number; // mm
  clearCover: number; // mm
  concreteGrade: number;
  steelGrade: string;
  udl: number; // kN/m (Service)
  pointLoads: { magnitude: number; location: number }[];
  providedMain: { dia: number; count: number };
  providedShear: { dia: number; legs: number; spacing: number };
}

export interface BeamResult {
  effectiveDepth: number;
  loads: {
    factoredUdl: number;
    totalFactoredLoad: number;
  };
  analysis: {
    ra: number;
    rb: number;
    maxMu: number;
    maxVu: number;
    maxMuLocation: number;
  };
  reinforcement: {
    astRequired: number;
    astMin: number;
    astProvided: number;
    status: 'Safe' | 'Unsafe';
  };
  checks: {
    depth: {
      required: number;
      provided: number;
      status: 'Safe' | 'Unsafe';
    };
    shear: {
      tau_v: number;
      tau_c: number;
      asv_sv_req: number;
      asv_sv_prov: number;
      status: 'Safe' | 'Unsafe';
    };
  };
}

export function calculateBeam(inputs: BeamInputs): BeamResult {
  const b = inputs.width;
  const d = inputs.depth - inputs.clearCover - (inputs.providedMain.dia / 2);
  const L = inputs.span;
  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);

  // 1. Reactions & Moments
  const wu = 1.5 * inputs.udl;
  let totalLoad = wu * L;
  let sumMomentsA = (wu * L * L) / 2;

  inputs.pointLoads.forEach(p => {
    const Pu = 1.5 * p.magnitude;
    totalLoad += Pu;
    sumMomentsA += Pu * p.location;
  });

  const rb = sumMomentsA / L;
  const ra = totalLoad - rb;

  // Analysis for Max Moment (Simplified for UDL + Points)
  // We use the discretization logic for the diagram, but here we estimate
  const points = 100;
  let maxMu = 0;
  let maxVu = Math.max(ra, rb);
  let maxMuLoc = 0;

  for (let i = 0; i <= points; i++) {
    const x = (i / points) * L;
    let vx = ra - (wu * x);
    let mx = (ra * x) - (wu * x * x / 2);
    
    inputs.pointLoads.forEach(p => {
      if (x > p.location) {
        vx -= 1.5 * p.magnitude;
        mx -= 1.5 * p.magnitude * (x - p.location);
      }
    });

    if (mx > maxMu) {
      maxMu = mx;
      maxMuLoc = x;
    }
  }

  // 2. Depth Check
  let Q = 0.138;
  if (fy >= 550) Q = 0.131;
  else if (fy >= 500) Q = 0.133;
  const d_req = Math.sqrt((maxMu * 10 ** 6) / (Q * fck * b));

  // 3. Reinforcement
  const term = 1 - (4.6 * maxMu * 10 ** 6) / (fck * b * d ** 2);
  let astReq = 0;
  if (term >= 0) {
    astReq = (0.5 * fck / fy) * (1 - Math.sqrt(term)) * b * d;
  }
  const astMin = (0.85 * b * d) / fy;
  const finalAstReq = Math.max(astReq, astMin);
  const astProv = inputs.providedMain.count * (Math.PI * inputs.providedMain.dia ** 2 / 4);

  // 4. Shear Check
  const tau_v = (maxVu * 1000) / (b * d);
  const pt = (astProv / (b * d)) * 100;
  // Simplified tau_c (M20 grade)
  const tau_c = 0.36; // Placeholder for exact table lookup
  
  const vus = Math.max(0, (maxVu * 1000) - (tau_c * b * d));
  const asv_sv_req = vus / (0.87 * fy * d);
  const asv_prov = inputs.providedShear.legs * (Math.PI * inputs.providedShear.dia ** 2 / 4);
  const asv_sv_prov = asv_prov / inputs.providedShear.spacing;

  return {
    effectiveDepth: d,
    loads: { factoredUdl: wu, totalFactoredLoad: totalLoad },
    analysis: { ra, rb, maxMu, maxVu, maxMuLocation: maxMuLoc },
    reinforcement: {
      astRequired: finalAstReq,
      astMin,
      astProvided: astProv,
      status: astProv >= finalAstReq ? 'Safe' : 'Unsafe'
    },
    checks: {
      depth: { required: d_req, provided: d, status: d >= d_req ? 'Safe' : 'Unsafe' },
      shear: { 
        tau_v, 
        tau_c, 
        asv_sv_req, 
        asv_sv_prov, 
        status: asv_sv_prov >= asv_sv_req ? 'Safe' : 'Unsafe' 
      }
    }
  };
}
