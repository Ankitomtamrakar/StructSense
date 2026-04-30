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

  const renderReinforcementRow = (label: string, res: ReinforcementResult | undefined, momentFormula: string) => {
    if (!res || res.status === 'N/A') return null;

    return (
      <TableRow key={label} className="border-b border-slate-200">
        <TableCell className="border-r border-slate-200 py-2">
          <div className="font-bold text-slate-800 text-[10px]">{label}</div>
        </TableCell>
        <TableCell className="text-center border-r border-slate-200 py-2">
          <div className="text-[7px] text-slate-500 font-mono leading-tight mb-1">{momentFormula}</div>
          <div className="font-bold text-primary text-xs">{res.Mu.toFixed(2)} <span className="text-[8px] opacity-60">kNm</span></div>
        </TableCell>
        <TableCell className="text-center border-r border-slate-200 py-2">
          <div className="font-black text-xs">{res.astRequired.toFixed(0)} <span className="text-[8px] opacity-60">mm²</span></div>
        </TableCell>
        <TableCell className="text-center border-r border-slate-200 py-2 font-medium text-[10px]">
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
    <div className="font-body text-slate-900 p-0 max-w-[210mm] mx-auto bg-transparent flex flex-col">
      <div className="mb-6 overflow-hidden rounded-lg border border-slate-200 border-b-4 border-yellow-500 bg-white">
        <div className="p-6 flex justify-between items-center bg-[#1e293b] print-color-adjust:exact text-white">
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight uppercase leading-tight">{projectTitle || "STRUCTURAL DESIGN REPORT"}</h1>
            <div className="flex items-center gap-3">
              <span className="bg-yellow-500 text-slate-900 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider">Developed by Ankit Tamrakar</span>
              <p className="text-xs font-semibold text-slate-300">Slab ID: <span className="text-white">{inputs.slabId || "N/A"}</span> | Date: {reportDate}</p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
            <h2 className="text-3xl font-brand font-bold text-yellow-500 leading-none">Struct<span className="text-slate-400">Sense</span></h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">IS 456:2000 | SP-16</p>
          </div>
        </div>
        <div className="p-4 grid grid-cols-3 gap-6 text-[10px] bg-slate-50 border-b">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Slab Type:</span> <strong className="text-primary">{inputs.slabType.toUpperCase()}</strong></p>
            <p className={`flex justify-between ${inputs.slabType === 'two-way' ? 'border-b border-slate-200 pb-1' : ''}`}><span>Short Span (Lx):</span> <strong className="text-primary">{Lx} m</strong></p>
            {inputs.slabType === 'two-way' && (
              <p className="flex justify-between"><span>Long Span (Ly):</span> <strong className="text-primary">{inputs.ly} m</strong></p>
            )}
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete:</span> <strong className="text-primary">M{inputs.concreteGrade}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel:</span> <strong className="text-primary">Fe{inputs.steelGrade}</strong></p>
            <p className="flex justify-between"><span>Boundary:</span> <strong className="text-right pl-2 text-primary">{getBoundaryConditionLabel()}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Depth (D):</span> <strong className="text-primary">{inputs.totalDepth} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Eff. Depth (d):</span> <strong>{d.toFixed(1)} mm</strong></p>
            <p className="flex justify-between"><span>Cover:</span> <strong className="text-primary">{inputs.clearCover} mm</strong></p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-6">
        <div className="report-card">
          <div className="report-header">1. Load Analysis (IS 456:2000 Cl 19 & Table 18)</div>
          <div className="p-4 text-[10px] space-y-2">
            <div className="grid grid-cols-2 gap-8 items-start">
              <div className="space-y-2">
                <p>• Dead Load (Self Wt.) = ({inputs.totalDepth}/1000) × 25 kN/m³ = <strong>{result.loads.selfWeight.toFixed(2)} kN/m²</strong> (Cl 19.2)</p>
                <p>• Floor Finish / Partition = {inputs.floorFinish} + {inputs.partitionLoad} = <strong>{(inputs.floorFinish + inputs.partitionLoad).toFixed(2)} kN/m²</strong></p>
                <p>• Live Load = <strong>{inputs.liveLoad.toFixed(2)} kN/m²</strong> (Cl 19.3)</p>
              </div>
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg">
                <p className="font-bold text-slate-700 mb-1">Total Design Load (wu):</p>
                <p>Total Service (w) = {result.loads.totalLoad.toFixed(2)} kN/m²</p>
                <p className="text-sm pt-2 mt-2 border-t border-slate-200 font-bold">Factored Design Load (w<sub>u</sub>) = 1.5 × w = {result.loads.factoredLoad.toFixed(2)} kN/m²</p>
              </div>
            </div>
          </div>
        </div>

        <div className="report-card">
          <div className="report-header">2. Bending Moment & Section Adequacy (IS 456 Cl 38.1)</div>
          <div className="p-4 text-[10px] space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold border-b pb-1 mb-2">Max Design Moment Calculation:</p>
                <p>Effective Span (L<sub>eff</sub>) = {Lx} m (Cl 22.2)</p>
                <p>Critical Mu = <strong>{result.checks.depth.criticalMoment.toFixed(2)} kNm</strong></p>
                <p className="italic text-[8px]">Ref: Cl 22.5 / Table 26 based on slab type</p>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold border-b pb-1 mb-2">Depth Adequacy Check:</p>
                <p>Required depth (d<sub>req</sub>) = √ (Mu / (Q × fck × b))</p>
                <p>d<sub>req</sub> = {result.checks.depth.requiredDepth.toFixed(1)} mm</p>
                <p>Provided d<sub>eff</sub> = {result.checks.depth.providedDepth.toFixed(1)} mm</p>
                <p className={`font-bold mt-2 ${result.checks.depth.status === 'Safe' ? 'text-emerald-700' : 'text-red-700'}`}>
                  Result: {result.checks.depth.status === 'Safe' ? 'SECTION ADEQUATE (d_prov ≥ d_req)' : 'SECTION INADEQUATE'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="report-card">
          <div className="report-header">3. Reinforcement Schedule (IS 456 Cl 26.5.2)</div>
          <Table className="border-none">
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-bold text-slate-800 h-10 border-r border-slate-200 text-[9px]">Location</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200 text-[9px]">M<sub>u</sub> Calculation (kNm)</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200 text-[9px]">A<sub>st,req</sub> (mm²)</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200 text-[9px]">Provided</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 text-[9px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inputs.slabType === 'one-way' && result.oneWay && (
                <>
                  {renderReinforcementRow("Main Span (Lx)", result.oneWay.span, `(${result.loads.factoredLoad.toFixed(2)} × ${Lx}²) / ${inputs.condition === 'simply-supported' ? '8' : '12'}`)}
                  {renderReinforcementRow("Support (Lx)", result.oneWay.support, `(${result.loads.factoredLoad.toFixed(2)} × ${Lx}²) / 10`)}
                </>
              )}
              {inputs.slabType === 'two-way' && result.twoWay && (
                <>
                  {renderReinforcementRow("Span X (Lx)", result.twoWay.spanX, `(${result.twoWay.alphaX_pos.toFixed(4)} × ${result.loads.factoredLoad.toFixed(2)} × ${Lx}²)`)}
                  {renderReinforcementRow("Support X (Lx)", result.twoWay.supportX, `(${result.twoWay.alphaX_neg.toFixed(4)} × ${result.loads.factoredLoad.toFixed(2)} × ${Lx}²)`)}
                  {renderReinforcementRow("Span Y (Ly)", result.twoWay.spanY, `(${result.twoWay.alphaY_pos.toFixed(4)} × ${result.loads.factoredLoad.toFixed(2)} × ${Lx}²)`)}
                  {renderReinforcementRow("Support Y (Ly)", result.twoWay.supportY, `(${result.twoWay.alphaY_neg.toFixed(4)} × ${result.loads.factoredLoad.toFixed(2)} × ${Lx}²)`)}
                </>
              )}
              {inputs.slabType === 'cantilever' && result.cantilever && (
                <>
                  {renderReinforcementRow("Main Top Steel", result.cantilever.main, `(${result.loads.factoredLoad.toFixed(2)}×${result.effectiveSpan?.toFixed(2)}²/2) + (${result.loads.factoredEdgeLoad?.toFixed(2)}×${result.effectiveSpan?.toFixed(2)})`)}
                </>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="report-card">
          <div className="report-header">4. Deflection Control Check (IS 456 Cl 23.2.1)</div>
          <div className="p-4 text-[10px] space-y-4">
            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="space-y-2">
                <p className="font-bold text-slate-700 border-b pb-1">A. Actual L/d Ratio Calculation</p>
                <p>• Effective Span (L) = <strong>{inputs.slabType === 'cantilever' ? result.effectiveSpan?.toFixed(3) : Lx} m</strong></p>
                <p>• Effective Depth (d) = <strong>{result.effectiveDepth.toFixed(1)} mm</strong></p>
                <p>• Actual L/d = (L × 1000) / d = <strong>{result.checks.deflection.actual_ld.toFixed(2)}</strong></p>
              </div>

              <div className="space-y-2">
                <p className="font-bold text-slate-700 border-b pb-1">B. Allowable L/d Ratio (Cl 23.2.1)</p>
                <p>• Basic L/d Ratio = <strong>{result.checks.deflection.basic_ld}</strong> <span className="text-[8px] text-muted-foreground uppercase">(Table Cl 23.2.1)</span></p>
                <p>• Steel Stress (f<sub>s</sub>) = 0.58 × f<sub>y</sub> × (A<sub>st,req</sub> / A<sub>st,prov</sub>)</p>
                <p className="pl-4 text-[8px] font-mono italic">f<sub>s</sub> = 0.58 × {fy} × ({(inputs.slabType === 'one-way' ? result.oneWay?.span.astRequired : inputs.slabType === 'two-way' ? result.twoWay?.spanX.astRequired : result.cantilever?.main.astRequired)?.toFixed(0)} / {(inputs.slabType === 'one-way' ? result.oneWay?.span.astProvided : inputs.slabType === 'two-way' ? result.twoWay?.spanX.astProvided : result.cantilever?.main.astProvided)?.toFixed(0)}) = <strong>{result.checks.deflection.fs.toFixed(2)} N/mm²</strong></p>
                <p>• Tension Reinforcement (p<sub>t</sub>) = <strong>{result.checks.deflection.pt_provided.toFixed(3)} %</strong></p>
                <p>• Modification Factor (k<sub>t</sub>) = <strong>{result.checks.deflection.kt.toFixed(3)}</strong> <span className="text-[8px] text-muted-foreground uppercase">(Cl 23.2.1, Fig 4)</span></p>
                <p className="pt-1 mt-1 border-t border-dashed"><strong>Allowable L/d = Basic L/d × k<sub>t</sub> = {result.checks.deflection.allowable_ld.toFixed(2)}</strong></p>
              </div>
            </div>
            
            <div className={`p-3 text-center rounded border-2 ${result.checks.deflection.status === 'Safe' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
              <strong className="text-xs">Final Result: {result.checks.deflection.actual_ld.toFixed(2)} ≤ {result.checks.deflection.allowable_ld.toFixed(2)} → {result.checks.deflection.status.toUpperCase()} IN DEFLECTION</strong>
            </div>
          </div>
        </div>

        <div className="report-card">
          <div className="report-header">5. Shear Resistance Analysis (IS 456 Cl 40)</div>
          <div className="p-4 text-[10px] space-y-3">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-1">
                <p>• Max Factored Shear (V<sub>u</sub>) = <strong>{result.checks.shear.Vu.toFixed(2)} kN</strong></p>
                <p>• Nominal Shear Stress (τ<sub>v</sub>) = V<sub>u</sub> / (b × d) (Cl 40.1)</p>
                <p className="pl-4 font-mono text-[9px]">τ<sub>v</sub> = ({result.checks.shear.Vu.toFixed(2)}×10³) / (1000×{d.toFixed(1)}) = <strong>{result.checks.shear.tau_v.toFixed(3)} N/mm²</strong></p>
              </div>
              <div className="bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold text-slate-700 mb-1">Concrete Capacity (τ<sub>c</sub>):</p>
                <p>• Base τ<sub>c</sub> = {result.checks.shear.tau_c_base.toFixed(3)} N/mm² (Table 19)</p>
                <p>• Factor k = {result.checks.shear.k_factor.toFixed(2)} (Cl 40.2.1.1)</p>
                <p>• <strong>Allowable τ<sub>c</sub> = {result.checks.shear.tau_c.toFixed(3)} N/mm²</strong></p>
              </div>
            </div>
            <div className={`p-2 text-center rounded border ${result.checks.shear.status === 'Safe' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
              <strong>Result: {result.checks.shear.tau_v.toFixed(3)} ≤ {result.checks.shear.tau_c.toFixed(3)} → {result.checks.shear.status.toUpperCase()} IN SHEAR</strong>
            </div>
          </div>
        </div>

        <div className="report-card">
          <div className="report-header">6. Structural Analysis Diagrams</div>
          <div className="p-4"><SlabDiagrams inputs={inputs} result={result} isPrint={true} /></div>
        </div>
      </div>

      <div className="mt-10 border-t-2 border-slate-200 pt-6">
        <p className="text-[8px] text-slate-400 italic text-center max-w-2xl mx-auto mb-4">
          Disclaimer: This structural report is computer-generated based on IS 456:2000 provisions. 
          All calculations and assumptions must be verified by a registered professional engineer prior to construction.
        </p>
        <p className="text-[10px] font-bold text-slate-500 text-center tracking-[0.3em] uppercase">END OF STRUCTURAL REPORT</p>
      </div>
    </div>
  );
};
