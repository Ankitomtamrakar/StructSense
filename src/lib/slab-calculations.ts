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
  condition: 'simply-supported' | 'continuous'; // Used for One-Way
  twoWayCondition: number; // 1-9 as per Table 26
  lx: number; // Short span (m)
  ly: number; // Long span (m)
  totalDepth: number; // mm
  clearCover: number; // mm
  concreteGrade: number; // e.g. 20 for M20
  steelGrade: string; // e.g. "415" for Fe415, "500" for Fe500
  floorFinish: number; // kN/m2
  liveLoad: number; // kN/m2
  partitionLoad: number; // kN/m2
  provided: {
    oneWaySpan: ProvidedReinforcement;
    oneWaySupport: ProvidedReinforcement;
    twoWaySpanX: ProvidedReinforcement;
    twoWaySupportX: ProvidedReinforcement;
    twoWaySpanY: ProvidedReinforcement;
    twoWaySupportY: ProvidedReinforcement;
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
  status: 'Safe' | 'Unsafe' | 'N/A';
}

export interface DesignResult {
  effectiveDepth: number;
  loads: {
    selfWeight: number;
    deadLoad: number;
    liveLoad: number;
    totalLoad: number;
    factoredLoad: number;
  };
  oneWay?: {
    span: ReinforcementResult;
    support: ReinforcementResult;
    reinforcementStatus: 'Safe' | 'Unsafe';
    status: 'Safe' | 'Unsafe';
  };
  twoWay?: {
    ratio: number;
    caseNo: number;
    alphaX_pos: number;
    alphaX_neg: number;
    alphaY_pos: number;
    alphaY_neg: number;
    spanX: ReinforcementResult;
    supportX: ReinforcementResult;
    spanY: ReinforcementResult;
    supportY: ReinforcementResult;
    reinforcementStatus: 'Safe' | 'Unsafe';
    status: 'Safe' | 'Unsafe';
  };
  checks: {
    depth: {
      criticalMoment: number;
      requiredDepth: number;
      providedDepth: number;
      status: 'Safe' | 'Unsafe';
    };
    deflection: {
      actual_ld: number;
      basic_ld: number;
      fs: number;
      kt: number;
      allowable_ld: number;
      status: 'Safe' | 'Unsafe';
    };
    shear: {
      Vu: number;
      tau_v: number;
      tau_c_base: number;
      k_factor: number;
      tau_c: number;
      pt_provided: number;
      beta: number;
      status: 'Safe' | 'Unsafe';
    };
  };
}

