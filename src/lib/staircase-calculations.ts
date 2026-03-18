/**
 * Structural engineering calculation engine for RCC Staircase Waist Slabs based on IS 456:2000.
 */

export interface StaircaseInputs {
  stairId: string;
  type: 'dog-legged' | 'straight';
  floorHeight: number; // m
  riser: number; // mm
  tread: number; // mm
  width: number; // mm
  waistDepth: number; // mm
  landingLength: number; // mm
  concreteGrade: number;
  steelGrade: string;
  clearCover: number; // mm
  floorFinish: number; // kN/m2
  liveLoad: number; // kN/m2
  provided: {
    mainBar: { dia: number; spacing: number };
    distBar: { dia: number; spacing: number };
  };
}

export interface ReinforcementResult {
  Mu: number;
  astRequired: number;
  astMin: number;
  astProvided: number;
  spacingRequired: number;
  status: 'Safe' | 'Unsafe';
}

export interface StaircaseResult {
  geometry: {
    numRisers: number;
    numTreads: number;
    going: number; // m
    angle: number; // degrees
    cosTheta: number;
    effectiveSpan: number; // m
  };
  loads: {
    selfWeight: number; // kN/m2 on plan
    floorFinish: number;
    liveLoad: number;
    totalLoad: number;
    factoredLoad: number;
  };
  reinforcement: {
    main: ReinforcementResult;
    dist: ReinforcementResult;
  };
  checks: {
    deflection: {
      actual_ld: number;
      allowable_ld: number;
      status: 'Safe' | 'Unsafe';
    };
    shear: {
      Vu: number;
      tau_v: number;
      tau_c: number;
      status: 'Safe' | 'Unsafe';
    };
  };
  overallStatus: 'Safe' | 'Unsafe';
}

export function calculateStaircase(inputs: StaircaseInputs): StaircaseResult {
  // 1. Geometry
  const numRisers = Math.round((inputs.floorHeight * 1000) / inputs.riser);
  const numTreads = numRisers - 1;
  const going = (numTreads * inputs.tread) / 1000; // m
  
  // Angle calculation
  const thetaRad = Math.atan(inputs.riser / inputs.tread);
  const angle = (thetaRad * 180) / Math.PI;
  const cosTheta = Math.cos(thetaRad);

  // Effective Span (approx: Going + Landing)
  const effectiveSpan = going + (inputs.landingLength / 1000);

  // 2. Loads
  // Self weight on plan area = (25 * D) / cos(theta)
  const selfWeight = (25 * (inputs.waistDepth / 1000)) / cosTheta;
  const totalLoad = selfWeight + inputs.floorFinish + inputs.liveLoad;
  const factoredLoad = 1.5 * totalLoad;

  // 3. Bending Moment
  const Mu = (factoredLoad * Math.pow(effectiveSpan, 2)) / 8;

  // 4. Reinforcement
  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);
  const b = 1000; // design per meter width
  const d = inputs.waistDepth - inputs.clearCover - (inputs.provided.mainBar.dia / 2);

  // Ast Required formula
  const astRequired = (0.5 * fck / fy) * (1 - Math.sqrt(1 - (4.6 * Mu * 10 ** 6) / (fck * b * d ** 2))) * b * d;
  const astMin = (0.12 / 100) * b * inputs.waistDepth;
  const finalAstReq = Math.max(astRequired, astMin);

  const mainBarArea = (Math.PI * inputs.provided.mainBar.dia ** 2) / 4;
  const astProvided = (1000 * mainBarArea) / inputs.provided.mainBar.spacing;
  const spacingReq = (1000 * mainBarArea) / finalAstReq;

  const mainSafe = astProvided >= finalAstReq && inputs.provided.mainBar.spacing <= Math.min(300, 3 * d);

  // 5. Deflection Check
  const actual_ld = (effectiveSpan * 1000) / d;
  const basic_ld = 20; // Simply supported
  const allowable_ld = basic_ld * 1.5; // Approx modification factor for staircase
  const deflectionSafe = actual_ld <= allowable_ld;

  // 6. Shear Check
  const Vu = (factoredLoad * effectiveSpan) / 2;
  const tau_v = (Vu * 1000) / (b * d);
  // Simplified tau_c for M20 and approx 0.2% steel
  const tau_c = 0.36; 
  const shearSafe = tau_v <= tau_c;

  return {
    geometry: { numRisers, numTreads, going, angle, cosTheta, effectiveSpan },
    loads: { selfWeight, floorFinish: inputs.floorFinish, liveLoad: inputs.liveLoad, totalLoad, factoredLoad },
    reinforcement: {
      main: {
        Mu,
        astRequired: finalAstReq,
        astMin,
        astProvided,
        spacingRequired: spacingReq,
        status: mainSafe ? 'Safe' : 'Unsafe'
      },
      dist: {
        Mu: 0,
        astRequired: astMin,
        astMin,
        astProvided: (1000 * (Math.PI * inputs.provided.distBar.dia ** 2) / 4) / inputs.provided.distBar.spacing,
        spacingRequired: (1000 * (Math.PI * inputs.provided.distBar.dia ** 2) / 4) / astMin,
        status: 'Safe'
      }
    },
    checks: {
      deflection: { actual_ld, allowable_ld, status: deflectionSafe ? 'Safe' : 'Unsafe' },
      shear: { Vu, tau_v, tau_c, status: shearSafe ? 'Safe' : 'Unsafe' }
    },
    overallStatus: (mainSafe && deflectionSafe && shearSafe) ? 'Safe' : 'Unsafe'
  };
}
