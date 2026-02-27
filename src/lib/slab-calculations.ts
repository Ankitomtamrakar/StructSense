/**
 * Structural engineering calculation engine for RCC slabs based on IS 456:2000.
 */

export interface ProvidedReinforcement {
  dia: number;
  spacing: number;
}

export interface SlabInputs {
  slabId: string;
  slabType: 'one-way' | 'two-way';
  condition: 'simply-supported' | 'continuous';
  lx: number; // Short span (m)
  ly: number; // Long span (m)
  totalDepth: number; // mm
  effectiveCover: number; // mm
  barDia: number; // default mm (used for initial calculations)
  concreteGrade: number; // e.g. 20 for M20
  steelGrade: string; // e.g. "415" for Fe415, "500" for Fe500
  floorFinish: number; // kN/m2
  liveLoad: number; // kN/m2
  partitionLoad: number; // kN/m2
  // User provided values for final table
  provided: {
    oneWaySpan: ProvidedReinforcement;
    oneWaySupport: ProvidedReinforcement;
    twoWaySpanX: ProvidedReinforcement;
    twoWaySpanY: ProvidedReinforcement;
  };
}

export interface ReinforcementResult {
  Mu: number;
  Mu_bd2: number;
  ptRequired: number;
  astRequired: number;
  astMin: number;
  astProvided: number;
  spacingRequired: number;
  spacingProvided: number;
  barDiaProvided: number;
  status: 'Safe' | 'Unsafe';
}

export interface DesignResult {
  effectiveDepth: number;
  loads: {
    deadLoad: number;
    liveLoad: number;
    totalLoad: number;
    factoredLoad: number;
  };
  oneWay?: {
    span: ReinforcementResult;
    support: ReinforcementResult;
    status: 'Safe' | 'Unsafe';
  };
  twoWay?: {
    ratio: number;
    alphaX: number;
    alphaY: number;
    spanX: ReinforcementResult;
    spanY: ReinforcementResult;
    status: 'Safe' | 'Unsafe';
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
      pt_provided: number;
      beta: number;
      status: 'Safe' | 'Unsafe';
    };
  };
}

