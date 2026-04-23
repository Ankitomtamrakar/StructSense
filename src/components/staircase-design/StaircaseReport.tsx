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

  const isSafe = result.overallStatus === 'Safe';

  return (
    <div className="font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white min-h-screen flex flex-col">
      {/* Formal Header */}
      <div className="mb-6 overflow-hidden rounded-lg border border-slate-200 shadow-sm">
        <div className="p-6 flex justify-between items-center bg-[#1e293b] print-color-adjust:exact text-white">
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight uppercase leading-tight">{projectTitle || "STAIRCASE DESIGN REPORT"}</h1>
            <div className="flex items-center gap-3">
              <span className="bg-yellow-500 text-slate-900 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider">StructSense Professional</span>
              <p className="text-xs font-semibold text-slate-300">Stair ID: <span className="text-white">{inputs.stairId || "N/A"}</span> | Date: {reportDate}</p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
            <h2 className="text-3xl font-brand font-bold text-yellow-500 leading-none">Struct<span className="text-slate-400">Sense</span></h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">IS 456:2000 | SP-16</p>
          </div>
        </div>
        <div className="p-4 grid grid-cols-3 gap-6 text-[10px] bg-slate-50 border-b">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Riser (R):</span> <strong>{inputs.riser} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Tread (T):</span> <strong>{inputs.tread} mm</strong></p>
            <p className="flex justify-between"><span>No. of Treads:</span> <strong>{inputs.numTreads}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete:</span> <strong>M{inputs.concreteGrade}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel:</span> <strong>Fe{inputs.steelGrade}</strong></p>
            <p className="flex justify-between"><span>Angle (θ):</span> <strong>{result.geometry.angle.toFixed(1)}°</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Waist (D):</span> <strong>{inputs.waistDepth} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Span (L):</span> <strong>{L.toFixed(3)} m</strong></p>
            <p className="flex justify-between"><span>Status:</span> <strong className={isSafe ? "text-emerald-600" : "text-destructive"}>{isSafe ? "SAFE" : "UNSAFE"}</strong></p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-6">
        {/* 1. Geometry & Config */}
        <div className="report-card">
          <div className="report-header">1. Geometry & Effective Span (Cl 33.1)</div>
          <div className="p-4 text-[10px] space-y-2">
            <p>• Horizontal Going (G) = {inputs.numTreads} × {inputs.tread} mm = <strong>{(result.geometry.going * 1000).toFixed(0)} mm</strong></p>
            <p>• Effective Span (L) = G + X + Y = <strong>{L.toFixed(3)} m</strong> (Ref: IS 456 Cl 33.1)</p>
          </div>
        </div>

        {/* 2. Load Calculations */}
        <div className="report-card">
          <div className="report-header">2. Load Analysis (Cl 33.2)</div>
          <div className="p-4 text-[10px]">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                <p>• Self Wt (Waist + Steps) = <strong>{(result.loadDetails.going.selfWeightWaist || 0 + (result.loadDetails.going.selfWeightSteps || 0)).toFixed(2)} kN/m²</strong></p>
                <p>• Live Load / Finishes = <strong>{(inputs.liveLoad + inputs.floorFinish).toFixed(2)} kN/m²</strong></p>
              </div>
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg">
                <p className="font-bold text-slate-700 mb-1">Max Design Load:</p>
                <p>Factored Load (w<sub>u</sub>) = 1.5 × w = <strong className="text-primary">{result.loads.factoredLoad.toFixed(2)} kN/m²</strong> (Table 18)</p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Bending Moment & Section Adequacy */}
        <div className="report-card">
          <div className="report-header">3. Bending Moment & Section Adequacy (Cl 38.1)</div>
          <div className="p-4 text-[10px] space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold border-b pb-1 mb-2">Moment Calculation:</p>
                <p>M<sub>u</sub> = (w<sub>u</sub> × L²) / 8</p>
                <p>M<sub>u</sub> = <strong>{result.reinforcement.main.Mu.toFixed(2)} kNm</strong></p>
                <p className="italic text-[8px]">Ref: Cl 22.5 for simply supported span.</p>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold border-b pb-1 mb-2">Depth Adequacy Check:</p>
                <p>Required Depth (d<sub>req</sub>) = √ (Mu / (Q × fck × b))</p>
                <p>d<sub>req</sub> = {result.checks.depth.requiredDepth.toFixed(1)} mm</p>
                <p>Provided Depth (d<sub>eff</sub>) = {result.checks.depth.providedDepth.toFixed(1)} mm</p>
                <p className={`font-bold mt-2 ${result.checks.depth.status === 'Safe' ? 'text-emerald-700' : 'text-red-700'}`}>
                  Result: {result.checks.depth.status.toUpperCase()} (Cl 38.1)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Reinforcement Table */}
        <div className="report-card">
          <div className="report-header">4. Reinforcement Details (Cl 26.5.2)</div>
          <Table className="border-none">
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-bold text-slate-800 h-10 border-r text-[9px]">Steel Type</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">A<sub>st</sub> Req (mm²)</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Provided</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 text-[9px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium border-r text-[10px]">Main Steel (Cl 26.5.2.1)</TableCell>
                <TableCell className="text-center border-r text-[10px]">{result.reinforcement.main.astRequired.toFixed(0)}</TableCell>
                <TableCell className="text-center border-r text-[10px]">T{inputs.provided.mainBar.dia} @ {inputs.provided.mainBar.spacing} mm</TableCell>
                <TableCell className="text-center">
                  <span className={`status-badge ${result.reinforcement.main.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>
                    {result.reinforcement.main.status}
                  </span>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        {/* 5. Diagrams */}
        <div className="report-card">
          <div className="report-header">5. Structural Analysis Diagrams</div>
          <div className="p-4">
            <StaircaseDiagrams inputs={inputs} result={result} isPrint={true} />
          </div>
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
          Disclaimer: This structural report is computer-generated via StructSense Professional. 
          Professional engineer validation is required before execution.
        </p>
        <p className="text-[10px] font-bold text-slate-500 text-center tracking-[0.3em] uppercase">END OF STAIRCASE REPORT</p>
      </div>
    </div>
  );
};