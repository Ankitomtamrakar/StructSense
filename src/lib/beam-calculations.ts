/**
 * Structural engineering calculation engine for RCC Beams based on IS 456:2000.
 * Upgraded to handle Point Loads, Moments, and Uniformly Varying Loads (UVL).
 */

export interface PointLoad {
  id: string;
  magnitude: number; // kN
  location: number; // m from left support
}

export interface MomentLoad {
  id: string;
  magnitude: number; // kNm (Clockwise positive)
  location: number; // m from left support
}

export interface UVLLoad {
  id: string;
  startMag: number; // kN/m
  endMag: number; // kN/m
  startLoc: number; // m
  endLoc: number; // m
}

export interface BeamInputs {
  beamId: string;
  span: number; // m
  width: number; // mm
  depth: number; // mm
  clearCover: number; // mm
  concreteGrade: number;
  steelGrade: string;
  pointLoads: PointLoad[];
  moments: MomentLoad[];
  uvls: UVLLoad[];
  providedMain: { dia: number; count: number };
  providedShear: { dia: number; legs: number; spacing: number };
}

export interface BeamResult {
  selfWeight: number;
  effectiveDepth: number;
  loads: {
    totalLoad: number;
    factoredMaxMoment: number;
    factoredMaxShear: number;
  };
  analysis: {
    ra: number;
    rb: number;
    maxMu: number;
    maxVu: number;
    maxMuLocation: number;
    diagramData: { x: number; sfd: number; bmd: number }[];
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

  // Self weight calculation (kN/m) = Area * Density (25 kN/m3)
  const selfWeight = (b / 1000) * (inputs.depth / 1000) * 25;

  // 1. Reactions (Sum of moments about A = 0)
  // Rb * L = Sum(P * a) + Sum(M) + Sum(UDL resultant * center) + Sum(UVL resultant * center)
  
  let totalVerticalLoad = 1.5 * selfWeight * L;
  let sumMomentsA = (1.5 * selfWeight * L * L) / 2;

  // Add Point Loads
  (inputs.pointLoads || []).forEach(p => {
    const Pu = 1.5 * p.magnitude;
    totalVerticalLoad += Pu;
    sumMomentsA += Pu * p.location;
  });

  // Add Moments
  (inputs.moments || []).forEach(m => {
    // Clockwise moment is positive, affects reactions directly
    sumMomentsA += 1.5 * m.magnitude; 
  });

  // Add UVLs
  (inputs.uvls || []).forEach(u => {
    const length = u.endLoc - u.startLoc;
    const w1 = 1.5 * u.startMag;
    const w2 = 1.5 * u.endMag;
    
    // Rectangular part
    const rectLoad = Math.min(w1, w2) * length;
    const rectCenter = u.startLoc + length / 2;
    
    // Triangular part
    const triLoad = 0.5 * Math.abs(w2 - w1) * length;
    const triCenter = w2 > w1 ? u.startLoc + (2/3) * length : u.startLoc + (1/3) * length;
    
    totalVerticalLoad += rectLoad + triLoad;
    sumMomentsA += (rectLoad * rectCenter) + (triLoad * triCenter);
  });

  const rb = sumMomentsA / L;
  const ra = totalVerticalLoad - rb;

  // 2. Numerical Analysis for Max SFD/BMD
  const pointsCount = 200;
  const diagramData: { x: number; sfd: number; bmd: number }[] = [];
  let maxMu = 0;
  let maxVu = 0;
  let maxMuLoc = 0;

  for (let i = 0; i <= pointsCount; i++) {
    const x = (i / pointsCount) * L;
    
    // Shear Force at x
    let Vx = ra - (1.5 * selfWeight * x);
    // Bending Moment at x
    let Mx = (ra * x) - (1.5 * selfWeight * x * x / 2);

    (inputs.pointLoads || []).forEach(p => {
      if (x >= p.location) {
        Vx -= 1.5 * p.magnitude;
        Mx -= 1.5 * p.magnitude * (x - p.location);
      }
    });

    (inputs.moments || []).forEach(m => {
      if (x >= m.location) {
        Mx += 1.5 * m.magnitude;
      }
    });

    (inputs.uvls || []).forEach(u => {
      if (x > u.startLoc) {
        const spanX = Math.min(x, u.endLoc) - u.startLoc;
        const length = u.endLoc - u.startLoc;
        const w1 = 1.5 * u.startMag;
        const w2 = 1.5 * u.endMag;
        const localW2 = w1 + (w2 - w1) * (spanX / length);
        
        const rectLoad = Math.min(w1, localW2) * spanX;
        const rectCenter = spanX / 2;
        const triLoad = 0.5 * Math.abs(localW2 - w1) * spanX;
        const triCenter = localW2 > w1 ? (2/3) * spanX : (1/3) * spanX;

        Vx -= (rectLoad + triLoad);
        Mx -= (rectLoad * (x - (u.startLoc + rectCenter)) + triLoad * (x - (u.startLoc + triCenter)));
      }
    });

    diagramData.push({ x, sfd: Vx, bmd: Mx });
    if (Math.abs(Mx) > Math.abs(maxMu)) {
      maxMu = Math.abs(Mx);
      maxMuLoc = x;
    }
    if (Math.abs(Vx) > maxVu) {
      maxVu = Math.abs(Vx);
    }
  }

  // 3. Section Design (Bending)
  let Q = 0.138;
  if (fy >= 550) Q = 0.131;
  else if (fy >= 500) Q = 0.133;
  const d_req = Math.sqrt((maxMu * 10 ** 6) / (Q * fck * b));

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
  // Simplified tau_c lookup for M20-M40
  const tau_c = 0.28 + (fck - 20) * 0.01; 
  
  const vus = Math.max(0, (maxVu * 1000) - (tau_c * b * d));
  const asv_sv_req = vus / (0.87 * fy * d);
  const asv_prov = inputs.providedShear.legs * (Math.PI * inputs.providedShear.dia ** 2 / 4);
  const asv_sv_prov = asv_prov / inputs.providedShear.spacing;

  return {
    selfWeight,
    effectiveDepth: d,
    loads: { totalLoad: totalVerticalLoad, factoredMaxMoment: maxMu, factoredMaxShear: maxVu },
    analysis: { ra, rb, maxMu, maxVu, maxMuLocation: maxMuLoc, diagramData },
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