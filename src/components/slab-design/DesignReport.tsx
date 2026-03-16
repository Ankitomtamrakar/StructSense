"use client"

import React, { useState, useEffect } from 'react';
import { SlabInputs, DesignResult, formatNum } from "@/lib/slab-calculations";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SlabDiagrams } from "./SlabDiagrams";

interface Props {
  inputs: SlabInputs;
  result: DesignResult;
  projectTitle: string;
}

export const DesignReport: React.FC<Props> = ({ inputs, result, projectTitle }) => {
  const [reportDate, setReportDate] = useState("");
  
  // Set date on mount to avoid hydration mismatches
  useEffect(() => {
    setReportDate(new Date().toLocaleDateString());
  }, []);

  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);
  const Lx = inputs.lx;
  const d = result.effectiveDepth;
  const b = 1000;

  const getBoundaryConditionLabel = () => {
    if (inputs.slabType === 'one-way') {
      return inputs.condition === 'simply-supported' ? 'Simply Supported' : 'Continuous';
    } else {
      const cases: Record<number, string> = {
        1: "Case 1 - Interior Panels",
        2: "Case 2 - One Short Edge Discontinuous",
        3: "Case 3 - One Long Edge Discontinuous",
        4: "Case 4 - Two Adjacent Edges Discontinuous",
        5: "Case 5 - Two Short Edges Discontinuous",
        6: "Case 6 - Two Long Edges Discontinuous",
        7: "Case 7 - Three Edges Discontinuous (One Long Edge Cont.)",
        8: "Case 8 - Three Edges Discontinuous (One Short Edge Cont.)",
        9: "Case 9 - Four Edges Discontinuous",
      };
      return cases[inputs.twoWayCondition] || `Case ${inputs.twoWayCondition}`;
    }
  };

  return (
    <div className="hidden print:block font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white">
      {/* Professional Header */}
      <div className="mb-6 overflow-hidden rounded-t-lg shadow-md border-b-4 border-yellow-500">
        {/* Primary Branding Row */}
        <div className="p-6 flex justify-between items-center print-color-adjust:exact"
        style={{ 
        backgroundColor: '#1e293b', 
        WebkitPrintColorAdjust: 'exact' 
        }}>
          <div className="space-y-1">
          <h1 className="text-2xl font-black tracking-tight text-white uppercase leading-tight"> {projectTitle || "STRUCTURAL DESIGN REPORT"}</h1>
            <div className="flex items-center gap-3">
              <span className="bg-yellow-500 text-slate-900 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider print-color-adjust:exact">
              Developed by Ankit Tamrakar
              </span>
              <p className="text-xs font-semibold text-slate-300">Slab ID: <span className="text-white">{inputs.slabId}</span> | Date: {reportDate}
              </p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
      <h2 className="text-xl font-black italic tracking-tighter text-yellow-500 leading-none">
        SlabSense
      </h2>
      <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">
        IS 456:2000 | SP-16
      </p>
    </div>
        </div>
        <div className="p-4 grid grid-cols-3 gap-6 text-xs bg-shaded">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Slab Type:</span> <strong className="text-primary">{inputs.slabType.toUpperCase()}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Short Span (L<sub>x</sub>):</span> <strong className="text-primary">{inputs.lx} m</strong></p>
            {inputs.slabType === 'two-way' && <p className="flex justify-between"><span>Long Span (L<sub>y</sub>):</span> <strong className="text-primary">{inputs.ly} m</strong></p>}
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete Grade:</span> <strong className="text-primary">M{inputs.concreteGrade}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel Grade:</span> <strong className="text-primary">Fe{inputs.steelGrade}</strong></p>
            <p className="flex justify-between"><span>Condition:</span> <strong className="text-primary text-right pl-2">{getBoundaryConditionLabel()}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Overall Depth (D):</span> <strong className="text-primary">{inputs.totalDepth} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Effective Depth (d):</span> <strong className="text-primary">{d.toFixed(1)} mm</strong></p>
            <p className="flex justify-between"><span>Clear Cover:</span> <strong className="text-primary">{inputs.clearCover} mm</strong></p>
          </div>
        </div>
      </div>

      {/* 1. Load Calculations */}
      <div className="report-card">
        <div className="report-header">1. Load Calculation (IS 456:2000)</div>
        <div className="p-4 text-xs space-y-2">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <p>• Dead Load (Self Weight) = {inputs.totalDepth / 1000} m × 25 kN/m³ = <strong>{formatNum((inputs.totalDepth / 1000) * 25)} kN/m²</strong></p>
              <p>• Floor Finish = <strong>{inputs.floorFinish} kN/m²</strong></p>
              <p>• Live Load = <strong>{inputs.liveLoad} kN/m²</strong></p>
            </div>
            <div className="bg-slate-50 p-4 border-2 border-slate-200 rounded-lg">
              <p className="font-bold text-slate-700 mb-1 flex items-center gap-2">Total Design Load:</p>
              <p>Service Load (w) = {formatNum(result.loads.totalLoad)} kN/m²</p>
              <p className="text-sm pt-1 border-t mt-1">Design Factored Load (w<sub>u</sub>) = 1.5 × w = <strong className="text-primary">{formatNum(result.loads.factoredLoad)} kN/m²</strong></p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Bending Moments */}
      <div className="report-card">
        <div className="report-header">2. Bending Moment Analysis & Coefficients</div>
        <div className="p-4 text-xs">
          {inputs.slabType === 'one-way' ? (
            <div className="space-y-2">
              <p>Analysis for One-Way Slab per Clause 22 of IS 456:2000:</p>
              <p className="font-mono bg-slate-100 p-2 rounded">M<sub>u</sub> = (w<sub>u</sub> × L<sub>x</sub>²) / Coefficient</p>
              <div className="inline-block bg-slate-50 p-3 px-4 border border-primary/20 rounded shadow-sm">
                Coefficient for {inputs.condition === 'simply-supported' ? 'Simply Supported' : 'Continuous'}: <strong className="text-primary">{inputs.condition === 'simply-supported' ? '8' : '12 (Span) / 10 (Support)'}</strong>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p>Two-Way Slab Moment Coefficients from <strong>IS 456:2000 Table 26 (Case {inputs.twoWayCondition})</strong>:</p>
              <div className="grid grid-cols-4 gap-2 text-center bg-slate-100 p-3 border-2 border-slate-200 rounded font-bold text-primary">
                <div className="border-r border-slate-300">α<sub>x</sub>(+) : {result.twoWay?.alphaX_pos.toFixed(4)}</div>
                <div className="border-r border-slate-300">α<sub>x</sub>(-) : {result.twoWay?.alphaX_neg.toFixed(4)}</div>
                <div className="border-r border-slate-300">α<sub>y</sub>(+) : {result.twoWay?.alphaY_pos.toFixed(4)}</div>
                <div>α<sub>y</sub>(-) : {result.twoWay?.alphaY_neg.toFixed(4)}</div>
              </div>
              <p className="italic mt-1 text-slate-600 font-mono">M<sub>x</sub> = α<sub>x</sub> · w<sub>u</sub> · L<sub>x</sub>² | M<sub>y</sub> = α<sub>y</sub> · w<sub>u</sub> · L<sub>x</sub>²</p>
            </div>
          )}
        </div>
      </div>

      {/* 3. Reinforcement Table */}
      <div className="report-card">
        <div className="report-header">3. Design Reinforcement Schedule</div>
        <Table className="border-none">
          <TableHeader className="bg-slate-100">
            <TableRow>
              <TableHead className="font-bold text-slate-800 h-10 border-r border-slate-200">Location</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200">M<sub>u</sub> (kNm)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200">A<sub>st</sub> Req (mm²)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200">Provided</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {inputs.slabType === 'one-way' && result.oneWay ? (
              <>
                <TableRow>
                  <TableCell className="font-medium border-r border-slate-200">Main Span (L<sub>x</sub>)</TableCell>
                  <TableCell className="text-center border-r border-slate-200">{formatNum(result.oneWay.span.Mu)}</TableCell>
                  <TableCell className="text-center border-r border-slate-200">{formatNum(result.oneWay.span.astRequired, 0)}</TableCell>
                  <TableCell className="text-center border-r border-slate-200">T{result.oneWay.span.barDiaProvided} @ {result.oneWay.span.spacingProvided} mm</TableCell>
                  <TableCell className="text-center"><span className={`status-badge ${result.oneWay.span.status === 'Safe' ? 'status-safe-print' : 'status-safe-print'}`}>{result.oneWay.span.status}</span></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium border-r border-slate-200">Support (L<sub>x</sub>)</TableCell>
                  <TableCell className="text-center border-r border-slate-200">{formatNum(result.oneWay.support.Mu)}</TableCell>
                  <TableCell className="text-center border-r border-slate-200">{formatNum(result.oneWay.support.astRequired, 0)}</TableCell>
                  <TableCell className="text-center border-r border-slate-200">T{result.oneWay.support.barDiaProvided} @ {result.oneWay.support.spacingProvided} mm</TableCell>
                  <TableCell className="text-center"><span className={`status-badge ${result.oneWay.support.status === 'Safe' ? 'status-safe-print' : 'status-safe-print'}`}>{result.oneWay.support.status}</span></TableCell>
                </TableRow>
              </>
            ) : result.twoWay ? (
              <>
                <TableRow><TableCell className="font-medium border-r">Span (L<sub>x</sub>)</TableCell><TableCell className="text-center border-r">{formatNum(result.twoWay.spanX.Mu)}</TableCell><TableCell className="text-center border-r">{formatNum(result.twoWay.spanX.astRequired, 0)}</TableCell><TableCell className="text-center border-r">T{result.twoWay.spanX.barDiaProvided} @ {result.twoWay.spanX.spacingProvided} mm</TableCell><TableCell className="text-center"><span className={`status-badge status-safe-print`}>{result.twoWay.spanX.status}</span></TableCell></TableRow>
                <TableRow><TableCell className="font-medium border-r">Support (L<sub>x</sub>)</TableCell><TableCell className="text-center border-r">{formatNum(result.twoWay.supportX.Mu)}</TableCell><TableCell className="text-center border-r">{formatNum(result.twoWay.supportX.astRequired, 0)}</TableCell><TableCell className="text-center border-r">T{result.twoWay.supportX.barDiaProvided} @ {result.twoWay.supportX.spacingProvided} mm</TableCell><TableCell className="text-center"><span className={`status-badge status-safe-print`}>{result.twoWay.supportX.status}</span></TableCell></TableRow>
                <TableRow><TableCell className="font-medium border-r">Span (L<sub>y</sub>)</TableCell><TableCell className="text-center border-r">{formatNum(result.twoWay.spanY.Mu)}</TableCell><TableCell className="text-center border-r">{formatNum(result.twoWay.spanY.astRequired, 0)}</TableCell><TableCell className="text-center border-r">T{result.twoWay.spanY.barDiaProvided} @ {result.twoWay.spanY.spacingProvided} mm</TableCell><TableCell className="text-center"><span className={`status-badge status-safe-print`}>{result.twoWay.spanY.status}</span></TableCell></TableRow>
                <TableRow><TableCell className="font-medium border-r">Support (L<sub>y</sub>)</TableCell><TableCell className="text-center border-r">{formatNum(result.twoWay.supportY.Mu)}</TableCell><TableCell className="text-center border-r">{formatNum(result.twoWay.supportY.astRequired, 0)}</TableCell><TableCell className="text-center border-r">T{result.twoWay.supportY.barDiaProvided} @ {result.twoWay.supportY.spacingProvided} mm</TableCell><TableCell className="text-center"><span className={`status-badge status-safe-print`}>{result.twoWay.supportY.status}</span></TableCell></TableRow>
              </>
            ) : null}
          </TableBody>
        </Table>
      </div>

      {/* 4. Detailed Step-by-Step Design Checks */}
      <div className="report-card">
        <div className="report-header">4. Detailed Step-by-Step Design Checks</div>
        <div className="p-4 space-y-6">
          {/* Deflection Check */}
          <div className="bg-slate-50 p-4 border-2 border-slate-200 rounded-lg shadow-sm">
            <h4 className="text-sm font-bold text-primary border-b border-primary/20 pb-2 mb-3 uppercase flex justify-between items-center">
              A. Deflection Check (IS 456 Cl. 23.2.1)
              <span className={`status-badge px-3 py-1 rounded ${result.checks.deflection.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>{result.checks.deflection.status}</span>
            </h4>
            <div className="grid grid-cols-1 gap-4 text-xs font-mono leading-relaxed">
              <div className="grid grid-cols-2 gap-4 border-b pb-3">
                <div className="space-y-1">
                  <p>1. Span (L<sub>x</sub>) = {Lx * 1000} mm</p>
                  <p>2. Eff. Depth (d) = {d.toFixed(1)} mm</p>
                  <p>3. Actual L<sub>x</sub>/d = L<sub>x</sub> / d = <strong className="text-blue-700">{(Lx * 1000 / d).toFixed(2)}</strong></p>
                </div>
                <div className="space-y-1">
                  <p>4. Basic L/d = {result.checks.deflection.basic_ld}</p>
                  <p>Ref: Cl 23.2.1 for {inputs.slabType} slabs</p>
                </div>
              </div>
              <div className="space-y-2 pt-1">
                <p>5. Service Stress (f<sub>s</sub>) calculation:</p>
                <p className="bg-slate-100 p-2 italic">f<sub>s</sub> = 0.58 · f<sub>y</sub> · (A<sub>st,req</sub> / A<sub>st,prov</sub>) = <strong className="text-blue-700">{formatNum(result.checks.deflection.fs, 2)} N/mm²</strong></p>
                
                <p className="mt-2">6. Modification Factor (k<sub>t</sub>) from Fig 4:</p>
                <p className="bg-slate-100 p-2 italic">k<sub>t</sub> depends on p<sub>t</sub> = {formatNum(result.checks.shear.pt_provided, 3)}% and f<sub>s</sub> = {formatNum(result.checks.deflection.fs, 2)}</p>
                <p className="pl-4 font-bold">k<sub>t</sub> = <strong className="text-blue-700">{formatNum(result.checks.deflection.kt, 3)}</strong></p>
                
                <p className="mt-2">7. Allowable L/d = Basic · k<sub>t</sub> = {result.checks.deflection.basic_ld} · {formatNum(result.checks.deflection.kt, 3)} = <strong className="text-blue-700">{result.checks.deflection.allowable_ld.toFixed(2)}</strong></p>
              </div>
            </div>
            <p className="text-[10pt] mt-4 font-bold text-center border-t pt-3 border-dashed border-slate-300">
              {(Lx * 1000 / d) <= result.checks.deflection.allowable_ld ? "Actual Lx/d ≤ Allowable L/d → HENCE SAFE" : "Actual Lx/d > Allowable L/d → UNSAFE"}
            </p>
          </div>

          {/* Shear Check */}
          <div className="bg-slate-50 p-4 border-2 border-slate-200 rounded-lg shadow-sm">
            <h4 className="text-sm font-bold text-primary border-b border-primary/20 pb-2 mb-3 uppercase flex justify-between items-center">
              B. Shear Check (IS 456 Cl. 40)
              <span className={`status-badge px-3 py-1 rounded ${result.checks.shear.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>{result.checks.shear.status}</span>
            </h4>
            <div className="grid grid-cols-1 gap-4 text-xs font-mono leading-relaxed">
              <div className="grid grid-cols-2 gap-4 border-b pb-3 mb-1">
                <div className="space-y-1">
                  <p>1. Factored Shear V<sub>u</sub> = w<sub>u</sub> · L<sub>x</sub> / 2 = <strong>{formatNum(result.checks.shear.Vu)} kN</strong></p>
                  <p>2. Shear Stress τ<sub>v</sub> = V<sub>u</sub> / (b · d) = <strong>{formatNum(result.checks.shear.tau_v, 4)} N/mm²</strong></p>
                  <p>3. Reinforcement p<sub>t</sub> = (A<sub>st,prov</sub> / b·d) · 100 = <strong>{formatNum(result.checks.shear.pt_provided, 3)} %</strong></p>
                </div>
                <div className="space-y-1">
                  <p>4. Factor β = max(0.8 f<sub>ck</sub> / 6.89 p<sub>t</sub>, 1) = <strong>{formatNum(result.checks.shear.beta, 3)}</strong></p>
                  <p>Concrete Grade f<sub>ck</sub> = M{fck}</p>
                </div>
              </div>
              
              <div className="space-y-2 pt-1">
                <p>5. Design Shear Strength of Concrete (τ<sub>c</sub>):</p>
                <p className="bg-slate-100 p-2 italic">τ<sub>c</sub> = [0.85 · √(0.8 f<sub>ck</sub>) · (√(1 + 5β) - 1)] / (6β) = <strong className="text-blue-700">{formatNum(result.checks.shear.tau_c_base, 4)} N/mm²</strong></p>
                
                <p className="mt-2">6. Permissible Shear Strength (τ<sub>c,slab</sub>) Ref. Cl. 40.2.1.1:</p>
                <p className="bg-slate-100 p-2 italic">τ<sub>c,slab</sub> = k · τ<sub>c</sub></p>
                <p className="pl-4">Where factor <strong>k = {result.checks.shear.k_factor.toFixed(2)}</strong> for slab depth D = {inputs.totalDepth} mm</p>
                <p className="pl-4 font-bold">τ<sub>c,slab</sub> = {result.checks.shear.k_factor.toFixed(2)} × {formatNum(result.checks.shear.tau_c_base, 4)} = <strong className="text-blue-700">{formatNum(result.checks.shear.tau_c, 4)} N/mm²</strong></p>
              </div>
            </div>
            <p className="text-[10pt] mt-4 font-bold text-center border-t pt-3 border-dashed border-slate-300">
              {result.checks.shear.tau_v <= result.checks.shear.tau_c ? "τv ≤ τc,slab → HENCE SAFE IN SHEAR" : "τv > τc,slab → SHEAR REINFORCEMENT REQUIRED"}
            </p>
          </div>
        </div>
      </div>

      {/* 5. Analysis Diagrams */}
      <div className="report-card">
        <div className="report-header">5. Structural Analysis Diagrams</div>
        <div className="p-4">
          <SlabDiagrams inputs={inputs} result={result} isPrint={true} />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t-2 border-slate-300 text-center">
        <p className="text-[8pt] text-slate-500 italic leading-tight">This structural report is computer-generated based on IS 456:2000 code provisions. All engineering assumptions must be verified by a registered professional engineer before construction.</p>
        <p className="text-[10pt] font-black mt-3 text-primary tracking-widest uppercase">END OF STRUCTURAL REPORT</p>
      </div>
    </div>
  );
};
