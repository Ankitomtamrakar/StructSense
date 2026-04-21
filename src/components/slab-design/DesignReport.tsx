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
  
  useEffect(() => {
    setReportDate(new Date().toLocaleDateString());
  }, []);

  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);
  const Lx = inputs.lx;
  const d = result.effectiveDepth;

  const getBoundaryConditionLabel = () => {
    if (inputs.slabType === 'cantilever') return 'Cantilever (Fixed End)';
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

  const getSlabStatus = () => {
    if (inputs.slabType === 'one-way') return result.oneWay?.status;
    if (inputs.slabType === 'two-way') return result.twoWay?.status;
    if (inputs.slabType === 'cantilever') return result.cantilever?.status;
    return 'Unsafe';
  };

  return (
    <div className="hidden print:block font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white">
      {/* Professional Header */}
      <div className="mb-6 overflow-hidden rounded-t-lg shadow-md border-b-4 border-yellow-500">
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
            <h2 className="text-3xl font-brand font-bold text-yellow-500 leading-none">
              Struct<span className="text-slate-400">Sense</span>
            </h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">
              IS 456:2000 | SP-16
            </p>
          </div>
        </div>
        <div className="p-4 grid grid-cols-3 gap-6 text-xs bg-shaded">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Slab Type:</span> <strong className="text-primary">{inputs.slabType.toUpperCase()}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Span (L):</span> <strong className="text-primary">{inputs.lx} m</strong></p>
            {inputs.slabType === 'cantilever' && (
              <p className="flex justify-between border-b border-slate-200 pb-1"><span>Effective Span:</span> <strong className="text-primary">{result.effectiveSpan?.toFixed(3)} m</strong></p>
            )}
            <p className="flex justify-between"><span>Status:</span> <strong className={getSlabStatus() === 'Safe' ? "text-emerald-600" : "text-destructive"}>{getSlabStatus()?.toUpperCase()}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete Grade:</span> <strong className="text-primary">M{inputs.concreteGrade}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel Grade:</span> <strong className="text-primary">Fe{inputs.steelGrade}</strong></p>
            <p className="flex justify-between"><span>Condition:</span> <strong className="text-primary text-right pl-2">{getBoundaryConditionLabel()}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Support Depth (D):</span> <strong className="text-primary">{inputs.totalDepth} mm</strong></p>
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
              <p>• Self Weight = <strong>{result.loads.selfWeight.toFixed(2)} kN/m²</strong></p>
              <p>• Floor Finish = <strong>{inputs.floorFinish} kN/m²</strong></p>
              <p>• Live Load = <strong>{inputs.liveLoad} kN/m²</strong></p>
              {inputs.slabType === 'cantilever' && inputs.edgeLoad! > 0 && <p>• Edge Point Load (wr) = <strong>{inputs.edgeLoad} kN/m</strong></p>}
            </div>
            <div className="bg-slate-50 p-4 border-2 border-slate-200 rounded-lg">
              <p className="font-bold text-slate-700 mb-1">Total Design Load:</p>
              <p>Service Load (w) = {result.loads.totalLoad.toFixed(2)} kN/m²</p>
              <p className="text-sm pt-1 border-t mt-1">Design Factored Load (w<sub>u</sub>) = 1.5 × w = <strong className="text-primary">{result.loads.factoredLoad.toFixed(2)} kN/m²</strong></p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Bending Moments & Section Adequacy */}
      <div className="report-card">
        <div className="report-header">2. Bending Moment Analysis & Section Adequacy</div>
        <div className="p-4 text-xs space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="font-bold underline">Analysis:</p>
              {inputs.slabType === 'cantilever' ? (
                <div className="space-y-1">
                  <p>Effective Length L<sub>e</sub> = L + d/2 = {result.effectiveSpan?.toFixed(3)} m</p>
                  <p>M<sub>u</sub> = (w<sub>u</sub> · L<sub>e</sub>² / 2) + (w<sub>ru</sub> · L<sub>e</sub>)</p>
                  <p>Critical M<sub>u</sub> = <strong className="text-primary">{result.checks.depth.criticalMoment.toFixed(2)} kNm</strong></p>
                </div>
              ) : inputs.slabType === 'one-way' ? (
                <div className="space-y-1">
                  <p>M<sub>u</sub> = (w<sub>u</sub> × L<sub>x</sub>²) / Coeff</p>
                  <p>Critical M<sub>u</sub> = <strong className="text-primary">{result.checks.depth.criticalMoment.toFixed(2)} kNm</strong></p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p>M<sub>u</sub> = α · w<sub>u</sub> · L<sub>x</sub>²</p>
                  <p>Critical M<sub>u</sub> = <strong className="text-primary">{result.checks.depth.criticalMoment.toFixed(2)} kNm</strong></p>
                </div>
              )}
            </div>
            <div className="bg-slate-50 p-3 rounded border">
              <p className="font-bold mb-1">Depth Adequacy (Cl 38.1):</p>
              <p>M<sub>u,lim</sub> Check (Ru vs Rlim):</p>
              <p>Ru = {result.checks.depth.Ru?.toFixed(3)} | Rlim = {result.checks.depth.Rlim?.toFixed(3)}</p>
              <p>d<sub>req</sub> = {result.checks.depth.requiredDepth.toFixed(1)} mm</p>
              <p>d<sub>prov</sub> = {result.checks.depth.providedDepth.toFixed(1)} mm</p>
              <p className={`font-bold mt-1 ${result.checks.depth.status === 'Safe' ? 'text-emerald-700' : 'text-red-700'}`}>
                Result: {result.checks.depth.status === 'Safe' ? 'ADEQUATE' : 'INADEQUATE'}
              </p>
            </div>
          </div>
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
            {inputs.slabType === 'cantilever' && result.cantilever ? (
              <TableRow>
                <TableCell className="font-medium border-r border-slate-200">Main Top Steel (Support)</TableCell>
                <TableCell className="text-center border-r border-slate-200">{result.cantilever.main.Mu.toFixed(2)}</TableCell>
                <TableCell className="text-center border-r border-slate-200">{result.cantilever.main.astRequired.toFixed(0)}</TableCell>
                <TableCell className="text-center border-r border-slate-200">T{result.cantilever.main.barDiaProvided} @ {result.cantilever.main.spacingProvided} mm</TableCell>
                <TableCell className="text-center"><span className={`status-badge ${result.cantilever.main.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>{result.cantilever.main.status}</span></TableCell>
              </TableRow>
            ) : inputs.slabType === 'one-way' && result.oneWay ? (
              <>
                <TableRow>
                  <TableCell className="font-medium border-r border-slate-200">Main Span (L<sub>x</sub>)</TableCell>
                  <TableCell className="text-center border-r border-slate-200">{result.oneWay.span.Mu.toFixed(2)}</TableCell>
                  <TableCell className="text-center border-r border-slate-200">{result.oneWay.span.astRequired.toFixed(0)}</TableCell>
                  <TableCell className="text-center border-r border-slate-200">T{result.oneWay.span.barDiaProvided} @ {result.oneWay.span.spacingProvided} mm</TableCell>
                  <TableCell className="text-center"><span className={`status-badge ${result.oneWay.span.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>{result.oneWay.span.status}</span></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium border-r border-slate-200">Support (L<sub>x</sub>)</TableCell>
                  <TableCell className="text-center border-r border-slate-200">{result.oneWay.support.Mu.toFixed(2)}</TableCell>
                  <TableCell className="text-center border-r border-slate-200">{result.oneWay.support.astRequired.toFixed(0)}</TableCell>
                  <TableCell className="text-center border-r border-slate-200">T{result.oneWay.support.barDiaProvided} @ {result.oneWay.support.spacingProvided} mm</TableCell>
                  <TableCell className="text-center"><span className={`status-badge ${result.oneWay.support.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>{result.oneWay.support.status}</span></TableCell>
                </TableRow>
              </>
            ) : result.twoWay ? (
              <>
                <TableRow><TableCell className="font-medium border-r">Span (L<sub>x</sub>)</TableCell><TableCell className="text-center border-r">{result.twoWay.spanX.Mu.toFixed(2)}</TableCell><TableCell className="text-center border-r">{result.twoWay.spanX.astRequired.toFixed(0)}</TableCell><TableCell className="text-center border-r">T{result.twoWay.spanX.barDiaProvided} @ {result.twoWay.spanX.spacingProvided} mm</TableCell><TableCell className="text-center"><span className={`status-badge status-safe-print`}>{result.twoWay.spanX.status}</span></TableCell></TableRow>
                <TableRow><TableCell className="font-medium border-r">Support (L<sub>x</sub>)</TableCell><TableCell className="text-center border-r">{result.twoWay.supportX.Mu.toFixed(2)}</TableCell><TableCell className="text-center border-r">{result.twoWay.supportX.astRequired.toFixed(0)}</TableCell><TableCell className="text-center border-r">T{result.twoWay.supportX.barDiaProvided} @ {result.twoWay.supportX.spacingProvided} mm</TableCell><TableCell className="text-center"><span className={`status-badge status-safe-print`}>{result.twoWay.supportX.status}</span></TableCell></TableRow>
                <TableRow><TableCell className="font-medium border-r">Span (L<sub>y</sub>)</TableCell><TableCell className="text-center border-r">{result.twoWay.spanY.Mu.toFixed(2)}</TableCell><TableCell className="text-center border-r">{result.twoWay.spanY.astRequired.toFixed(0)}</TableCell><TableCell className="text-center border-r">T{result.twoWay.spanY.barDiaProvided} @ {result.twoWay.spanY.spacingProvided} mm</TableCell><TableCell className="text-center"><span className={`status-badge status-safe-print`}>{result.twoWay.spanY.status}</span></TableCell></TableRow>
                <TableRow><TableCell className="font-medium border-r">Support (L<sub>y</sub>)</TableCell><TableCell className="text-center border-r">{result.twoWay.supportY.Mu.toFixed(2)}</TableCell><TableCell className="text-center border-r">{result.twoWay.supportY.astRequired.toFixed(0)}</TableCell><TableCell className="text-center border-r">T{result.twoWay.supportY.barDiaProvided} @ {result.twoWay.supportY.spacingProvided} mm</TableCell><TableCell className="text-center"><span className={`status-badge status-safe-print`}>{result.twoWay.supportY.status}</span></TableCell></TableRow>
              </>
            ) : null}
          </TableBody>
        </Table>
      </div>

      {/* 4. Diagrams */}
      <div className="report-card">
        <div className="report-header">4. Structural Analysis Diagrams</div>
        <div className="p-4">
          <SlabDiagrams inputs={inputs} result={result} isPrint={true} />
        </div>
      </div>

      <div className="mt-8 pt-6 border-t-2 border-slate-300 text-center">
        <p className="text-[8pt] text-slate-500 italic leading-tight">This structural report is computer-generated based on IS 456:2000 code provisions. All engineering assumptions must be verified by a registered professional engineer before construction.</p>
        <p className="text-[10pt] font-black mt-3 text-primary tracking-widest uppercase">END OF STRUCTURAL REPORT</p>
      </div>
    </div>
  );
};
