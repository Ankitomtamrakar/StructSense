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

    // Detailed Ast Calculation String Substitutions
    const mu_nmm = res.Mu * 1e6;
    const muTermValue = (4.6 * mu_nmm) / (fck * 1000 * Math.pow(d, 2));
    const factorValue = (1 - Math.sqrt(Math.max(0, 1 - muTermValue))).toFixed(5);
    const astCalcStr = `(0.5×${fck}/${fy}) × ${factorValue} × 1000 × ${d.toFixed(1)}`;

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
          <div className="text-[7px] text-slate-500 font-mono leading-tight mb-1">{astCalcStr}</div>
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
    <div className="font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white min-h-screen flex flex-col">
      {/* Formal Header */}
      <div className="mb-6 overflow-hidden rounded-lg border border-slate-200 shadow-sm">
        <div className="p-6 flex justify-between items-center bg-[#1e293b] print-color-adjust:exact text-white">
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight uppercase leading-tight">{projectTitle || "STRUCTURAL DESIGN REPORT"}</h1>
            <div className="flex items-center gap-3">
              <span className="bg-yellow-500 text-slate-900 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider">StructSense Professional</span>
              <p className="text-xs font-semibold text-slate-300">Slab ID: <span className="text-white">{inputs.slabId || "N/A"}</span> | Date: {reportDate}</p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
            <h2 className="text-3xl font-brand font-bold text-yellow-500 leading-none">Struct<span className="text-slate-400">Sense</span></h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">IS 456:2000 | SP-16</p>
          </div>
        </div>
        <div className="p-4 grid grid-cols-3 gap-6 text-[10px] bg-slate-50">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Slab Type:</span> <strong>{inputs.slabType.toUpperCase()}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Short Span (Lx):</span> <strong>{Lx} m</strong></p>
            <p className="flex justify-between"><span>Status:</span> <strong className={getSlabStatus() === 'Safe' ? "text-emerald-600" : "text-destructive"}>{getSlabStatus()?.toUpperCase()}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete:</span> <strong>M{inputs.concreteGrade}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel:</span> <strong>Fe{inputs.steelGrade}</strong></p>
            <p className="flex justify-between"><span>Boundary:</span> <strong className="text-right pl-2">{getBoundaryConditionLabel()}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Depth (D):</span> <strong>{inputs.totalDepth} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Eff. Depth (d):</span> <strong>{d.toFixed(1)} mm</strong></p>
            <p className="flex justify-between"><span>Cover:</span> <strong>{inputs.clearCover} mm</strong></p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-6">
        {/* 1. Load Calculation */}
        <div className="report-card">
          <div className="report-header">1. Load Analysis & Factoring</div>
          <div className="p-4 text-[10px] space-y-2">
            <div className="grid grid-cols-2 gap-8 items-start">
              <div className="space-y-2">
                <p>• Dead Load (Self Wt.) = ({inputs.totalDepth}/1000) × 25 kN/m³ = <strong>{result.loads.selfWeight.toFixed(2)} kN/m²</strong></p>
                <p>• Floor Finish / Partition = {inputs.floorFinish} + {inputs.partitionLoad} = <strong>{(inputs.floorFinish + inputs.partitionLoad).toFixed(2)} kN/m²</strong></p>
                <p>• Live Load = <strong>{inputs.liveLoad.toFixed(2)} kN/m²</strong></p>
              </div>
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg">
                <p className="font-bold text-slate-700 mb-1">Total Design Load (wu):</p>
                <p>Total Service (w) = {result.loads.totalLoad.toFixed(2)} kN/m²</p>
                <p className="text-sm pt-2 mt-2 border-t border-slate-200 font-bold">Factored Design Load (w<sub>u</sub>) = 1.5 × w = {result.loads.factoredLoad.toFixed(2)} kN/m²</p>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Reinforcement Schedule */}
        <div className="report-card">
          <div className="report-header">2. Detailed Reinforcement Calculation (Cl 26.5.2)</div>
          <Table className="border-none">
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-bold text-slate-800 h-10 border-r border-slate-200 text-[9px]">Location</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200 text-[9px]">M<sub>u</sub> Calculation (kNm)</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200 text-[9px]">A<sub>st,req</sub> Derivation (mm²)</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r border-slate-200 text-[9px]">Provided</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 text-[9px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inputs.slabType === 'one-way' && result.oneWay && (
                <>
                  {renderReinforcementRow("Main Span (Lx)", result.oneWay.span, `(${wu.toFixed(2)} × ${Lx}²) / ${inputs.condition === 'simply-supported' ? '8' : '12'}`)}
                  {renderReinforcementRow("Support (Lx)", result.oneWay.support, `(${wu.toFixed(2)} × ${Lx}²) / 10`)}
                </>
              )}
              {inputs.slabType === 'two-way' && result.twoWay && (
                <>
                  {renderReinforcementRow("Span X (Lx)", result.twoWay.spanX, `(${result.twoWay.alphaX_pos.toFixed(4)} × ${wu.toFixed(2)} × ${Lx}²)`)}
                  {renderReinforcementRow("Support X (Lx)", result.twoWay.supportX, `(${result.twoWay.alphaX_neg.toFixed(4)} × ${wu.toFixed(2)} × ${Lx}²)`)}
                  {renderReinforcementRow("Span Y (Ly)", result.twoWay.spanY, `(${result.twoWay.alphaY_pos.toFixed(4)} × ${wu.toFixed(2)} × ${Lx}²)`)}
                  {renderReinforcementRow("Support Y (Ly)", result.twoWay.supportY, `(${result.twoWay.alphaY_neg.toFixed(4)} × ${wu.toFixed(2)} × ${Lx}²)`)}
                </>
              )}
              {inputs.slabType === 'cantilever' && result.cantilever && (
                <>
                  {renderReinforcementRow("Main Top Steel", result.cantilever.main, `(${wu.toFixed(2)}×${result.effectiveSpan?.toFixed(2)}²/2) + (${result.loads.factoredEdgeLoad?.toFixed(2)}×${result.effectiveSpan?.toFixed(2)})`)}
                </>
              )}
            </TableBody>
          </Table>
        </div>

        {/* 3. Shear Resistance Analysis */}
        <div className="report-card">
          <div className="report-header">3. Shear Resistance Analysis (Cl 40)</div>
          <div className="p-4 text-[10px] space-y-3">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-1">
                <p>• Max Factored Shear (V<sub>u</sub>) = <strong>{result.checks.shear.Vu.toFixed(2)} kN</strong></p>
                <p>• Nominal Shear Stress (τ<sub>v</sub>) = V<sub>u</sub> / (b × d)</p>
                <p className="pl-4 font-mono text-[9px]">τ<sub>v</sub> = ({result.checks.shear.Vu.toFixed(2)}×10³) / (1000×{d.toFixed(1)}) = <strong>{result.checks.shear.tau_v.toFixed(3)} N/mm²</strong></p>
              </div>
              <div className="bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold text-slate-700 mb-1">Concrete Capacity (τ<sub>c</sub>):</p>
                <p>• Base τ<sub>c</sub> = {result.checks.shear.tau_c_base.toFixed(3)} N/mm² | Factor k = {result.checks.shear.k_factor.toFixed(2)}</p>
                <p>• <strong>Allowable τ<sub>c</sub> = {result.checks.shear.tau_c.toFixed(3)} N/mm²</strong></p>
              </div>
            </div>
            <div className={`p-2 text-center rounded border ${result.checks.shear.status === 'Safe' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
              <strong>Result: {result.checks.shear.tau_v.toFixed(3)} ≤ {result.checks.shear.tau_c.toFixed(3)} → {result.checks.shear.status.toUpperCase()} IN SHEAR</strong>
            </div>
          </div>
        </div>

        {/* 4. Diagrams */}
        <div className="report-card">
          <div className="report-header">4. Structural Analysis Diagrams</div>
          <div className="p-4"><SlabDiagrams inputs={inputs} result={result} isPrint={true} /></div>
        </div>
      </div>

      {/* Formal Footer */}
      <div className="mt-10 border-t-2 border-slate-200 pt-6">
        <div className="grid grid-cols-2 gap-20 text-[9px] mb-8">
          <div className="border-t border-slate-400 pt-2 text-center">
            <p className="font-bold uppercase">Prepared By</p>
            <p className="text-slate-400 mt-1">Design Engineer Signature</p>
          </div>
          <div className="border-t border-slate-400 pt-2 text-center">
            <p className="font-bold uppercase">Verified By</p>
            <p className="text-slate-400 mt-1">Structural Consultant Signature</p>
          </div>
        </div>
        <p className="text-[8px] text-slate-400 italic text-center max-w-2xl mx-auto mb-4">
          Disclaimer: This structural report is computer-generated based on IS 456:2000 provisions via StructSense Professional. 
          All calculations and assumptions must be verified by a registered professional engineer prior to construction.
        </p>
        <p className="text-[10px] font-bold text-slate-500 text-center tracking-[0.3em] uppercase">END OF STRUCTURAL REPORT</p>
      </div>
    </div>
  );
};
