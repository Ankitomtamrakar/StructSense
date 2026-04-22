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

  const renderReinforcementRow = (label: string, res: ReinforcementResult | undefined) => {
    if (!res || res.status === 'N/A') return null;
    return (
      <TableRow key={label}>
        <TableCell className="font-medium border-r border-slate-200 py-2">{label}</TableCell>
        <TableCell className="text-center border-r border-slate-200 py-2">{res.Mu.toFixed(2)}</TableCell>
        <TableCell className="text-center border-r border-slate-200 py-2">{res.astRequired.toFixed(0)}</TableCell>
        <TableCell className="text-center border-r border-slate-200 py-2">T{res.barDiaProvided} @ {res.spacingProvided} mm</TableCell>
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

      <div className="report-card">
        <div className="report-header">1. Load Calculation (IS 456:2000)</div>
        <div className="p-4 text-xs space-y-2">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <p>• Self Weight = <strong>{result.loads.selfWeight.toFixed(2)} kN/m²</strong></p>
              <p>• Floor Finish = <strong>{inputs.floorFinish} kN/m²</strong></p>
              <p>• Live Load = <strong>{inputs.liveLoad} kN/m²</strong></p>
            </div>
            <div className="bg-slate-50 p-4 border-2 border-slate-200 rounded-lg">
              <p className="font-bold text-slate-700 mb-1">Total Design Load:</p>
              <p>Service Load (w) = {result.loads.totalLoad.toFixed(2)} kN/m²</p>
              <p className="text-sm pt-1 border-t mt-1">Design Factored Load (w<sub>u</sub>) = 1.5 × w = <strong className="text-primary">{result.loads.factoredLoad.toFixed(2)} kN/m²</strong></p>
            </div>
          </div>
        </div>
      </div>

      <div className="report-card">
        <div className="report-header">2. Bending Moment Analysis & Section Adequacy</div>
        <div className="p-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="font-bold underline">Critical M<sub>u</sub> = <strong className="text-primary">{result.checks.depth.criticalMoment.toFixed(2)} kNm</strong></p>
            </div>
            <div className="bg-slate-50 p-3 rounded border">
              <p className="font-bold mb-1">Depth Adequacy (Cl 38.1):</p>
              <p>d<sub>req</sub> = {result.checks.depth.requiredDepth.toFixed(1)} mm</p>
              <p>d<sub>prov</sub> = {result.checks.depth.providedDepth.toFixed(1)} mm</p>
              <p className={`font-bold mt-1 ${result.checks.depth.status === 'Safe' ? 'text-emerald-700' : 'text-red-700'}`}>Result: {result.checks.depth.status === 'Safe' ? 'ADEQUATE' : 'INADEQUATE'}</p>
            </div>
          </div>
        </div>
      </div>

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
            {inputs.slabType === 'one-way' && result.oneWay && (
              <>
                {renderReinforcementRow("Main Span (Lx)", result.oneWay.span)}
                {renderReinforcementRow("Support (Lx)", result.oneWay.support)}
              </>
            )}
            {inputs.slabType === 'two-way' && result.twoWay && (
              <>
                {renderReinforcementRow("Span (Lx)", result.twoWay.spanX)}
                {renderReinforcementRow("Support (Lx)", result.twoWay.supportX)}
                {renderReinforcementRow("Span (Ly)", result.twoWay.spanY)}
                {renderReinforcementRow("Support (Ly)", result.twoWay.supportY)}
              </>
            )}
            {inputs.slabType === 'cantilever' && result.cantilever && (
              <>
                {renderReinforcementRow("Main Top Steel", result.cantilever.main)}
              </>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="report-card">
        <div className="report-header">4. Structural Analysis Diagrams</div>
        <div className="p-4"><SlabDiagrams inputs={inputs} result={result} isPrint={true} /></div>
      </div>

      <div className="mt-8 pt-6 border-t-2 border-slate-300 text-center">
        <p className="text-[8pt] text-slate-500 italic leading-tight">This structural report is computer-generated based on IS 456:2000. All engineering assumptions must be verified by a registered professional engineer before construction.</p>
        <p className="text-[10pt] font-black mt-3 text-primary tracking-widest uppercase">END OF STRUCTURAL REPORT</p>
      </div>
    </div>
  );
};