// Table 26 Coefficients data structure
const TABLE_26 = {
  ratios: [1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.75, 2.0],
  cases: {
    1: { name: "Interior Panels", alphaX_neg: [0.032, 0.037, 0.043, 0.047, 0.051, 0.053, 0.060, 0.065], alphaX_pos: [0.024, 0.028, 0.032, 0.036, 0.039, 0.041, 0.045, 0.049], alphaY_neg: 0.032, alphaY_pos: 0.024 },
    2: { name: "One Short Edge Discontinuous", alphaX_neg: [0.037, 0.043, 0.048, 0.051, 0.055, 0.057, 0.064, 0.068], alphaX_pos: [0.028, 0.032, 0.036, 0.039, 0.041, 0.044, 0.048, 0.052], alphaY_neg: 0.037, alphaY_pos: 0.028 },
    3: { name: "One Long Edge Discontinuous", alphaX_neg: [0.037, 0.044, 0.052, 0.057, 0.063, 0.067, 0.077, 0.085], alphaX_pos: [0.028, 0.033, 0.039, 0.044, 0.047, 0.051, 0.059, 0.065], alphaY_neg: 0.037, alphaY_pos: 0.028 },
    4: { name: "Two Adjacent Edges Discontinuous", alphaX_neg: [0.047, 0.053, 0.060, 0.065, 0.071, 0.075, 0.084, 0.091], alphaX_pos: [0.035, 0.040, 0.045, 0.049, 0.053, 0.056, 0.063, 0.069], alphaY_neg: 0.047, alphaY_pos: 0.035 },
    5: { name: "Two Short Edges Discontinuous", alphaX_neg: [0.045, 0.049, 0.052, 0.056, 0.059, 0.060, 0.065, 0.069], alphaX_pos: [0.035, 0.037, 0.040, 0.043, 0.044, 0.045, 0.049, 0.052], alphaY_neg: 0.045, alphaY_pos: 0.035 },
    6: { name: "Two Long Edges Discontinuous", alphaX_neg: [0, 0, 0, 0, 0, 0, 0, 0], alphaX_pos: [0.035, 0.043, 0.051, 0.057, 0.063, 0.068, 0.080, 0.088], alphaY_neg: 0.045, alphaY_pos: 0.035 },
    7: { name: "Three Edges Discontinuous (Long Cont.)", alphaX_neg: [0.057, 0.064, 0.071, 0.076, 0.080, 0.084, 0.091, 0.097], alphaX_pos: [0.043, 0.048, 0.053, 0.057, 0.060, 0.064, 0.069, 0.073], alphaY_neg: 0, alphaY_pos: 0.043 },
    8: { name: "Three Edges Discontinuous (Short Cont.)", alphaX_neg: [0, 0, 0, 0, 0, 0, 0, 0], alphaX_pos: [0.043, 0.051, 0.059, 0.065, 0.071, 0.076, 0.087, 0.096], alphaY_neg: 0.057, alphaY_pos: 0.043 },
    9: { name: "Four Edges Discontinuous", alphaX_neg: [0, 0, 0, 0, 0, 0, 0, 0], alphaX_pos: [0.056, 0.064, 0.072, 0.079, 0.085, 0.089, 0.100, 0.107], alphaY_neg: 0, alphaY_pos: 0.056 },
  } as Record<number, { name: string, alphaX_neg: number[], alphaX_pos: number[], alphaY_neg: number, alphaY_pos: number }>
};

/**
 * Modification Factor kt from Figure 4 of IS 456:2000
 * Formula approximation: kt = 1 / (0.225 + 0.0032 * fs + 0.625 * log10(pt))
 * fs = 0.58 * fy * (Ast_req / Ast_prov)
 */
function calculateKt(pt: number, fs: number): number {
  if (pt <= 0) return 2.0;
  // Numerical approximation of IS 456 Figure 4 curves
  const kt = 1 / (0.225 + 0.00322 * fs + 0.625 * Math.log10(pt));
  return Math.min(2.0, Math.max(0.1, kt));
}