export function calculateSlabDesign(inputs: SlabInputs): DesignResult {
  const d = inputs.totalDepth - inputs.effectiveCover;
  const b = 1000; // per meter width

  // 1. Loads
  const selfWeight = (inputs.totalDepth / 1000) * 25; // kN/m2
  const dl = selfWeight + inputs.floorFinish + inputs.partitionLoad;
  const ll = inputs.liveLoad;
  const totalW = dl + ll;
  const wu = 1.5 * totalW;

  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);

  const calculateAst = (Mu: number, d_val: number) => {
    if (Mu <= 0) {
      return { pt: 0, ast: 0, calcStatus: 'Safe' as const };
    }
    const Mu_nmm = Mu * 10 ** 6;
    const term = 1 - (4.6 * Mu_nmm) / (fck * b * d_val ** 2);
    if (term < 0) return { pt: 0, ast: 0, calcStatus: 'Unsafe' as const };
    const pt = (0.5 * fck / fy) * (1 - Math.sqrt(term)) * 100;
    const ast = (pt / 100) * b * d_val;
    return { pt, ast, calcStatus: 'Safe' as const };
  };

  const getReinforcementResult = (
    Mu: number, 
    effectiveD: number, 
    provided: ProvidedReinforcement
  ): ReinforcementResult => {
    const { ast, pt, calcStatus } = calculateAst(Mu, effectiveD);
    const astMin = (0.12 / 100) * b * inputs.totalDepth;
    const astFinalReq = Math.max(ast, astMin);
    
    // Calculate Ast Provided based on user inputs
    const barArea = (Math.PI * provided.dia ** 2) / 4;
    const astProvided = provided.spacing > 0 ? (1000 * barArea) / provided.spacing : 0;
    
    const spacingReq = astFinalReq > 0 ? (1000 * barArea) / astFinalReq : 300;
    
    // Status depends on:
    // 1. Moment check (is Mu too high for depth?)
    // 2. Ast provided >= Ast required
    // 3. Spacing provided <= Max allowable spacing (Min of 3d or 300mm)
    const maxSpacing = Math.min(300, 3 * effectiveD);
    const isSafe = calcStatus === 'Safe' && 
                   astProvided >= astFinalReq && 
                   provided.spacing <= maxSpacing &&
                   provided.spacing > 0;

    return {
      Mu,
      Mu_bd2: (Mu * 10 ** 6) / (b * effectiveD ** 2),
      ptRequired: pt,
      astRequired: astFinalReq,
      astMin: astMin,
      astProvided: astProvided,
      spacingRequired: spacingReq,
      spacingProvided: provided.spacing,
      barDiaProvided: provided.dia,
      status: isSafe ? 'Safe' : 'Unsafe'
    };
  };

  // 2. Bending Moments & Results
  let result: Partial<DesignResult> = {
    effectiveDepth: d,
    loads: {
      deadLoad: dl,
      liveLoad: ll,
      totalLoad: totalW,
      factoredLoad: wu
    }
  };

  if (inputs.slabType === 'one-way') {
    const L = inputs.lx;
    const spanMu = inputs.condition === 'simply-supported' ? (wu * L ** 2) / 8 : (wu * L ** 2) / 12;
    const supportMu = inputs.condition === 'simply-supported' ? 0 : (wu * L ** 2) / 10;
    
    const spanRes = getReinforcementResult(spanMu, d, inputs.provided.oneWaySpan);
    const supportRes = getReinforcementResult(supportMu, d, inputs.provided.oneWaySupport);

    result.oneWay = {
      span: spanRes,
      support: supportRes,
      status: (spanRes.status === 'Safe' && supportRes.status === 'Safe') ? 'Safe' : 'Unsafe'
    };
  } else {
    // Two-way slab logic
    const ratio = inputs.ly / inputs.lx;
    const table26 = [
      { r: 1.0, ax: 0.062, ay: 0.062 },
      { r: 1.1, ax: 0.074, ay: 0.061 },
      { r: 1.2, ax: 0.084, ay: 0.059 },
      { r: 1.3, ax: 0.093, ay: 0.055 },
      { r: 1.4, ax: 0.101, ay: 0.051 },
      { r: 1.5, ax: 0.108, ay: 0.046 },
      { r: 1.75, ax: 0.118, ay: 0.037 },
      { r: 2.0, ax: 0.124, ay: 0.028 },
    ];

    let ax = 0.124, ay = 0.028;
    for (let i = 0; i < table26.length - 1; i++) {
      if (ratio >= table26[i].r && ratio <= table26[i + 1].r) {
        const factor = (ratio - table26[i].r) / (table26[i + 1].r - table26[i].r);
        ax = table26[i].ax + factor * (table26[i + 1].ax - table26[i].ax);
        ay = table26[i].ay + factor * (table26[i + 1].ay - table26[i].ay);
        break;
      }
    }

    const Mx = ax * wu * inputs.lx ** 2;
    const My = ay * wu * inputs.lx ** 2;
    
    const spanX = getReinforcementResult(Mx, d, inputs.provided.twoWaySpanX);
    const spanY = getReinforcementResult(My, d - (inputs.provided.twoWaySpanX.dia / 2 + inputs.provided.twoWaySpanY.dia / 2), inputs.provided.twoWaySpanY);

    result.twoWay = {
      ratio,
      alphaX: ax,
      alphaY: ay,
      spanX,
      spanY,
      status: (spanX.status === 'Safe' && spanY.status === 'Safe') ? 'Safe' : 'Unsafe'
    };
  }

  // 3. Checks
  const actual_ld = (inputs.lx * 1000) / d;
  const basic_ld = inputs.condition === 'simply-supported' ? 20 : 26;
  const Kt = 1.25; 
  const allowable_ld = basic_ld * Kt;

  const Vu = (wu * inputs.lx) / 2;
  const tau_v = (Vu * 1000) / (b * d);
  
  // Calculate pt based on steel provided in main span for shear check
  let astProvidedMain = 0;
  if (inputs.slabType === 'one-way') {
    astProvidedMain = result.oneWay?.span.astProvided || 0;
  } else {
    astProvidedMain = result.twoWay?.spanX.astProvided || 0;
  }
  
  const ptProvided = (astProvidedMain / (b * d)) * 100;
  
  // tau_c calculation based on user formula
  // tau_c = (0.85 * (0.8*fck)^0.5 * ((1 + 5*beta)^0.5 - 1) / (6*beta)
  // beta = max((0.8 * fck) / (6.89 * pt), 1)
  
  let tau_c_val = 0;
  let beta = 1;
  if (ptProvided > 0) {
    beta = Math.max((0.8 * fck) / (6.89 * ptProvided), 1);
    tau_c_val = (0.85 * Math.sqrt(0.8 * fck) * (Math.sqrt(1 + 5 * beta) - 1)) / (6 * beta);
  }

  const k = inputs.totalDepth >= 300 ? 1.0 : (inputs.totalDepth <= 150 ? 1.3 : 1.15);
  const tau_c_slab = k * tau_c_val;

  result.checks = {
    deflection: {
      actual_ld,
      allowable_ld,
      status: actual_ld <= allowable_ld ? 'Safe' : 'Unsafe'
    },
    shear: {
      Vu,
      tau_v,
      tau_c: tau_c_slab,
      pt_provided: ptProvided,
      beta: beta,
      status: tau_v <= tau_c_slab ? 'Safe' : 'Unsafe'
    }
  };

  return result as DesignResult;
}

export function formatNum(n: number, d: number = 3): string {
  return n.toFixed(d);
}
