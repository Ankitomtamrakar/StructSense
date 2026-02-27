"use client"

import React from 'react';
import { SlabInputs, DesignResult, formatNum } from "@/lib/slab-calculations";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SlabDiagrams } from "./SlabDiagrams";

interface Props {
  inputs: SlabInputs;
  result: DesignResult;
  projectTitle: string;
}

export const DesignReport: React.FC<Props> = ({ inputs, result, projectTitle }) => {
  const date = new Date().toLocaleDateString();
  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);
  const Lx = inputs.lx;
  const d = result.effectiveDepth;
  const b = 1000;

  // Intermediate values for Shear
  const mainAst = inputs.slabType === 'one-way' ? result.oneWay?.span.astProvided || 0 : result.twoWay?.spanX.astProvided || 0;
  const pt = (mainAst / (b * d)) * 100;
  const beta = Math.max((0.8 * fck) / (6.89 * pt), 1);

  return (
    <div className="hidden print:block font-sans text-slate-900 p-2 max-w-[210mm] mx-auto bg-white">
      {/* 0. Professional Header */}
      <div className="report-card mb-6">
        <div className="bg-[#2d4a63] text-white p-6 flex justify-between items-center print-color-adjust:exact">
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase leading-none">{projectTitle || "STRUCTURAL DESIGN REPORT"}</h1>
            <p className="text-xs mt-2 font-medium opacity-90">Slab ID: <span className="text-white">{inputs.slabId}</span> | Date: {date}</p>
          </div>
          <div className="text-right border-l border-white/30 pl-6">
            <h2 className="text-lg font-bold">SlabDesign Pro</h2>
            <p className="text-[10px] tracking-widest uppercase opacity-80">IS 456:2000 | SP-16</p>
          </div>
        </div>
        <div className="p-4 grid grid-cols-3 gap-6 text-xs bg-shaded">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Slab Type:</span> <strong>{inputs.slabType.toUpperCase()}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Short Span (Lx):</span> <strong>{inputs.lx} m</strong></p>
            <p className="flex justify-between"><span>Long Span (Ly):</span> <strong>{inputs.ly} m</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete Grade:</span> <strong>M{inputs.concreteGrade}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel Grade:</span> <strong>Fe{inputs.steelGrade}</strong></p>
            <p className="flex justify-between"><span>Condition:</span> <strong>{inputs.condition === 'simply-supported' ? 'S.S.' : 'Cont.'}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Overall Depth (D):</span> <strong>{inputs.totalDepth} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Effective Depth (d):</span> <strong>{d.toFixed(1)} mm</strong></p>
            <p className="flex justify-between"><span>Clear Cover:</span> <strong>{inputs.clearCover} mm</strong></p>
          </div>
        </div>
      </div>

      {/* 1. Load Calculations */}
      <div className="report-card">
        <div className="report-header">1. Load Calculation (IS 456:2000)</div>
        <div className="p-4 text-xs space-y-2">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-1">
              <p>• Dead Load (Self Weight) = {inputs.totalDepth / 1000} m × 25 kN/m³ = <strong>{formatNum((inputs.totalDepth / 1000) * 25)} kN/m²</strong></p>
              <p>• Floor Finish = <strong>{inputs.floorFinish} kN/m²</strong></p>
              <p>• Live Load = <strong>{inputs.liveLoad} kN/m²</strong></p>
            </div>
            <div className="bg-slate-50 p-3 border border-slate-200 rounded">
              <p className="font-bold text-slate-600 mb-1">Total Design Load:</p>
              <p>Service Load (w) = {formatNum(result.loads.totalLoad)} kN/m²</p>
              <p className="text-sm">Design Factored Load (w<sub>u</sub>) = 1.5 × w = <strong className="text-[#2d4a63]">{formatNum(result.loads.factoredLoad)} kN/m²</strong></p>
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
              <p>Formula: M<sub>u</sub> = (w<sub>u</sub> × L<sub>x</sub>²) / Coefficient</p>
              <div className="inline-block bg-slate-50 p-2 px-4 border rounded">
                Coefficient for {inputs.condition === 'simply-supported' ? 'Simply Supported' : 'Continuous'}: <strong>{inputs.condition === 'simply-supported' ? '8' : '12 (Span) / 10 (Support)'}</strong>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p>Two-Way Slab Moment Coefficients from <strong>IS 456:2000 Table 26 (Case {inputs.twoWayCondition})</strong>:</p>
              <div className="grid grid-cols-4 gap-2 text-center bg-slate-50 p-2 border border-slate-200 rounded font-bold">
                <div className="border-r border-slate-200">α<sub>x</sub>(+) : {result.twoWay?.alphaX_pos.toFixed(4)}</div>
                <div className="border-r border-slate-200">α<sub>x</sub>(-) : {result.twoWay?.alphaX_neg.toFixed(4)}</div>
                <div className="border-r border-slate-200">α<sub>y</sub>(+) : {result.twoWay?.alphaY_pos.toFixed(4)}</div>
                <div>α<sub>y</sub>(-) : {result.twoWay?.alphaY_neg.toFixed(4)}</div>
              </div>
              <p className="italic mt-1">M<sub>x</sub> = α<sub>x</sub> · w<sub>u</sub> · L<sub>x</sub>² | M<sub>y</sub> = α<sub>y</sub> · w<sub>u</sub> · L<sub>x</sub>²</p>
            </div>
          )}
        </div>
      </div>

      {/* 3. Reinforcement Table */}
      <div className="report-card">
        <div className="report-header">3. Design Reinforcement Schedule</div>
        <Table className="border-none">
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="font-bold text-slate-700 h-8">Location</TableHead>
              <TableHead className="font-bold text-slate-700 text-center h-8">M<sub>u</sub> (kNm)</TableHead>
              <TableHead className="font-bold text-slate-700 text-center h-8">A<sub>st</sub> Req (mm²)</TableHead>
              <TableHead className="font-bold text-slate-700 text-center h-8">Provided</TableHead>
              <TableHead className="font-bold text-slate-700 text-center h-8">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {inputs.slabType === 'one-way' && result.oneWay ? (
              <>
                <TableRow>
                  <TableCell>Main Span (L<sub>x</sub>)</TableCell>
                  <TableCell className="text-center">{formatNum(result.oneWay.span.Mu)}</TableCell>
                  <TableCell className="text-center">{formatNum(result.oneWay.span.astRequired, 0)}</TableCell>
                  <TableCell className="text-center">T{result.oneWay.span.barDiaProvided} @ {result.oneWay.span.spacingProvided} mm</TableCell>
                  <TableCell className="text-center"><span className={`status-badge ${result.oneWay.span.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>{result.oneWay.span.status}</span></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Support (L<sub>x</sub>)</TableCell>
                  <TableCell className="text-center">{formatNum(result.oneWay.support.Mu)}</TableCell>
                  <TableCell className="text-center">{formatNum(result.oneWay.support.astRequired, 0)}</TableCell>
                  <TableCell className="text-center">T{result.oneWay.support.barDiaProvided} @ {result.oneWay.support.spacingProvided} mm</TableCell>
                  <TableCell className="text-center"><span className={`status-badge ${result.oneWay.support.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>{result.oneWay.support.status}</span></TableCell>
                </TableRow>
              </>
            ) : result.twoWay ? (
              <>
                <TableRow><TableCell>Span (L<sub>x</sub>)</TableCell><TableCell className="text-center">{formatNum(result.twoWay.spanX.Mu)}</TableCell><TableCell className="text-center">{formatNum(result.twoWay.spanX.astRequired, 0)}</TableCell><TableCell className="text-center">T{result.twoWay.spanX.barDiaProvided} @ {result.twoWay.spanX.spacingProvided} mm</TableCell><TableCell className="text-center"><span className={`status-badge status-safe-print`}>{result.twoWay.spanX.status}</span></TableCell></TableRow>
                <TableRow><TableCell>Support (L<sub>x</sub>)</TableCell><TableCell className="text-center">{formatNum(result.twoWay.supportX.Mu)}</TableCell><TableCell className="text-center">{formatNum(result.twoWay.supportX.astRequired, 0)}</TableCell><TableCell className="text-center">T{result.twoWay.supportX.barDiaProvided} @ {result.twoWay.supportX.spacingProvided} mm</TableCell><TableCell className="text-center"><span className={`status-badge status-safe-print`}>{result.twoWay.supportX.status}</span></TableCell></TableRow>
                <TableRow><TableCell>Span (L<sub>y</sub>)</TableCell><TableCell className="text-center">{formatNum(result.twoWay.spanY.Mu)}</TableCell><TableCell className="text-center">{formatNum(result.twoWay.spanY.astRequired, 0)}</TableCell><TableCell className="text-center">T{result.twoWay.spanY.barDiaProvided} @ {result.twoWay.spanY.spacingProvided} mm</TableCell><TableCell className="text-center"><span className={`status-badge status-safe-print`}>{result.twoWay.spanY.status}</span></TableCell></TableRow>
                <TableRow><TableCell>Support (L<sub>y</sub>)</TableCell><TableCell className="text-center">{formatNum(result.twoWay.supportY.Mu)}</TableCell><TableCell className="text-center">{formatNum(result.twoWay.supportY.astRequired, 0)}</TableCell><TableCell className="text-center">T{result.twoWay.supportY.barDiaProvided} @ {result.twoWay.supportY.spacingProvided} mm</TableCell><TableCell className="text-center"><span className={`status-badge status-safe-print`}>{result.twoWay.supportY.status}</span></TableCell></TableRow>
              </>
            ) : null}
          </TableBody>
        </Table>
      </div>

      {/* 4. Detailed Serviceability Checks */}
      <div className="report-card">
        <div className="report-header">4. Detailed Step-by-Step Design Checks</div>
        <div className="p-4 space-y-6">
          {/* Deflection Check */}
          <div className="bg-slate-50 p-4 border rounded">
            <h4 className="text-sm font-bold text-[#2d4a63] border-b border-[#2d4a63]/20 pb-1 mb-3 uppercase flex justify-between">
              A. Deflection Check (IS 456 Cl. 23.2.1)
              <span className={`status-badge ${result.checks.deflection.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>{result.checks.deflection.status}</span>
            </h4>
            <div className="grid grid-cols-2 gap-4 text-xs font-mono">
              <div className="space-y-1">
                <p>1. Span (L<sub>x</sub>) = {Lx * 1000} mm</p>
                <p>2. Eff. Depth (d) = {d.toFixed(1)} mm</p>
                <p>3. Actual L/d = L<sub>x</sub> / d = <strong className="text-blue-700">{(Lx * 1000 / d).toFixed(2)}</strong></p>
              </div>
              <div className="space-y-1">
                <p>4. Basic L/d = {inputs.slabType === 'one-way' ? (inputs.condition === 'simply-supported' ? '20' : '26') : (inputs.lx > 3.5 ? '20' : '35')}</p>
                <p>5. Mod. Factor (k<sub>t</sub>) = 1.25 (Assumed)</p>
                <p>6. Allowable L/d = Basic · k<sub>t</sub> = <strong className="text-blue-700">{result.checks.deflection.allowable_ld.toFixed(2)}</strong></p>
              </div>
            </div>
            <p className="text-[10pt] mt-3 font-bold text-center border-t pt-2 border-dashed">
              {(Lx * 1000 / d) <= result.checks.deflection.allowable_ld ? "Actual L/d ≤ Allowable L/d → HENCE SAFE" : "Actual L/d > Allowable L/d → UNSAFE"}
            </p>
          </div>

          {/* Shear Check */}
          <div className="bg-slate-50 p-4 border rounded">
            <h4 className="text-sm font-bold text-[#2d4a63] border-b border-[#2d4a63]/20 pb-1 mb-3 uppercase flex justify-between">
              B. Shear Check (IS 456 Cl. 40)
              <span className={`status-badge ${result.checks.shear.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>{result.checks.shear.status}</span>
            </h4>
            <div className="grid grid-cols-2 gap-4 text-xs font-mono">
              <div className="space-y-1">
                <p>1. Factored Shear V<sub>u</sub> = w<sub>u</sub> · L<sub>x</sub> / 2 = <strong>{formatNum(result.checks.shear.Vu)} kN</strong></p>
                <p>2. Shear Stress τ<sub>v</sub> = V<sub>u</sub> / (b · d) = <strong>{formatNum(result.checks.shear.tau_v, 4)} N/mm²</strong></p>
                <p>3. Reinforcement p<sub>t</sub> = (A<sub>st,prov</sub> / b·d) · 100 = <strong>{formatNum(pt, 3)} %</strong></p>
              </div>
              <div className="space-y-1">
                <p>4. Factor β = max(0.8 f<sub>ck</sub> / 6.89 p<sub>t</sub>, 1) = <strong>{formatNum(beta, 3)}</strong></p>
                <p>5. τ<sub>c</sub> = [0.85√0.8f<sub>ck</sub>(√(1+5β)-1)] / 6β</p>
                <p>6. Permissible τ<sub>c</sub> = <strong className="text-blue-700">{formatNum(result.checks.shear.tau_c, 4)} N/mm²</strong></p>
              </div>
            </div>
            <p className="text-[10pt] mt-3 font-bold text-center border-t pt-2 border-dashed">
              {result.checks.shear.tau_v <= result.checks.shear.tau_c ? "τv ≤ τc → HENCE SAFE IN SHEAR" : "τv > τc → SHEAR REINFORCEMENT REQUIRED"}
            </p>
          </div>
        </div>
      </div>

      {/* 5. Analysis Diagrams */}
      <div className="report-card">
        <div className="report-header">5. Structural Analysis Diagrams</div>
        <div className="p-4 grid grid-cols-2 gap-8">
          <SlabDiagrams inputs={inputs} result={result} />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-slate-300 text-center">
        <p className="text-[8pt] text-slate-500 italic">This structural report is computer-generated. All engineering assumptions must be verified by a registered professional engineer. Design strictly follows IS 456:2000 code provisions.</p>
        <p className="text-[10pt] font-black mt-2 text-[#2d4a63] tracking-widest uppercase">END OF REPORT</p>
      </div>
    </div>
  );
};