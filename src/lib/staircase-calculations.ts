/**
 * Structural engineering calculation engine for RCC Staircase Waist Slabs based on IS 456:2000.
 */

export interface StaircaseInputs {
  stairId: string;
  numTreads: number;
  riser: number; // mm
  tread: number; // mm
  width: number; // mm
  waistDepth: number; // mm
  landingDepth: number; // mm
  landingBottom: number; // mm
  landingTop: number; // mm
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

export interface DetailedLoad {
  selfWeightWaist?: number;
  selfWeightSteps?: number;
  selfWeightLanding?: number;
  finishes: number;
  liveLoad: number;
  total: number;
}

export interface StaircaseResult {
  geometry: {
    numRisers: number;
    numTreads: number;
    going: number; // m
    floorHeight: number; // m
    angle: number; // degrees
    cosTheta: number;
    effectiveSpan: number; // m
    stepInclinedLength: number; // mm
  };
  loads: {
    selfWeight: number; // kN/m2 on plan
    floorFinish: number;
    liveLoad: number;
    totalLoad: number;
    factoredLoad: number;
  };
  loadDetails: {
    going: DetailedLoad;
    bottomLanding: DetailedLoad;
    topLanding: DetailedLoad;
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
  const numTreads = inputs.numTreads;
  const numRisers = numTreads + 1;
  const floorHeight = (numRisers * inputs.riser) / 1000; // m
  const going = (numTreads * inputs.tread) / 1000; // m
  
  // Angle calculation
  const thetaRad = Math.atan(inputs.riser / inputs.tread);
  const angle = (thetaRad * 180) / Math.PI;
  const cosTheta = Math.cos(thetaRad);

  // Inclined length of each step
  const stepInclinedLength = Math.sqrt(inputs.riser ** 2 + inputs.tread ** 2);

  /**
   * Effective Span as per Cl. 33.1 of IS 456:2000
   * L = G + X + Y
   * where X and Y are half the width of landings, but each capped at 1.0m individually.
   */
  const X = Math.min(inputs.landingBottom / 2, 1000) / 1000; // m
  const Y = Math.min(inputs.landingTop / 2, 1000) / 1000; // m
  const effectiveSpan = going + X + Y;

  // 2. Detailed Load Calculations
  
  // Part 3.1: Loads on going
  const selfWeightWaist = (25 * (inputs.waistDepth / 1000)) / cosTheta;
  const selfWeightSteps = (25 * (inputs.riser / 1000) / 2);
  const totalLoadGoing = selfWeightWaist + selfWeightSteps + inputs.floorFinish + inputs.liveLoad;

  // Part 3.2: Loads on bottom landing
  const selfWeightLandingBottom = (25 * (inputs.landingDepth / 1000));
  const totalLoadBottom = selfWeightLandingBottom + inputs.floorFinish + inputs.liveLoad;

  // Part 3.3: Loads on top landing
  const selfWeightLandingTop = (25 * (inputs.landingDepth / 1000));
  const totalLoadTop = selfWeightLandingTop + inputs.floorFinish + inputs.liveLoad;

  // Design Load: For a simple midspan design, we often take the maximum of these
  const totalLoad = Math.max(totalLoadGoing, totalLoadBottom, totalLoadTop);
  const factoredLoad = 1.5 * totalLoad;

  const loadDetails = {
    going: {
      selfWeightWaist,
      selfWeightSteps,
      finishes: inputs.floorFinish,
      liveLoad: inputs.liveLoad,
      total: totalLoadGoing
    },
    bottomLanding: {
      selfWeightLanding: selfWeightLandingBottom,
      finishes: inputs.floorFinish,
      liveLoad: inputs.liveLoad,
      total: totalLoadBottom
    },
    topLanding: {
      selfWeightLanding: selfWeightLandingTop,
      finishes: inputs.floorFinish,
      liveLoad: inputs.liveLoad,
      total: totalLoadTop
    }
  };

  // 3. Bending Moment
  const Mu = (factoredLoad * Math.pow(effectiveSpan, 2)) / 8;

  // 4. Reinforcement
  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);
  const b = 1000; // design per meter width
  const d = inputs.waistDepth - inputs.clearCover - (inputs.provided.mainBar.dia / 2);

  // Ast Required formula
  let finalAstReq = 0;
  let astProvided = 0;
  let spacingReq = 0;
  let mainSafe = false;

  const term = 1 - (4.6 * Mu * 10 ** 6) / (fck * b * d ** 2);
  if (term >= 0) {
    const astRequired = (0.5 * fck / fy) * (1 - Math.sqrt(term)) * b * d;
    const astMin = (0.12 / 100) * b * inputs.waistDepth;
    finalAstReq = Math.max(astRequired, astMin);

    const mainBarArea = (Math.PI * inputs.provided.mainBar.dia ** 2) / 4;
    astProvided = inputs.provided.mainBar.spacing > 0 ? (1000 * mainBarArea) / inputs.provided.mainBar.spacing : 0;
    spacingReq = finalAstReq > 0 ? (1000 * mainBarArea) / finalAstReq : 300;
    mainSafe = astProvided >= finalAstReq && inputs.provided.mainBar.spacing <= Math.min(300, 3 * d) && inputs.provided.mainBar.spacing > 0;
  } else {
    mainSafe = false;
  }

  const astMin = (0.12 / 100) * b * inputs.waistDepth;
  
  // Distribution reinforcement check
  const distBarArea = (Math.PI * inputs.provided.distBar.dia ** 2) / 4;
  const distAstProvided = inputs.provided.distBar.spacing > 0 ? (1000 * distBarArea) / inputs.provided.distBar.spacing : 0;
  const distSpacingReq = astMin > 0 ? (1000 * distBarArea) / astMin : 450;
  const maxDistSpacing = Math.min(450, 5 * (inputs.waistDepth - inputs.clearCover));
  const distSafe = distAstProvided >= astMin && inputs.provided.distBar.spacing <= maxDistSpacing && inputs.provided.distBar.spacing > 0;

  // 5. Deflection Check
  const actual_ld = (effectiveSpan * 1000) / d;
  const basic_ld = 20; // Simply supported
  const allowable_ld = basic_ld * 1.5; // Approximation with modification factor
  const deflectionSafe = actual_ld <= allowable_ld;

  // 6. Shear Check
  const Vu = (factoredLoad * effectiveSpan) / 2;
  const tau_v = (Vu * 1000) / (b * d);
  const tau_c = 0.36; 
  const shearSafe = tau_v <= tau_c;

  return {
    geometry: { 
      numRisers, 
      numTreads, 
      going, 
      floorHeight, 
      angle, 
      cosTheta, 
      effectiveSpan, 
      stepInclinedLength 
    },
    loads: { 
      selfWeight: totalLoadGoing - inputs.liveLoad - inputs.floorFinish, 
      floorFinish: inputs.floorFinish, 
      liveLoad: inputs.liveLoad, 
      totalLoad, 
      factoredLoad 
    },
    loadDetails,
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
        astProvided: distAstProvided,
        spacingRequired: distSpacingReq,
        status: distSafe ? 'Safe' : 'Unsafe'
      }
    },
    checks: {
      deflection: { actual_ld, allowable_ld, status: deflectionSafe ? 'Safe' : 'Unsafe' },
      shear: { Vu, tau_v, tau_c, status: shearSafe ? 'Safe' : 'Unsafe' }
    },
    overallStatus: (mainSafe && distSafe && deflectionSafe && shearSafe) ? 'Safe' : 'Unsafe'
  };
}
