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
    <div className="hidden print:block font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white">
      {/* Professional Header */}
      <div className="mb-6 overflow-hidden rounded-t-lg shadow-md border-b-4 border-amber-600">
        <div className="p-6 flex justify-between items-center print-color-adjust:exact"
          style={{ backgroundColor: '#1e293b', WebkitPrintColorAdjust: 'exact' }}>
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-white uppercase leading-tight">
              {projectTitle || "ISOLATED FOOTING DESIGN REPORT"}
            </h1>
            <div className="flex items-center gap-3">
              <span className="bg-amber-600 text-white px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider print-color-adjust:exact">
                Developed by Ankit Tamrakar
              </span>
              <p className="text-xs font-semibold text-slate-300">
                Footing ID: <span className="text-white">{inputs.foundationId}</span> | Date: {reportDate}
              </p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
            <h2 className="text-3xl font-brand font-bold text-amber-400 leading-none">Struct<span className="text-slate-400">Sense</span></h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">IS 456:2000 | SP-16</p>
          </div>
        </div>
        
        <div className="p-4 grid grid-cols-3 gap-6 text-xs bg-slate-50 border-b">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Footing Size (L x B):</span> <strong className="text-primary">{inputs.footingLength} x {inputs.footingWidth} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Column Size (a x b):</span> <strong className="text-primary">{inputs.columnDepth} x {inputs.columnWidth} mm</strong></p>
            <p className="flex justify-between"><span>Depth (D):</span> <strong className="text-primary font-bold">{inputs.overallDepth} mm</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete Grade:</span> <strong className="text-primary">M{inputs.concreteGrade}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel Grade:</span> <strong className="text-primary">Fe{inputs.steelGrade}</strong></p>
            <p className="flex justify-between"><span>SBC of Soil:</span> <strong className="text-primary">{inputs.sbc} kN/m²</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Axial Load (P):</span> <strong className="text-primary">{inputs.axialLoad} kN</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Status:</span> <strong className={isSafe ? "text-emerald-600" : "text-destructive"}>{isSafe ? "SAFE" : "UNSAFE"}</strong></p>
          </div>
        </div>
      </div>

      {/* 1. Bearing Pressure Analysis */}
      <div className="report-card">
        <div className="report-header">1. Soil Pressure & Bearing Capacity Check</div>
        <div className="p-4 text-xs space-y-2">
          <p>• Applied Service Load (P) = <strong>{inputs.axialLoad} kN</strong></p>
          <p>• Total Load (inc. self weight) ≈ 1.1 × P = <strong>{(inputs.axialLoad * 1.1).toFixed(2)} kN</strong></p>
          <p>• Provided Area (A) = {inputs.footingLength/1000}m × {inputs.footingWidth/1000}m = <strong>{result.areaProvided.toFixed(2)} m²</strong></p>
          <p>• Actual Pressure = Total Load / A = <strong>{result.checks.bearing.actual.toFixed(2)} kN/m²</strong></p>
          <p className={`font-bold mt-2 ${result.checks.bearing.status === 'Safe' ? 'text-emerald-700' : 'text-red-700'}`}>
            Soil Status: {result.checks.bearing.status === 'Safe' ? 'SAFE (Actual ≤ SBC)' : 'UNSAFE (Actual > SBC)'}
          </p>
        </div>
      </div>

      {/* 2. Flexural Analysis */}
      <div className="report-card">
        <div className="report-header">2. Bending Moment & Depth Adequacy (Cl 34.2)</div>
        <div className="p-4 text-xs">
          <p className="mb-2">Net Factored Upward Pressure (qu) = 1.5 × P / A = <strong>{result.netPressure.toFixed(2)} kN/m²</strong></p>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-3 rounded border">
              <p className="font-bold border-b pb-1 mb-2">Long Direction (L):</p>
              <p>Critical Mu_L = <strong>{result.analysis.criticalMomentL.toFixed(2)} kNm</strong></p>
              <p>Ast Req = {result.reinforcement.astRequiredL.toFixed(0)} mm²</p>
            </div>
            <div className="bg-slate-50 p-3 rounded border">
              <p className="font-bold border-b pb-1 mb-2">Short Direction (B):</p>
              <p>Critical Mu_B = <strong>{result.analysis.criticalMomentB.toFixed(2)} kNm</strong></p>
              <p>Ast Req = {result.reinforcement.astRequiredB.toFixed(0)} mm²</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Shear Checks */}
      <div className="report-card">
        <div className="report-header">3. Shear Design Checks (Cl 34.2.4)</div>
        <div className="p-4 text-xs space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1 bg-slate-50 p-3 rounded border border-dashed">
              <p className="font-bold border-b pb-1 mb-2">One-Way Shear (at distance d):</p>
              <p>Nominal Stress (τv) = <strong>{result.checks.oneWayShear.tau_v.toFixed(3)} N/mm²</strong></p>
              <p>Allowable Strength (τc) = <strong>{result.checks.oneWayShear.tau_c.toFixed(3)} N/mm²</strong></p>
              <p className={`font-bold ${result.checks.oneWayShear.status === 'Safe' ? 'text-emerald-700' : 'text-red-700'}`}>Status: {result.checks.oneWayShear.status.toUpperCase()}</p>
            </div>
            <div className="space-y-1 bg-slate-50 p-3 rounded border border-dashed">
              <p className="font-bold border-b pb-1 mb-2">Punching Shear (at d/2):</p>
              <p>Nominal Stress (τv) = <strong>{result.checks.punchingShear.tau_v.toFixed(3)} N/mm²</strong></p>
              <p>Allowable Strength (τc) = <strong>{result.checks.punchingShear.tau_c.toFixed(3)} N/mm²</strong></p>
              <p className={`font-bold ${result.checks.punchingShear.status === 'Safe' ? 'text-emerald-700' : 'text-red-700'}`}>Status: {result.checks.punchingShear.status.toUpperCase()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Reinforcement Table */}
      <div className="report-card">
        <div className="report-header">4. Reinforcement Schedule</div>
        <Table className="border-none">
          <TableHeader className="bg-slate-100">
            <TableRow>
              <TableHead className="font-bold text-slate-800 h-10 border-r">Direction</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">Req. Ast (mm²)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">Provided Reinforcement</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium border-r">Long Direction (L)</TableCell>
              <TableCell className="text-center border-r">{result.reinforcement.astRequiredL.toFixed(0)}</TableCell>
              <TableCell className="text-center border-r">T{inputs.providedMainL.dia} @ {inputs.providedMainL.spacing} mm</TableCell>
              <TableCell className="text-center">
                <span className={`status-badge ${result.reinforcement.astProvidedL >= result.reinforcement.astRequiredL ? 'status-safe-print' : 'status-unsafe-print'}`}>
                  {result.reinforcement.astProvidedL >= result.reinforcement.astRequiredL ? 'SAFE' : 'UNSAFE'}
                </span>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium border-r">Short Direction (B)</TableCell>
              <TableCell className="text-center border-r">{result.reinforcement.astRequiredB.toFixed(0)}</TableCell>
              <TableCell className="text-center border-r">T{inputs.providedMainB.dia} @ {inputs.providedMainB.spacing} mm</TableCell>
              <TableCell className="text-center">
                <span className={`status-badge ${result.reinforcement.astProvidedB >= result.reinforcement.astRequiredB ? 'status-safe-print' : 'status-unsafe-print'}`}>
                  {result.reinforcement.astProvidedB >= result.reinforcement.astRequiredB ? 'SAFE' : 'UNSAFE'}
                </span>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <div className="mt-8 pt-6 border-t-2 border-slate-300 text-center">
        <p className="text-[8pt] text-slate-500 italic">This structural report is computer-generated based on IS 456:2000 provisions for isolated footings. All assumptions and results must be verified by a registered professional engineer.</p>
        <p className="text-[10pt] font-black mt-3 text-amber-700 tracking-widest uppercase">END OF REPORT</p>
      </div>
    </div>
  );
};