export function calculateSlabDesign(inputs: SlabInputs): DesignResult {
  const relevantBarDia = inputs.slabType === 'one-way' 
    ? inputs.provided.oneWaySpan.dia 
    : inputs.provided.twoWaySpanX.dia;
    
  const d_global = inputs.totalDepth - inputs.clearCover - (relevantBarDia / 2);
  const b = 1000;

  const selfWeight = (inputs.totalDepth / 1000) * 25;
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
    if (Mu <= 0) {
      return {
        Mu: 0, Mu_bd2: 0, ptRequired: 0, astRequired: 0, astMin: 0, astProvided: 0,
        spacingRequired: 0, spacingProvided: 0, barDiaProvided: 0, status: 'N/A'
      };
    }

    const { ast, pt, calcStatus } = calculateAst(Mu, effectiveD);
    const astMin = (0.12 / 100) * b * inputs.totalDepth;
    const astFinalReq = Math.max(ast, astMin);
    
    const barArea = (Math.PI * provided.dia ** 2) / 4;
    const astProvided = provided.spacing > 0 ? (1000 * barArea) / provided.spacing : 0;
    const spacingReq = astFinalReq > 0 ? (1000 * barArea) / astFinalReq : 300;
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

  let result: Partial<DesignResult> = {
    effectiveDepth: d_global,
    loads: { selfWeight, deadLoad: dl, liveLoad: ll, totalLoad: totalW, factoredLoad: wu }
  };

  let maxMu = 0;

  if (inputs.slabType === 'one-way') {
    const L = inputs.lx;
    const d_one_way = inputs.totalDepth - inputs.clearCover - (inputs.provided.oneWaySpan.dia / 2);
    const spanMu = inputs.condition === 'simply-supported' ? (wu * L ** 2) / 8 : (wu * L ** 2) / 12;
    const supportMu = inputs.condition === 'simply-supported' ? 0 : (wu * L ** 2) / 10;
    
    maxMu = Math.max(spanMu, supportMu);
    
    const spanRes = getReinforcementResult(spanMu, d_one_way, inputs.provided.oneWaySpan);
    const supportRes = getReinforcementResult(supportMu, d_one_way, inputs.provided.oneWaySupport);

    const reinfSafe = (spanRes.status === 'Safe' || spanRes.status === 'N/A') && (supportRes.status === 'Safe' || supportRes.status === 'N/A');

    result.oneWay = {
      span: spanRes,
      support: supportRes,
      reinforcementStatus: reinfSafe ? 'Safe' : 'Unsafe',
      status: reinfSafe ? 'Safe' : 'Unsafe'
    };
  } else {
    const ratio = Math.min(2.0, Math.max(1.0, inputs.ly / inputs.lx));
    const caseData = TABLE_26.cases[inputs.twoWayCondition as keyof typeof TABLE_26.cases];
    const interpolate = (arr: number[]) => {
      if (ratio <= 1.0) return arr[0];
      if (ratio >= 2.0) return arr[arr.length - 1];
      for (let i = 0; i < TABLE_26.ratios.length - 1; i++) {
        if (ratio >= TABLE_26.ratios[i] && ratio <= TABLE_26.ratios[i+1]) {
          const factor = (ratio - TABLE_26.ratios[i]) / (TABLE_26.ratios[i+1] - TABLE_26.ratios[i]);
          return arr[i] + factor * (arr[i+1] - arr[i]);
        }
      }
      return arr[0];
    };
    const ax_neg = interpolate(caseData.alphaX_neg);
    const ax_pos = interpolate(caseData.alphaX_pos);
    const ay_neg = caseData.alphaY_neg;
    const ay_pos = caseData.alphaY_pos;
    const Mx_span = ax_pos * wu * inputs.lx ** 2;
    const Mx_support = ax_neg * wu * inputs.lx ** 2;
    const My_span = ay_pos * wu * inputs.lx ** 2;
    const My_support = ay_neg * wu * inputs.lx ** 2;
    
    maxMu = Math.max(Mx_span, Mx_support, My_span, My_support);
    
    const dx = inputs.totalDepth - inputs.clearCover - (inputs.provided.twoWaySpanX.dia / 2);
    const dy = dx - (inputs.provided.twoWaySpanX.dia / 2) - (inputs.provided.twoWaySpanY.dia / 2);
    const spanX = getReinforcementResult(Mx_span, dx, inputs.provided.twoWaySpanX);
    const supportX = getReinforcementResult(Mx_support, dx, inputs.provided.twoWaySupportX);
    const spanY = getReinforcementResult(My_span, dy, inputs.provided.twoWaySpanY);
    const supportY = getReinforcementResult(My_support, dy, inputs.provided.twoWaySupportY);
    const reinfSafe = [spanX.status, supportX.status, spanY.status, supportY.status].every(s => s === 'Safe' || s === 'N/A');
    result.twoWay = {
      ratio, caseNo: inputs.twoWayCondition,
      alphaX_pos: ax_pos, alphaX_neg: ax_neg, alphaY_pos: ay_pos, alphaY_neg: ay_neg,
      spanX, supportX, spanY, supportY, 
      reinforcementStatus: reinfSafe ? 'Safe' : 'Unsafe',
      status: reinfSafe ? 'Safe' : 'Unsafe'
    };
  }

  // Depth Adequacy Check
  let Q = 0.138; // Default Fe415
  if (fy >= 550) Q = 0.131;
  else if (fy >= 500) Q = 0.133;
  const d_required = Math.sqrt((maxMu * 10 ** 6) / (Q * fck * b));
  const d_provided_eff = d_global; // Using the global effective depth for simplicity

  const d_main = inputs.slabType === 'one-way' 
    ? (inputs.totalDepth - inputs.clearCover - (inputs.provided.oneWaySpan.dia / 2))
    : (inputs.totalDepth - inputs.clearCover - (inputs.provided.twoWaySpanX.dia / 2));

  // Dynamic Modification Factor kt
  const astReqMain = inputs.slabType === 'one-way' ? result.oneWay?.span.astRequired || 0 : result.twoWay?.spanX.astRequired || 0;
  const astProvidedMain = inputs.slabType === 'one-way' ? result.oneWay?.span.astProvided || 0 : result.twoWay?.spanX.astProvided || 0;
  const ptProvided = (astProvidedMain / (b * d_main)) * 100;
  
  const fs = 0.58 * fy * (astReqMain / astProvidedMain);
  const kt = calculateKt(ptProvided, fs);

  const actual_ld = (inputs.lx * 1000) / d_main;
  const basic_ld = inputs.slabType === 'one-way' ? (inputs.condition === 'simply-supported' ? 20 : 26) : (inputs.lx > 3.5 ? 20 : 35);
  const allowable_ld = basic_ld * kt;

  const Vu = (wu * inputs.lx) / 2;
  const tau_v = (Vu * 1000) / (b * d_main);
  
  let tau_c_val = 0;
  let beta_factor = 1.0;
  if (ptProvided > 0) {
    beta_factor = Math.max((0.8 * fck) / (6.89 * ptProvided), 1);
    tau_c_val = (0.85 * Math.sqrt(0.8 * fck) * (Math.sqrt(1 + 5 * beta_factor) - 1)) / (6 * beta_factor);
  }

  const k = inputs.totalDepth >= 300 ? 1.0 : 
            inputs.totalDepth >= 275 ? 1.05 :
            inputs.totalDepth >= 250 ? 1.10 :
            inputs.totalDepth >= 225 ? 1.15 :
            inputs.totalDepth >= 200 ? 1.20 :
            inputs.totalDepth >= 175 ? 1.25 : 1.30;
            
  const tau_c_slab = k * tau_c_val;

  result.checks = {
    depth: {
      criticalMoment: maxMu,
      requiredDepth: d_required,
      providedDepth: d_provided_eff,
      status: d_provided_eff >= d_required ? 'Safe' : 'Unsafe'
    },
    deflection: { actual_ld, basic_ld, fs, kt, allowable_ld, status: actual_ld <= allowable_ld ? 'Safe' : 'Unsafe' },
    shear: { 
      Vu, tau_v, tau_c_base: tau_c_val, k_factor: k, tau_c: tau_c_slab, pt_provided: ptProvided, beta: beta_factor,
      status: tau_v <= tau_c_slab ? 'Safe' : 'Unsafe' 
    }
  };

  // AGGREGATE OVERALL STATUS: Only SAFE if Reinforcement, Deflection, AND Shear are all Safe.
  const deflectionSafe = result.checks.deflection.status === 'Safe';
  const shearSafe = result.checks.shear.status === 'Safe';
  const depthSafe = result.checks.depth.status === 'Safe';

  if (inputs.slabType === 'one-way' && result.oneWay) {
    const reinforcementSafe = result.oneWay.reinforcementStatus === 'Safe';
    result.oneWay.status = (reinforcementSafe && deflectionSafe && shearSafe && depthSafe) ? 'Safe' : 'Unsafe';
  } else if (inputs.slabType === 'two-way' && result.twoWay) {
    const reinforcementSafe = result.twoWay.reinforcementStatus === 'Safe';
    result.twoWay.status = (reinforcementSafe && deflectionSafe && shearSafe && depthSafe) ? 'Safe' : 'Unsafe';
  }

  return result as DesignResult;
}

export function formatNum(n: number, d: number = 3): string {
  return n.toFixed(d);
}
