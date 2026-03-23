"use client"

import React, { useState, useEffect } from 'react';
import { StaircaseInputs, StaircaseResult } from "@/lib/staircase-calculations";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StaircaseDiagrams } from "./StaircaseDiagrams";

interface Props {
  inputs: StaircaseInputs;
  result: StaircaseResult;
  projectTitle: string;
}

export const StaircaseReport: React.FC<Props> = ({ inputs, result, projectTitle }) => {
  const [reportDate, setReportDate] = useState("");
  
  useEffect(() => {
    setReportDate(new Date().toLocaleDateString());
  }, []);

  const d = result.checks.depth.providedDepth;
  const D = inputs.waistDepth;
  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);
  const L = result.geometry.effectiveSpan;

  return (
    <div className="hidden print:block font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white">
      {/* Professional Header */}
      <div className="mb-6 overflow-hidden rounded-t-lg shadow-md border-b-4 border-yellow-500">
        <div className="p-6 flex justify-between items-center print-color-adjust:exact"
          style={{ backgroundColor: '#1e293b', WebkitPrintColorAdjust: 'exact' }}>
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-white uppercase leading-tight">
              {projectTitle || "STAIRCASE DESIGN REPORT"}
            </h1>
            <div className="flex items-center gap-3">
              <span className="bg-yellow-500 text-slate-900 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider print-color-adjust:exact">
                Developed by Ankit Tamrakar
              </span>
              <p className="text-xs font-semibold text-slate-300">
                Stair ID: <span className="text-white">{inputs.stairId}</span> | Date: {reportDate}
              </p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
            <h2 className="text-3xl font-brand font-bold text-yellow-500 leading-none">Struct<span className="text-slate-400">Sense</span></h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">IS 456:2000 | SP-16</p>
          </div>
        </div>
        <div className="p-4 grid grid-cols-3 gap-6 text-xs bg-shaded">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Riser (R):</span> <strong className="text-primary">{inputs.riser} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Tread (T):</span> <strong className="text-primary">{inputs.tread} mm</strong></p>
            <p className="flex justify-between"><span>No. of Treads:</span> <strong className="text-primary">{inputs.numTreads}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete Grade:</span> <strong className="text-primary">M{inputs.concreteGrade}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel Grade:</span> <strong className="text-primary">Fe{inputs.steelGrade}</strong></p>
            <p className="flex justify-between"><span>Angle (θ):</span> <strong className="text-primary">{result.geometry.angle.toFixed(1)}°</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Waist Depth (D):</span> <strong className="text-primary">{inputs.waistDepth} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Effective Span (L):</span> <strong className="text-primary">{L.toFixed(3)} m</strong></p>
            <p className="flex justify-between"><span>Clear Cover:</span> <strong className="text-primary">{inputs.clearCover} mm</strong></p>
          </div>
        </div>
      </div>

      {/* 1. Geometry & Config */}
      <div className="report-card">
        <div className="report-header">1. Geometry & Effective Span (IS 456:2000 Cl 33.1)</div>
        <div className="p-4 text-xs space-y-3">
          <p>• Floor Height = {result.geometry.floorHeight.toFixed(2)} m</p>
          <p>• Horizontal Going (G) = {inputs.numTreads} × {inputs.tread} mm = <strong>{(result.geometry.going * 1000).toFixed(0)} mm</strong></p>
          <p>• Effective Span (L) = G + X + Y = {result.geometry.going.toFixed(3)} + {(Math.min(inputs.landingBottom/2, 1000)/1000).toFixed(3)} + {(Math.min(inputs.landingTop/2, 1000)/1000).toFixed(3)} = <strong>{L.toFixed(3)} m</strong> (Ref: Cl 33.1)</p>
          <p className="text-[9px] italic text-muted-foreground">Note: Landing offsets are limited to max 1.0m as per Cl 33.1(a).</p>
        </div>
      </div>

      {/* 2. Load Calculations */}
      <div className="report-card">
        <div className="report-header">2. Detailed Load Calculation</div>
        <div className="p-4 text-xs">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <p className="font-bold underline">Loads on Going (on plan):</p>
              <p>• Self Wt of Waist = (25 × {D/1000} / cos{result.geometry.angle.toFixed(1)}°) = <strong>{result.loadDetails.going.selfWeightWaist?.toFixed(2)} kN/m²</strong></p>
              <p>• Self Wt of Steps = 0.5 × 25 × {inputs.riser/1000} = <strong>{result.loadDetails.going.selfWeightSteps?.toFixed(2)} kN/m²</strong></p>
              <p>• FF & Live Load = {inputs.floorFinish} + {inputs.liveLoad} = <strong>{(inputs.floorFinish + inputs.liveLoad).toFixed(2)} kN/m²</strong></p>
              <p>• Total Going Load (w<sub>g</sub>) = <strong>{result.loadDetails.going.total.toFixed(2)} kN/m²</strong></p>
            </div>
            <div className="bg-slate-50 p-4 border-2 border-slate-200 rounded-lg">
              <p className="font-bold text-slate-700 mb-1">Max Design Load:</p>
              <p>Critical Service Load (w) = {result.loads.totalLoad.toFixed(2)} kN/m²</p>
              <p className="text-sm pt-1 border-t mt-1">Factored Load (w<sub>u</sub>) = 1.5 × w = <strong className="text-primary">{result.loads.factoredLoad.toFixed(2)} kN/m²</strong> (Ref: Cl 36.4)</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bending Moment & Depth Check */}
      <div className="report-card">
        <div className="report-header">3. Bending Moment & Depth Adequacy (Cl 38.1)</div>
        <div className="p-4 text-xs space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1 bg-slate-100 p-3 rounded border">
              <p className="font-mono">M<sub>u</sub> = (w<sub>u</sub> × L²) / 8</p>
              <p>M<sub>u</sub> = ({result.loads.factoredLoad.toFixed(2)} × {L.toFixed(3)}²) / 8 = <strong className="text-primary">{result.reinforcement.main.Mu.toFixed(2)} kNm</strong></p>
            </div>
            <div className="space-y-1 bg-slate-50 p-3 rounded border">
              <p className="font-bold">Required d Calculation (LSM):</p>
              <p className="font-mono text-[9px]">d<sub>req</sub> = √(M<sub>u</sub> × 10⁶ / (Q × f<sub>ck</sub> × b))</p>
              <p>d<sub>req</sub> = {result.checks.depth.requiredDepth.toFixed(1)} mm</p>
              <p>d<sub>prov</sub> = {result.checks.depth.providedDepth.toFixed(1)} mm</p>
              <p className={`font-bold ${result.checks.depth.status === 'Safe' ? 'text-emerald-700' : 'text-red-700'}`}>
                Result: {result.checks.depth.status === 'Safe' ? 'ADEQUATE' : 'INADEQUATE'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Reinforcement Table */}
      <div className="report-card">
        <div className="report-header">4. Reinforcement Details (Cl 26.5.2)</div>
        <Table className="border-none">
          <TableHeader className="bg-slate-100">
            <TableRow>
              <TableHead className="font-bold text-slate-800 h-10 border-r">Steel Type</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">A<sub>st</sub> Req (mm²)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">Provided</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">A<sub>st</sub> Prov (mm²)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium border-r">Main Reinforcement</TableCell>
              <TableCell className="text-center border-r">{result.reinforcement.main.astRequired.toFixed(0)}</TableCell>
              <TableCell className="text-center border-r">T{inputs.provided.mainBar.dia} @ {inputs.provided.mainBar.spacing} mm</TableCell>
              <TableCell className="text-center border-r">{result.reinforcement.main.astProvided.toFixed(0)}</TableCell>
              <TableCell className="text-center">
                <span className={`status-badge ${result.reinforcement.main.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>
                  {result.reinforcement.main.status}
                </span>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium border-r">Distribution Steel</TableCell>
              <TableCell className="text-center border-r">{result.reinforcement.dist.astRequired.toFixed(0)}</TableCell>
              <TableCell className="text-center border-r">T{inputs.provided.distBar.dia} @ {inputs.provided.distBar.spacing} mm</TableCell>
              <TableCell className="text-center border-r">{result.reinforcement.dist.astProvided.toFixed(0)}</TableCell>
              <TableCell className="text-center">
                <span className={`status-badge ${result.reinforcement.dist.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>
                  {result.reinforcement.dist.status}
                </span>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      {/* 5. Deflection & Shear */}
      <div className="report-card">
        <div className="report-header">5. Detailed Design Checks (Deflection & Shear)</div>
        <div className="p-4 space-y-6">
          {/* Deflection Check */}
          <div className="bg-slate-50 p-4 border-2 border-slate-200 rounded-lg">
            <h4 className="font-bold text-primary mb-3 flex justify-between border-b pb-2">
              A. Deflection Check (Ref: IS 456 Cl 23.2.1)
              <span className={`status-badge ${result.checks.deflection.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>{result.checks.deflection.status}</span>
            </h4>
            <div className="grid grid-cols-1 gap-3 text-[9.5pt] font-mono leading-relaxed">
              <div className="grid grid-cols-2 gap-4 border-b border-dashed pb-2">
                <p>1. Basic L/d = {result.checks.deflection.basic_ld}</p>
                <p>2. Actual L/d = L/d = <strong>{result.checks.deflection.actual_ld.toFixed(2)}</strong></p>
              </div>
              <div className="space-y-2">
                <p>3. Modification Factor (k<sub>t</sub>) Calculation (Ref: Fig 4):</p>
                <p className="pl-4">• Percentage Steel (p<sub>t</sub>) = (A<sub>st,prov</sub> / b·d) × 100 = <strong>{result.checks.deflection.pt_provided.toFixed(3)}%</strong></p>
                <p className="pl-4">• Service Stress (f<sub>s</sub>) = 0.58 · f<sub>y</sub> · (A<sub>st,req</sub> / A<sub>st,prov</sub>) = <strong>{result.checks.deflection.fs.toFixed(2)} N/mm²</strong></p>
                <p className="pl-4">• k<sub>t</sub> (from Fig 4 curve) = <strong>{result.checks.deflection.kt.toFixed(3)}</strong></p>
                <p className="mt-2">• <strong>Allowable L/d</strong> = Basic × k<sub>t</sub> = {result.checks.deflection.basic_ld} × {result.checks.deflection.kt.toFixed(3)} = <strong>{result.checks.deflection.allowable_ld.toFixed(2)}</strong></p>
              </div>
            </div>
            <p className="text-center font-bold mt-3 border-t pt-2 border-dashed">
              {result.checks.deflection.actual_ld <= result.checks.deflection.allowable_ld ? "Actual L/d ≤ Allowable L/d → SAFE" : "Actual L/d > Allowable L/d → UNSAFE"}
            </p>
          </div>

          {/* Shear Check */}
          <div className="bg-slate-50 p-4 border-2 border-slate-200 rounded-lg">
            <h4 className="font-bold text-primary mb-2 flex justify-between border-b pb-2">
              B. Shear Check (Ref: IS 456 Cl 40)
              <span className={`status-badge ${result.checks.shear.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>{result.checks.shear.status}</span>
            </h4>
            <div className="grid grid-cols-2 gap-4 font-mono text-[9.5pt]">
              <p>• Nom. Shear Stress (τ<sub>v</sub>) = V<sub>u</sub> / (b × d) = <strong>{result.checks.shear.tau_v.toFixed(3)} N/mm²</strong></p>
              <p>• Design Shear Strength (τ<sub>c</sub>) = <strong>{result.checks.shear.tau_c.toFixed(3)} N/mm²</strong></p>
            </div>
            <p className="text-center font-bold mt-2 border-t pt-2 border-dashed">
              {result.checks.shear.tau_v <= result.checks.shear.tau_c ? "τv ≤ τc → SAFE IN SHEAR" : "τv > τc → SHEAR REINFORCEMENT REQUIRED"}
            </p>
          </div>
        </div>
      </div>

      {/* 6. Diagrams */}
      <div className="report-card">
        <div className="report-header">6. Structural Analysis Diagrams</div>
        <div className="p-4">
          <StaircaseDiagrams inputs={inputs} result={result} isPrint={true} />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t-2 border-slate-300 text-center">
        <p className="text-[8pt] text-slate-500 italic">This structural report is computer-generated based on IS 456:2000 provisions. All designs must be verified by a professional engineer before implementation.</p>
        <p className="text-[10pt] font-black mt-3 text-primary tracking-widest uppercase">END OF REPORT</p>
      </div>
    </div>
  );
};