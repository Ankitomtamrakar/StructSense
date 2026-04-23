"use client"

import React, { useState, useEffect } from 'react';
import { FoundationInputs, FoundationResult } from "@/lib/foundation-calculations";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface Props {
  inputs: FoundationInputs;
  result: FoundationResult;
  projectTitle: string;
}

export const FoundationReport: React.FC<Props> = ({ inputs, result, projectTitle }) => {
  const [reportDate, setReportDate] = useState("");
  
  useEffect(() => {
    setReportDate(new Date().toLocaleDateString());
  }, []);

  const isSafe = result.overallStatus === 'Safe';

  return (
    <div className="font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white min-h-screen flex flex-col">
      {/* Formal Header */}
      <div className="mb-6 overflow-hidden rounded-lg border border-slate-200 shadow-sm">
        <div className="p-6 flex justify-between items-center bg-[#1e293b] print-color-adjust:exact text-white">
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight uppercase leading-tight">{projectTitle || "FOOTING DESIGN REPORT"}</h1>
            <div className="flex items-center gap-3">
              <span className="bg-amber-600 text-white px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider">StructSense Professional</span>
              <p className="text-xs font-semibold text-slate-300">Footing ID: <span className="text-white">{inputs.foundationId || "N/A"}</span> | Date: {reportDate}</p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
            <h2 className="text-3xl font-brand font-bold text-amber-400 leading-none">Struct<span className="text-slate-400">Sense</span></h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">IS 456:2000 | SP-16</p>
          </div>
        </div>
        <div className="p-4 grid grid-cols-3 gap-6 text-[10px] bg-slate-50 border-b">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Size (LxB):</span> <strong>{inputs.footingLength} x {inputs.footingWidth} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Col Size:</span> <strong>{inputs.columnDepth} x {inputs.columnWidth} mm</strong></p>
            <p className="flex justify-between"><span>Depth (D):</span> <strong>{inputs.overallDepth} mm</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete:</span> <strong>M{inputs.concreteGrade}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel:</span> <strong>Fe{inputs.steelGrade}</strong></p>
            <p className="flex justify-between"><span>SBC of Soil:</span> <strong>{inputs.sbc} kN/m²</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Axial Load (P):</span> <strong>{inputs.axialLoad} kN</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Status:</span> <strong className={isSafe ? "text-emerald-600" : "text-destructive"}>{isSafe ? "SAFE" : "UNSAFE"}</strong></p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-6">
        {/* 1. Bearing Pressure Analysis */}
        <div className="report-card">
          <div className="report-header">1. Soil Pressure & Bearing Capacity Check</div>
          <div className="p-4 text-[10px] space-y-2">
            <p>• Applied Service Load (P) = <strong>{inputs.axialLoad} kN</strong></p>
            <p>• Total Load (inc. self weight) ≈ 1.1 × P = <strong>{(inputs.axialLoad * 1.1).toFixed(2)} kN</strong></p>
            <p>• Actual Pressure = Total Load / A = <strong>{result.checks.bearing.actual.toFixed(2)} kN/m²</strong></p>
            <p className={`font-bold mt-2 ${result.checks.bearing.status === 'Safe' ? 'text-emerald-700' : 'text-red-700'}`}>
              Soil Status: {result.checks.bearing.status === 'Safe' ? 'SAFE (Actual ≤ SBC)' : 'UNSAFE (Actual > SBC)'}
            </p>
          </div>
        </div>

        {/* 2. Bending Moment & Section Adequacy */}
        <div className="report-card">
          <div className="report-header">2. Bending Moment & Section Adequacy (IS 456 Cl 34.2.3)</div>
          <div className="p-4 text-[10px] space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold border-b pb-1 mb-2">Critical Moment Calculation:</p>
                <p>Factored Pressure (q<sub>u</sub>) = {result.netPressure.toFixed(2)} kN/m²</p>
                <p>Max Design Mu = <strong>{result.analysis.criticalMomentL.toFixed(2)} kNm</strong> (at column face)</p>
                <p className="italic text-[8px]">Ref: IS 456 Cl 34.2.3.1(a)</p>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold border-b pb-1 mb-2">Depth Adequacy (Flexure):</p>
                <p>Required Depth (d<sub>req</sub>) = √ (Mu / (Q × fck × B))</p>
                <p>d<sub>req</sub> = {result.checks.depth.required.toFixed(1)} mm</p>
                <p>Provided Depth (d<sub>eff</sub>) = {result.checks.depth.provided.toFixed(1)} mm</p>
                <p className={`font-bold mt-2 ${result.checks.depth.status === 'Safe' ? 'text-emerald-700' : 'text-red-700'}`}>
                  Result: {result.checks.depth.status === 'Safe' ? 'ADEQUATE' : 'INADEQUATE'} (Cl 34.2.3)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Shear Design Checks */}
        <div className="report-card">
          <div className="report-header">3. Shear Design Checks (Cl 34.2.4)</div>
          <div className="p-4 text-[10px] space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold border-b pb-1 mb-2">One-Way Shear (at distance d):</p>
                <p>Stress (τv) = <strong>{result.checks.oneWayShear.tau_v.toFixed(3)} N/mm²</strong> (Cl 40.1)</p>
                <p>Strength (τc) = <strong>{result.checks.oneWayShear.tau_c.toFixed(3)} N/mm²</strong> (Cl 40.2)</p>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold border-b pb-1 mb-2">Punching Shear (at d/2):</p>
                <p>Stress (τv) = <strong>{result.checks.punchingShear.tau_v.toFixed(3)} N/mm²</strong> (Cl 34.2.4)</p>
                <p>Strength (τc) = <strong>{result.checks.punchingShear.tau_c.toFixed(3)} N/mm²</strong> (Cl 31.6.3)</p>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Reinforcement Table */}
        <div className="report-card">
          <div className="report-header">4. Reinforcement Schedule (Cl 26.5.2)</div>
          <Table className="border-none">
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-bold text-slate-800 h-10 border-r text-[9px]">Direction</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Req. Ast (mm²)</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Provided Reinforcement</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 text-[9px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium border-r text-[10px]">Long Direction (L)</TableCell>
                <TableCell className="text-center border-r text-[10px]">{result.reinforcement.astRequiredL.toFixed(0)}</TableCell>
                <TableCell className="text-center border-r text-[10px]">T{inputs.providedMainL.dia} @ {inputs.providedMainL.spacing} mm</TableCell>
                <TableCell className="text-center">
                  <span className={`status-badge ${result.reinforcement.astProvidedL >= result.reinforcement.astRequiredL ? 'status-safe-print' : 'status-unsafe-print'}`}>
                    {result.reinforcement.astProvidedL >= result.reinforcement.astRequiredL ? 'SAFE' : 'UNSAFE'}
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
          Disclaimer: This structural report is computer-generated via StructSense Professional. 
          Site soil verification and professional engineer signature are required for construction.
        </p>
        <p className="text-[10px] font-bold text-slate-500 text-center tracking-[0.3em] uppercase">END OF FOOTING REPORT</p>
      </div>
    </div>
  );
};