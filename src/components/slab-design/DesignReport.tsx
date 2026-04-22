
"use client"

import React, { useState, useEffect } from 'react';
import { SlabInputs, DesignResult, formatNum, ReinforcementResult } from "@/lib/slab-calculations";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SlabDiagrams } from "./SlabDiagrams";

interface Props {
  inputs: SlabInputs;
  result: DesignResult;
  projectTitle: string;
}

export const DesignReport: React.FC<Props> = ({ inputs, result, projectTitle }) => {
  const [reportDate, setReportDate] = useState("");
  
  useEffect(() => {
    setReportDate(new Date().toLocaleDateString());
  }, []);

  const d = result.effectiveDepth;
  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);
  const b = 1000; // 1m width for design
  const wu = result.loads.factoredLoad;
  const Lx = inputs.lx;

  const getBoundaryConditionLabel = () => {
    if (inputs.slabType === 'cantilever') return 'Cantilever (Fixed End)';
    if (inputs.slabType === 'one-way') {
      return inputs.condition === 'simply-supported' ? 'Simply Supported' : 'Continuous';
    } else {
      const cases: Record<number, string> = {
        1: "Case 1 - Interior Panels", 2: "Case 2 - One Short Edge Discontinuous", 3: "Case 3 - One Long Edge Discontinuous", 4: "Case 4 - Two Adjacent Edges Discontinuous", 5: "Case 5 - Two Short Edges Discontinuous", 6: "Case 6 - Two Long Edges Discontinuous", 7: "Case 7 - Three Edges Discontinuous (One Long Edge Cont.)", 8: "Case 8 - Three Edges Discontinuous (One Short Edge Cont.)", 9: "Case 9 - Four Edges Discontinuous",
      };
      return cases[inputs.twoWayCondition] || `Case ${inputs.twoWayCondition}`;
    }
  };

  const getSlabStatus = () => {
    if (inputs.slabType === 'one-way') return result.oneWay?.status;
    if (inputs.slabType === 'two-way') return result.twoWay?.status;
    if (inputs.slabType === 'cantilever') return result.cantilever?.status;
    return 'Unsafe';
  };

  const renderReinforcementRow = (label: string, res: ReinforcementResult | undefined, momentFormula: string) => {
    if (!res || res.status === 'N/A') return null;

    // Detailed Ast Calculation String
    let astCalcStr = "";
    if (inputs.slabType === 'cantilever') {
      // Lever arm method: Mu / (0.87 * fy * d)
      astCalcStr = `(${res.Mu.toFixed(2)}×10⁶) / (0.87×${fy}×${d.toFixed(1)})`;
    } else {
      // Quadratic formula logic: (0.5*fck/fy) * (1 - sqrt(1 - 4.6Mu/fck.b.d2)) * b * d
      const muTerm = (4.6 * res.Mu * 1e6) / (fck * 1000 * Math.pow(d, 2));
      const factor = (1 - Math.sqrt(Math.max(0, 1 - muTerm))).toFixed(5);
      astCalcStr = `(0.5×${fck}/${fy})×${factor}×1000×${d.toFixed(1)}`;
    }

    return (
      <TableRow key={label} className="border-b border-slate-200">
        <TableCell className="border-r border-slate-200 py-2">
          <div className="font-bold text-slate-800">{label}</div>
          <div className="text-[7px] text-slate-500 font-mono mt-0.5 bg-slate-50 px-1 py-0.5 rounded">{momentFormula}</div>
        </TableCell>
        <TableCell className="text-center border-r border-slate-200 py-2 font-bold text-primary">
          {res.Mu.toFixed(2)}
        </TableCell>
        <TableCell className="text-center border-r border-slate-200 py-2">
          <div className="text-[7px] text-slate-500 font-mono leading-tight whitespace-nowrap overflow-hidden text-ellipsis">
            {astCalcStr}
          </div>
        </TableCell>
        <TableCell className="text-center border-r border-slate-200 py-2 font-black">
          {res.astRequired.toFixed(0)}
        </TableCell>
        <TableCell className="text-center border-r border-slate-200 py-2 font-medium">
          T{res.barDiaProvided} @ {res.spacingProvided} mm
        </TableCell>
        <TableCell className="text-center py-2">
          <span className={`status-badge ${res.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>
            {res.status}
          </span>
        </TableCell>
      </TableRow>
    );
  };

  return (
    <div className="font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white">
      {/* Professional Header */}
      <div className="mb-6 overflow-hidden rounded-t-lg shadow-md border-b-4 border-yellow-500">
        <div className="p-6 flex justify-between items-center print-color-adjust:exact" style={{ backgroundColor: '#1e293b', WebkitPrintColorAdjust: 'exact' }}>
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-white uppercase leading-tight">{projectTitle || "STRUCTURAL DESIGN REPORT"}</h1>
            <div className="flex items-center gap-3">
              <span className="bg-yellow-500 text-slate-900 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider print-color-adjust:exact">Developed by Ankit Tamrakar</span>
              <p className="text-xs font-semibold text-slate-300">Slab ID: <span className="text-white">{inputs.slabId}</span> | Date: {reportDate}</p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
            <h2 className="text-3xl font-brand font-bold text-yellow-500 leading-none">Struct<span className="text-slate-400">Sense</span></h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">IS 456:2000 | SP-16</p>
          </div>
        </div>
        <div className="p-4 grid grid-cols-3 gap-6 text-xs bg-slate-50 border-b">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Slab Type:</span> <strong className="text-primary">{inputs.slabType.toUpperCase()}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Span (L):</span> <strong className="text-primary">{inputs.lx} m</strong></p>
            <p className="flex justify-between"><span>Status:</span> <strong className={getSlabStatus() === 'Safe' ? "text-emerald-600" : "text-destructive"}>{getSlabStatus()?.toUpperCase()}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete Grade:</span> <strong className="text-primary">M{inputs.concreteGrade}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel Grade:</span> <strong className="text-primary">Fe{inputs.steelGrade}</strong></p>
            <p className="flex justify-between"><span>Condition:</span> <strong className="text-primary text-right pl-2">{getBoundaryConditionLabel()}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Total Depth (D):</span> <strong className="text-primary">{inputs.totalDepth} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Effective Depth (d):</span> <strong className="text-primary">{d.toFixed(1)} mm</strong></p>
            <p className="flex justify-between"><span>Clear Cover:</span> <strong className="text-primary">{inputs.clearCover} mm</strong></p>
          </div>
        </div>
      </div>

      {/* 1. Load Calculation */}
      <div className="report-card">
        <div className="report-header">1. Load Analysis (IS 456:2000)</div>
        <div className="p-4 text-xs space-y-2">
          <div className="grid grid-cols-1 gap-2 border-b border-dashed pb-3">
            <p>• Dead Load (Self Wt.) = (D/1000) × 25 kN/m³ = {inputs.totalDepth}/1000 × 25 = <strong>{result.loads.selfWeight.toFixed(2)} kN/m²</strong></p>
            <p>• Floor Finish = <strong>{inputs.floorFinish.toFixed(2)} kN/m²</strong></p>
            <p>• Partition Load = <strong>{inputs.partitionLoad.toFixed(2)} kN/m²</strong></p>
            <p>• Live Load = <strong>{inputs.liveLoad.toFixed(2)} kN/m²</strong></p>
            {inputs.slabType === 'cantilever' && inputs.edgeLoad && (
              <p>• Edge Point Load (wr) = <strong>{inputs.edgeLoad.toFixed(2)} kN/m</strong></p>
            )}
          </div>
          <div className="pt-2">
            <p>Total Service Load (w) = Σ (DL + LL) = {result.loads.totalLoad.toFixed(2)} kN/m²</p>
            <p className="text-sm pt-2"><strong>Factored Design Load (w<sub>u</sub>) = 1.5 × w = {result.loads.factoredLoad.toFixed(2)} kN/m²</strong></p>
          </div>
        </div>
      </div>

      {/* 2. Bending Moment & Section Adequacy */}
      <div className="report-card">
        <div className="report-header">2. Bending Moment & Section Adequacy (Cl 38.1)</div>
        <div className="p-4 text-xs space-y-4">
          <div className="bg-slate-50 p-4 border border-dashed rounded-lg space-y-3">
            <p className="font-bold underline text-primary">Moment Calculation Logic:</p>
            {inputs.slabType === 'one-way' ? (
              <p className="font-mono">M<sub>u</sub> = (w<sub>u</sub> × L²) / {inputs.condition === 'simply-supported' ? '8' : '10 (Support) / 12 (Span)'}</p>
            ) : inputs.slabType === 'two-way' ? (
              <p className="font-mono">M<sub>ux</sub> = α<sub>x</sub> × w<sub>u</sub> × L<sub>x</sub>² | M<sub>uy</sub> = α<sub>y</sub> × w<sub>u</sub> × L<sub>x</sub>²</p>
            ) : (
              <p className="font-mono">M<sub>u</sub> = (w<sub>u</sub> × L<sub>eff</sub>² / 2) + (w<sub>ru</sub> × L<sub>eff</sub>)</p>
            )}
            
            <div className="pt-2 border-t flex justify-between">
              <div>
                <p>Applied Peak M<sub>u</sub> = <strong>{result.checks.depth.criticalMoment.toFixed(2)} kNm</strong></p>
                <p>Limiting Moment Coeff (Q) = <strong>{fy >= 500 ? (fy >= 550 ? "0.131" : "0.133") : "0.138"}</strong></p>
              </div>
              <div className="text-right">
                <p>d<sub>req</sub> = √({result.checks.depth.criticalMoment.toFixed(2)}e6 / ({result.checks.depth.Rlim?.toFixed(2)} × 1000))</p>
                <p>d<sub>req</sub> = <strong>{result.checks.depth.requiredDepth.toFixed(1)} mm</strong></p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Design Reinforcement Schedule */}
      <div className="report-card">
        <div className="report-header">3. Detailed Reinforcement Calculation (Cl 26.5.2)</div>
        <Table className="border-none">
          <TableHeader className="bg-slate-100">
            <TableRow>
              <TableHead className="font-bold text-slate-800 h-10 border-r border-slate-200">Location & Formula</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200">M<sub>u</sub> (kNm)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200">A<sub>st</sub> Derivation</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200">A<sub>st,req</sub> (mm²)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200">Provided</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {inputs.slabType === 'one-way' && result.oneWay && (
              <>
                {renderReinforcementRow("Main Span (Lx)", result.oneWay.span, `Mu = (${wu.toFixed(2)} × ${Lx}²) / ${inputs.condition === 'simply-supported' ? '8' : '12'}`)}
                {renderReinforcementRow("Support (Lx)", result.oneWay.support, `Mu = (${wu.toFixed(2)} × ${Lx}²) / 10`)}
              </>
            )}
            {inputs.slabType === 'two-way' && result.twoWay && (
              <>
                {renderReinforcementRow("Span X (Lx)", result.twoWay.spanX, `Mu = ${result.twoWay.alphaX_pos.toFixed(4)} × ${wu.toFixed(2)} × ${Lx}²`)}
                {renderReinforcementRow("Support X (Lx)", result.twoWay.supportX, `Mu = ${result.twoWay.alphaX_neg.toFixed(4)} × ${wu.toFixed(2)} × ${Lx}²`)}
                {renderReinforcementRow("Span Y (Ly)", result.twoWay.spanY, `Mu = ${result.twoWay.alphaY_pos.toFixed(4)} × ${wu.toFixed(2)} × ${Lx}²`)}
                {renderReinforcementRow("Support Y (Ly)", result.twoWay.supportY, `Mu = ${result.twoWay.alphaY_neg.toFixed(4)} × ${wu.toFixed(2)} × ${Lx}²`)}
              </>
            )}
            {inputs.slabType === 'cantilever' && result.cantilever && (
              <>
                {renderReinforcementRow("Main Top Steel", result.cantilever.main, `Mu = (${wu.toFixed(2)}×${result.effectiveSpan?.toFixed(2)}²/2) + (${result.loads.factoredEdgeLoad?.toFixed(2)}×${result.effectiveSpan?.toFixed(2)})`)}
              </>
            )}
          </TableBody>
        </Table>
      </div>

      {/* 4. Shear Resistance Analysis */}
      <div className="report-card">
        <div className="report-header">4. Shear Resistance Analysis (Cl 40)</div>
        <div className="p-4 text-xs space-y-3">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-1">
              <p>• Max Factored Shear (V<sub>u</sub>) = <strong>{result.checks.shear.Vu.toFixed(2)} kN</strong></p>
              <p>• Nominal Shear Stress (τ<sub>v</sub>) = V<sub>u</sub> / (b × d)</p>
              <p className="pl-4 font-mono">τ<sub>v</sub> = ({result.checks.shear.Vu.toFixed(2)}×10³) / (1000×{d.toFixed(1)}) = <strong>{result.checks.shear.tau_v.toFixed(3)} N/mm²</strong></p>
            </div>
            <div className="bg-slate-50 p-3 rounded border">
              <p className="font-bold text-primary mb-1">Concrete Capacity (τ<sub>c</sub>):</p>
              <p>• Base τ<sub>c</sub> = {result.checks.shear.tau_c_base.toFixed(3)} N/mm²</p>
              <p>• Depth Factor (k) = {result.checks.shear.k_factor.toFixed(2)}</p>
              <p>• <strong>Allowable τ<sub>c</sub> = {result.checks.shear.tau_c.toFixed(3)} N/mm²</strong></p>
            </div>
          </div>
          <div className={`p-2 text-center rounded border ${result.checks.shear.status === 'Safe' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            <strong>Result: {result.checks.shear.tau_v.toFixed(3)} ≤ {result.checks.shear.tau_c.toFixed(3)} → {result.checks.shear.status.toUpperCase()} IN SHEAR</strong>
          </div>
        </div>
      </div>

      {/* 5. Deflection Control Analysis */}
      <div className="report-card">
        <div className="report-header">5. Deflection Control Analysis (Cl 23.2.1)</div>
        <div className="p-4 text-xs space-y-4">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-3">
              <p className="font-bold border-b pb-1">Modification Factor (k<sub>t</sub>):</p>
              <p>• Basic L/d = <strong>{result.checks.deflection.basic_ld}</strong></p>
              <p>• Service Stress (f<sub>s</sub>) = 0.58 × f<sub>y</sub> × (A<sub>st,req</sub>/A<sub>st,prov</sub>)</p>
              <p className="pl-4">f<sub>s</sub> = 0.58 × {fy} × ({(result.checks.deflection.fs / (0.58 * fy)).toFixed(3)}) = <strong>{result.checks.deflection.fs.toFixed(1)} N/mm²</strong></p>
              <p>• Percentage Steel (p<sub>t</sub>) = <strong>{(result.checks.deflection.pt_provided || 0).toFixed(3)}%</strong></p>
            </div>
            <div className="bg-slate-50 p-4 border rounded-lg space-y-2">
              <p className="font-bold text-primary">Allowable Ratio:</p>
              <p>• Modification Factor (k<sub>t</sub>) = <strong>{result.checks.deflection.kt.toFixed(3)}</strong></p>
              <p className="font-mono">Allowable L/d = {result.checks.deflection.basic_ld} × {result.checks.deflection.kt.toFixed(3)} = <strong>{result.checks.deflection.allowable_ld.toFixed(2)}</strong></p>
              <p>• Actual L/d = {((inputs.lx * 1000) / d).toFixed(2)}</p>
            </div>
          </div>
          <div className={`p-2 text-center rounded border ${result.checks.deflection.status === 'Safe' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            <strong>Result: Actual L/d ≤ Allowable L/d → {result.checks.deflection.status.toUpperCase()}</strong>
          </div>
        </div>
      </div>

      {/* 6. Structural Analysis Diagrams */}
      <div className="report-card">
        <div className="report-header">6. Structural Analysis Diagrams</div>
        <div className="p-4"><SlabDiagrams inputs={inputs} result={result} isPrint={true} /></div>
      </div>

      <div className="mt-8 pt-6 border-t-2 border-slate-300 text-center">
        <p className="text-[8pt] text-slate-500 italic leading-tight">This structural report is computer-generated based on IS 456:2000. All engineering assumptions must be verified by a registered professional engineer before construction.</p>
        <p className="text-[10pt] font-black mt-3 text-primary tracking-widest uppercase">END OF STRUCTURAL REPORT</p>
      </div>
    </div>
  );
};
