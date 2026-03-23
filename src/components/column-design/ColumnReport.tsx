"use client"

import React, { useState, useEffect } from 'react';
import { ColumnInputs, ColumnResult } from "@/lib/column-calculations";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface Props {
  inputs: ColumnInputs;
  result: ColumnResult;
  projectTitle: string;
}

export const ColumnReport: React.FC<Props> = ({ inputs, result, projectTitle }) => {
  const [reportDate, setReportDate] = useState("");
  
  useEffect(() => {
    setReportDate(new Date().toLocaleDateString());
  }, []);

  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);
  const b = inputs.width;
  const D = inputs.depth;
  const L = inputs.length;

  const isSafe = result.overallStatus === 'Safe';

  return (
    <div className="hidden print:block font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white">
      {/* Professional Header */}
      <div className="mb-6 overflow-hidden rounded-t-lg shadow-md border-b-4 border-emerald-600">
        <div className="p-6 flex justify-between items-center print-color-adjust:exact"
          style={{ backgroundColor: '#1e293b', WebkitPrintColorAdjust: 'exact' }}>
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-white uppercase leading-tight">
              {projectTitle || "COLUMN DESIGN REPORT"}
            </h1>
            <div className="flex items-center gap-3">
              <span className="bg-emerald-600 text-white px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider print-color-adjust:exact">
                Developed by Ankit Tamrakar
              </span>
              <p className="text-xs font-semibold text-slate-300">
                Column ID: <span className="text-white">{inputs.columnId}</span> | Date: {reportDate}
              </p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
            <h2 className="text-3xl font-brand font-bold text-emerald-400 leading-none">Struct<span className="text-slate-400">Sense</span></h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">IS 456:2000 | SP-16</p>
          </div>
        </div>
        
        <div className="p-4 grid grid-cols-3 gap-6 text-xs bg-slate-50 border-b">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Column Section:</span> <strong className="text-primary">{b} x {D} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Unsupported Ht:</span> <strong className="text-primary">{L} m</strong></p>
            <p className="flex justify-between"><span>Design Method:</span> <strong className="text-primary font-bold">LSM (Axial)</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete Grade:</span> <strong className="text-primary">M{fck}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel Grade:</span> <strong className="text-primary">Fe{fy}</strong></p>
            <p className="flex justify-between"><span>Load (Service):</span> <strong className="text-primary">{inputs.axialLoad} kN</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Provided Ast:</span> <strong className="text-primary">{result.reinforcement.astProvided.toFixed(0)} mm²</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Status:</span> <strong className={isSafe ? "text-emerald-600" : "text-destructive"}>{isSafe ? "SAFE" : "UNSAFE"}</strong></p>
          </div>
        </div>
      </div>

      {/* 1. Factored Load Analysis */}
      <div className="report-card">
        <div className="report-header">1. Design Load Analysis (IS 456 Cl 36.4)</div>
        <div className="p-4 text-xs">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <p>• Applied Service Load (P) = <strong>{inputs.axialLoad} kN</strong></p>
              <p>• Applied Moment M<sub>x</sub> = <strong>{inputs.momentMajor} kNm</strong></p>
              <p>• Applied Moment M<sub>y</sub> = <strong>{inputs.momentMinor} kNm</strong></p>
            </div>
            <div className="bg-slate-50 p-4 border-2 border-slate-200 rounded-lg">
              <p className="font-bold text-slate-700 mb-1">Factored Design Loads (γ<sub>f</sub> = 1.5):</p>
              <p>Factored Axial P<sub>u</sub> = <strong className="text-primary">{result.factoredLoad.toFixed(2)} kN</strong></p>
              <p>Factored M<sub>ux</sub> = <strong className="text-primary">{result.factoredMomentMajor.toFixed(2)} kNm</strong></p>
              <p>Factored M<sub>uy</sub> = <strong className="text-primary">{result.factoredMomentMinor.toFixed(2)} kNm</strong></p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Eccentricity Check */}
      <div className="report-card">
        <div className="report-header">2. Minimum Eccentricity Check (Cl 25.4)</div>
        <div className="p-4 text-xs space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1 bg-slate-50 p-3 rounded border border-dashed">
              <p className="font-bold border-b pb-1 mb-2">Required e<sub>min</sub> (Cl 25.4):</p>
              <p className="font-mono text-[9px]">e<sub>min</sub> = L/500 + dim/30 ≥ 20mm</p>
              <p>e<sub>x,min</sub> = max(20, {(L * 1000 / 500 + b / 30).toFixed(1)}) = <strong>{Math.max(20, L * 1000 / 500 + b / 30).toFixed(1)} mm</strong></p>
              <p>e<sub>y,min</sub> = max(20, {(L * 1000 / 500 + D / 30).toFixed(1)}) = <strong>{Math.max(20, L * 1000 / 500 + D / 30).toFixed(1)} mm</strong></p>
            </div>
            <div className="space-y-1 bg-slate-50 p-3 rounded border">
              <p className="font-bold border-b pb-1 mb-2">Limit State Validity (Cl 39.3):</p>
              <p className="font-mono text-[9px]">Limit = 0.05 × dim</p>
              <p>Limit X = {result.minEccentricity.limit_x.toFixed(1)} mm</p>
              <p>Limit Y = {result.minEccentricity.limit_y.toFixed(1)} mm</p>
              <p className={`font-bold mt-1 ${result.minEccentricity.isWithinLimitState ? 'text-emerald-700' : 'text-red-700'}`}>
                Axial Model: {result.minEccentricity.isWithinLimitState ? 'VALID (e ≤ 0.05D)' : 'INVALID (Combined Bending Reqd)'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Capacity Calculation */}
      <div className="report-card">
        <div className="report-header">3. Axial Load Carrying Capacity (Cl 39.3)</div>
        <div className="p-4 text-xs">
          <div className="space-y-3">
            <p className="font-mono bg-slate-50 p-3 rounded border text-center">
              P<sub>u</sub> = 0.4 f<sub>ck</sub> A<sub>c</sub> + 0.67 f<sub>y</sub> A<sub>sc</sub>
            </p>
            <div className="grid grid-cols-2 gap-8 pt-2">
              <div className="space-y-1">
                <p>• Gross Area (A<sub>g</sub>) = {b} × {D} = {b * D} mm²</p>
                <p>• Area of Steel (A<sub>sc</sub>) = {result.reinforcement.astProvided.toFixed(0)} mm²</p>
                <p>• Area of Concrete (A<sub>c</sub>) = {b} × {D} - {result.reinforcement.astProvided.toFixed(0)} = {(b * D - result.reinforcement.astProvided).toFixed(0)} mm²</p>
              </div>
              <div className="bg-slate-50 p-4 border rounded-lg flex flex-col justify-center">
                <p className="font-bold">Calculated Capacity:</p>
                <p className="text-lg text-emerald-700 font-black">P<sub>u,capacity</sub> = {result.axialCapacity.toFixed(2)} kN</p>
                <p className="mt-1 text-[10px]">Applied P<sub>u,req</sub> = {result.factoredLoad.toFixed(2)} kN</p>
                <p className={`font-bold mt-2 ${result.axialCapacity >= result.factoredLoad ? 'text-emerald-700' : 'text-red-700'}`}>
                  Result: {result.axialCapacity >= result.factoredLoad ? 'ADEQUATE' : 'INADEQUATE'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Reinforcement Table */}
      <div className="report-card">
        <div className="report-header">4. Reinforcement Schedule (Cl 26.5.3)</div>
        <Table className="border-none">
          <TableHeader className="bg-slate-100">
            <TableRow>
              <TableHead className="font-bold text-slate-800 h-10 border-r">Steel Component</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">Requirement</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">Provided</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">Actual A<sub>sc</sub> (mm²)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium border-r">Longitudinal Steel</TableCell>
              <TableCell className="text-center border-r text-[10px]">Min 0.8%, Max 6%</TableCell>
              <TableCell className="text-center border-r">{inputs.providedMain.count} Nos - T{inputs.providedMain.dia}</TableCell>
              <TableCell className="text-center border-r">{result.reinforcement.astProvided.toFixed(0)}</TableCell>
              <TableCell className="text-center">
                <span className={`status-badge ${result.reinforcement.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>
                  {result.reinforcement.status}
                </span>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium border-r">Lateral Ties</TableCell>
              <TableCell className="text-center border-r text-[10px]">Min φ: {result.ties.minDia.toFixed(1)}mm | Pitch: {result.ties.maxPitch}mm</TableCell>
              <TableCell className="text-center border-r">T{inputs.providedTie.dia} @ {inputs.providedTie.pitch} mm</TableCell>
              <TableCell className="text-center border-r">-</TableCell>
              <TableCell className="text-center">
                <span className={`status-badge ${result.ties.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>
                  {result.ties.status}
                </span>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <div className="mt-8 pt-6 border-t-2 border-slate-300 text-center">
        <p className="text-[8pt] text-slate-500 italic">This structural design report is computer-generated based on IS 456:2000 provisions for axially loaded short columns. All designs must be verified by a registered professional structural engineer.</p>
        <p className="text-[10pt] font-black mt-3 text-emerald-700 tracking-widest uppercase">END OF REPORT</p>
      </div>
    </div>
  );
};