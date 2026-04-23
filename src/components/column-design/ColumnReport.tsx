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
    <div className="font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white min-h-screen flex flex-col">
      {/* Formal Header */}
      <div className="mb-6 overflow-hidden rounded-lg border border-slate-200 shadow-sm">
        <div className="p-6 flex justify-between items-center bg-[#1e293b] print-color-adjust:exact text-white">
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight uppercase leading-tight">{projectTitle || "COLUMN DESIGN REPORT"}</h1>
            <div className="flex items-center gap-3">
              <span className="bg-emerald-600 text-white px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider">StructSense Professional</span>
              <p className="text-xs font-semibold text-slate-300">Column ID: <span className="text-white">{inputs.columnId || "N/A"}</span> | Date: {reportDate}</p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
            <h2 className="text-3xl font-brand font-bold text-emerald-400 leading-none">Struct<span className="text-slate-400">Sense</span></h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">IS 456:2000 | SP-16</p>
          </div>
        </div>
        <div className="p-4 grid grid-cols-3 gap-6 text-[10px] bg-slate-50 border-b">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Section:</span> <strong>{b} x {D} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Unsupported Ht:</span> <strong>{L} m</strong></p>
            <p className="flex justify-between"><span>Method:</span> <strong className="font-bold">LSM (Axial)</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete:</span> <strong>M{fck}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel Grade:</span> <strong>Fe{fy}</strong></p>
            <p className="flex justify-between"><span>Service Load:</span> <strong>{inputs.axialLoad} kN</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Provided Ast:</span> <strong>{result.reinforcement.astProvided.toFixed(0)} mm²</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Status:</span> <strong className={isSafe ? "text-emerald-600" : "text-destructive"}>{isSafe ? "SAFE" : "UNSAFE"}</strong></p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-6">
        {/* 1. Factored Load Analysis */}
        <div className="report-card">
          <div className="report-header">1. Design Load Analysis (IS 456 Cl 36.4)</div>
          <div className="p-4 text-[10px] space-y-2">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                <p>• Applied Service Load (P) = <strong>{inputs.axialLoad} kN</strong></p>
                <p>• Applied Moments (Mx/My) = <strong>{inputs.momentMajor} / {inputs.momentMinor} kNm</strong></p>
              </div>
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg">
                <p className="font-bold text-slate-700 mb-1">Factored Design Loads (γf = 1.5):</p>
                <p>Factored Axial P<sub>u</sub> = <strong className="text-primary">{result.factoredLoad.toFixed(2)} kN</strong> (Table 18)</p>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Capacity & Adequacy Calculation */}
        <div className="report-card">
          <div className="report-header">2. Axial Load Carrying Capacity & Adequacy (Cl 39.3)</div>
          <div className="p-4 text-[10px]">
            <div className="space-y-3">
              <p className="font-mono bg-slate-50 p-3 rounded border border-slate-200 text-center">
                P<sub>u</sub> = 0.4 f<sub>ck</sub> A<sub>c</sub> + 0.67 f<sub>y</sub> A<sub>sc</sub>
              </p>
              <div className="grid grid-cols-2 gap-8 pt-2">
                <div className="space-y-1">
                  <p>• Gross Area (A<sub>g</sub>) = {b * D} mm²</p>
                  <p>• Steel Area (A<sub>sc</sub>) = {result.reinforcement.astProvided.toFixed(0)} mm²</p>
                  <p>• Minimum Eccentricity Check (Cl 25.4): e<sub>min</sub> = {result.minEccentricity.ey.toFixed(1)} mm</p>
                </div>
                <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg flex flex-col justify-center">
                  <p className="font-bold">Calculated Capacity:</p>
                  <p className="text-lg text-emerald-700 font-black">P<sub>u,capacity</sub> = {result.axialCapacity.toFixed(2)} kN</p>
                  <p className={`font-bold mt-2 ${result.axialCapacity >= result.factoredLoad ? 'text-emerald-700' : 'text-red-700'}`}>
                    Result: {result.axialCapacity >= result.factoredLoad ? 'ADEQUATE' : 'INADEQUATE'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Reinforcement Table */}
        <div className="report-card">
          <div className="report-header">3. Reinforcement Schedule (Cl 26.5.3)</div>
          <Table className="border-none">
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-bold text-slate-800 h-10 border-r text-[9px]">Steel Component</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Requirement</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Provided</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 text-[9px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium border-r text-[10px]">Longitudinal Steel (Cl 26.5.3.1)</TableCell>
                <TableCell className="text-center border-r text-[9px]">Min 0.8%, Max 6%</TableCell>
                <TableCell className="text-center border-r text-[10px]">{inputs.providedMain.count} Nos - T{inputs.providedMain.dia}</TableCell>
                <TableCell className="text-center">
                  <span className={`status-badge ${result.reinforcement.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>
                    {result.reinforcement.status}
                  </span>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium border-r text-[10px]">Lateral Ties (Cl 26.5.3.2)</TableCell>
                <TableCell className="text-center border-r text-[9px]">Max Pitch: {result.ties.maxPitch}mm</TableCell>
                <TableCell className="text-center border-r text-[10px]">T{inputs.providedTie.dia} @ {inputs.providedTie.pitch} mm</TableCell>
                <TableCell className="text-center">
                  <span className={`status-badge ${result.ties.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>
                    {result.ties.status}
                  </span>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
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
          Disclaimer: This structural design report is computer-generated via StructSense Professional. 
          Design validity depends on Cl 39.3 eccentricity constraints. Verification by a licensed professional is mandatory.
        </p>
        <p className="text-[10px] font-bold text-slate-500 text-center tracking-[0.3em] uppercase">END OF COLUMN REPORT</p>
      </div>
    </div>
  );
};