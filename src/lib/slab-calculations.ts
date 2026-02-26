/**
 * Structural engineering calculation engine for RCC slabs based on IS 456:2000.
 */

export interface SlabInputs {
  slabId: string;
  slabType: 'one-way' | 'two-way';
  condition: 'simply-supported' | 'continuous';
  lx: number; // Short span (m)
  ly: number; // Long span (m)
  totalDepth: number; // mm
  effectiveCover: number; // mm
  barDia: number; // mm
  concreteGrade: number; // e.g. 20 for M20
  steelGrade: string; // e.g. "415" for Fe415, "550D" for Fe550D
  floorFinish: number; // kN/m2
  liveLoad: number; // kN/m2
  partitionLoad: number; // kN/m2
}

export interface ReinforcementResult {
  Mu: number;
  Mu_bd2: number;
  ptRequired: number;
  astRequired: number;
  astMin: number;
  spacingRequired: number;
  spacingProvided: number;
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
    supportX: ReinforcementResult;
    supportY: ReinforcementResult;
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

  // 2. Bending Moments
  let result: Partial<DesignResult> = {
    effectiveDepth: d,
    loads: {
      deadLoad: dl,
      liveLoad: ll,
      totalLoad: totalW,
      factoredLoad: wu
    }
  };

  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);

  const calculateAst = (Mu: number, d_val: number) => {
    if (Mu <= 0) {
      return { pt: 0, ast: 0, status: 'Safe' as const };
    }
    const Mu_nmm = Mu * 10 ** 6;
    const term = 1 - (4.6 * Mu_nmm) / (fck * b * d_val ** 2);
    if (term < 0) return { pt: 0, ast: 0, status: 'Unsafe' as const };
    const pt = (0.5 * fck / fy) * (1 - Math.sqrt(term)) * 100;
    const ast = (pt / 100) * b * d_val;
    return { pt, ast, status: 'Safe' as const };
  };

  const getReinforcementResult = (Mu: number, effectiveD: number): ReinforcementResult => {
    const { ast, pt, status } = calculateAst(Mu, effectiveD);
    const astMin = (0.12 / 100) * b * inputs.totalDepth;
    const astFinal = Math.max(ast, astMin);
    const spacingReq = (1000 * (Math.PI * inputs.barDia ** 2 / 4)) / astFinal;
    const spacingProv = Mu > 0 ? Math.min(300, 3 * effectiveD, spacingReq) : 300;

    return {
      Mu,
      Mu_bd2: (Mu * 10 ** 6) / (b * effectiveD ** 2),
      ptRequired: pt,
      astRequired: astFinal,
      astMin: astMin,
      spacingRequired: spacingReq,
      spacingProvided: spacingProv,
      status
    };
  };

  if (inputs.slabType === 'one-way') {
    const L = inputs.lx;
    const spanMu = inputs.condition === 'simply-supported' ? (wu * L ** 2) / 8 : (wu * L ** 2) / 12;
    const supportMu = inputs.condition === 'simply-supported' ? 0 : (wu * L ** 2) / 10;
    
    const spanRes = getReinforcementResult(spanMu, d);
    const supportRes = getReinforcementResult(supportMu, d);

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
    
    // For two-way support moments, using simplified 1.33 factor for continuous edges or 0 for SS
    const supportMx = inputs.condition === 'continuous' ? Mx * 1.33 : 0;
    const supportMy = inputs.condition === 'continuous' ? My * 1.33 : 0;

    const spanX = getReinforcementResult(Mx, d);
    const spanY = getReinforcementResult(My, d - inputs.barDia);
    const supportX = getReinforcementResult(supportMx, d);
    const supportY = getReinforcementResult(supportMy, d - inputs.barDia);

    result.twoWay = {
      ratio,
      alphaX: ax,
      alphaY: ay,
      spanX,
      spanY,
      supportX,
      supportY,
      status: (spanX.status === 'Safe' && spanY.status === 'Safe' && supportX.status === 'Safe' && supportY.status === 'Safe') ? 'Safe' : 'Unsafe'
    };
  }

  // 3. Checks
  const actual_ld = (inputs.lx * 1000) / d;
  const basic_ld = inputs.condition === 'simply-supported' ? 20 : 26;
  const Kt = 1.25; 
  const allowable_ld = basic_ld * Kt;

  const Vu = (wu * inputs.lx) / 2;
  const tau_v = (Vu * 1000) / (b * d);
  let tau_c = 0.36; 
  if (fck === 25) tau_c = 0.40;
  else if (fck >= 30) tau_c = 0.45;
  const k = inputs.totalDepth >= 300 ? 1.0 : (inputs.totalDepth <= 150 ? 1.3 : 1.15);
  const tau_c_slab = k * tau_c;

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
      status: tau_v <= tau_c_slab ? 'Safe' : 'Unsafe'
    }
  };

  return result as DesignResult;
}

export function formatNum(n: number, d: number = 3): string {
  return n.toFixed(d);
}
