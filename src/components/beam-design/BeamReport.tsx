"use client"

import React, { useState, useEffect } from 'react';
import { BeamInputs, BeamResult } from "@/lib/beam-calculations";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BeamDiagrams } from "./BeamDiagrams";

interface Props {
  inputs: BeamInputs;
  result: BeamResult;
  projectTitle: string;
}

export const BeamReport: React.FC<Props> = ({ inputs, result, projectTitle }) => {
  const [reportDate, setReportDate] = useState("");
  
  useEffect(() => {
    setReportDate(new Date().toLocaleDateString());
  }, []);

  const fck = inputs.concreteGrade;
  const fy = parseFloat(inputs.steelGrade);
  const L = inputs.span;
  const d = result.effectiveDepth;
  const b = inputs.width;

  const isSafe = result.reinforcement.status === 'Safe' && result.checks.depth.status === 'Safe';

  return (
    <div className="hidden print:block font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white">
      {/* Professional Header */}
      <div className="mb-6 overflow-hidden rounded-t-lg shadow-md border-b-4 border-blue-600">
        <div className="p-6 flex justify-between items-center print-color-adjust:exact"
          style={{ backgroundColor: '#1e293b', WebkitPrintColorAdjust: 'exact' }}>
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-white uppercase leading-tight">
              {projectTitle || "BEAM DESIGN REPORT"}
            </h1>
            <div className="flex items-center gap-3">
              <span className="bg-blue-600 text-white px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider print-color-adjust:exact">
                Developed by Ankit Tamrakar
              </span>
              <p className="text-xs font-semibold text-slate-300">
                Beam ID: <span className="text-white">{inputs.beamId}</span> | Date: {reportDate}
              </p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
            <h2 className="text-3xl font-brand font-bold text-blue-400 leading-none">Struct<span className="text-slate-400">Sense</span></h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">IS 456:2000 | SP-16</p>
          </div>
        </div>
        
        <div className="p-4 grid grid-cols-3 gap-6 text-xs bg-slate-50 border-b">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Beam Type:</span> <strong className="text-primary">{inputs.type.toUpperCase()}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Effective Span (L):</span> <strong className="text-primary">{inputs.span} m</strong></p>
            <p className="flex justify-between"><span>Section (b x D):</span> <strong className="text-primary">{inputs.width} x {inputs.depth} mm</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete Grade:</span> <strong className="text-primary">M{inputs.concreteGrade}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel Grade:</span> <strong className="text-primary">Fe{inputs.steelGrade}</strong></p>
            <p className="flex justify-between"><span>Effective Depth (d):</span> <strong className="text-primary">{d.toFixed(1)} mm</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Clear Cover:</span> <strong className="text-primary">{inputs.clearCover} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Status:</span> <strong className={isSafe ? "text-emerald-600" : "text-destructive"}>{isSafe ? "SAFE" : "UNSAFE"}</strong></p>
          </div>
        </div>
      </div>

      {/* 1. Load Calculations */}
      <div className="report-card">
        <div className="report-header">1. Load Analysis (IS 456:2000)</div>
        <div className="p-4 text-xs space-y-3">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <p>• Self Weight = ({inputs.width}/1000) × ({inputs.depth}/1000) × 25 kN/m³ = <strong>{result.selfWeight.toFixed(2)} kN/m</strong></p>
              <p>• User Applied Loads: <strong>{inputs.pointLoads.length} Point, {inputs.moments.length} Moments, {inputs.uvls.length} UVLs</strong></p>
            </div>
            <div className="bg-slate-50 p-4 border-2 border-slate-200 rounded-lg">
              <p className="font-bold text-slate-700 mb-1">Peak Analysis Results:</p>
              <p>Max Factored Moment (M<sub>u</sub>) = <strong className="text-primary">{result.analysis.maxMu.toFixed(2)} kNm</strong></p>
              <p>Max Factored Shear (V<sub>u</sub>) = <strong className="text-primary">{result.analysis.maxVu.toFixed(2)} kN</strong></p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Bending Moment & Section Adequacy */}
      <div className="report-card">
        <div className="report-header">2. Flexural Analysis & Section Adequacy (Cl 38.1)</div>
        <div className="p-4 text-xs space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1 bg-slate-50 p-3 rounded border border-dashed">
              <p className="font-bold border-b pb-1 mb-2">Design Parameters:</p>
              <p>Applied M<sub>u</sub> = {result.analysis.maxMu.toFixed(2)} kNm</p>
              <p>f<sub>ck</sub> = {fck} N/mm², f<sub>y</sub> = {fy} N/mm²</p>
              <p>Limiting Moment Coeff. (Q) = <strong>{fy >= 500 ? (fy >= 550 ? "0.131" : "0.133") : "0.138"}</strong></p>
            </div>
            <div className="space-y-1 bg-slate-50 p-3 rounded border">
              <p className="font-bold border-b pb-1 mb-2">Required d Calculation:</p>
              <p className="font-mono text-[9px]">d<sub>req</sub> = √(M<sub>u</sub> × 10⁶ / (Q × f<sub>ck</sub> × b))</p>
              <p>d<sub>req</sub> = {result.checks.depth.required.toFixed(1)} mm</p>
              <p>d<sub>prov</sub> = {result.checks.depth.provided.toFixed(1)} mm</p>
              <p className={`font-bold mt-1 ${result.checks.depth.status === 'Safe' ? 'text-emerald-700' : 'text-red-700'}`}>
                Result: {result.checks.depth.status === 'Safe' ? 'ADEQUATE' : 'INADEQUATE'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Shear Reinforcement Calculation */}
      <div className="report-card">
        <div className="report-header">3. Shear Analysis & Reinforcement (IS 456 Cl 40)</div>
        <div className="p-4 text-xs">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <p>• Max Factored Shear (V<sub>u</sub>) = <strong>{result.analysis.maxVu.toFixed(2)} kN</strong></p>
              <p>• Nominal Shear Stress (τ<sub>v</sub>) = V<sub>u</sub> / (b × d) = <strong>{result.checks.shear.tau_v.toFixed(3)} N/mm²</strong></p>
              <p>• Design Shear Strength (τ<sub>c</sub>) = <strong>{result.checks.shear.tau_c.toFixed(3)} N/mm²</strong></p>
            </div>
            <div className="bg-slate-50 p-4 border rounded-lg flex flex-col justify-center">
              <p className="font-bold flex justify-between items-center">
                <span>Shear Result:</span>
                <span className={`px-2 py-0.5 rounded text-[10px] ${result.checks.shear.status === 'Safe' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                  {result.checks.shear.status.toUpperCase()}
                </span>
              </p>
              <p className="mt-2">Required Spacing (s<sub>v</sub>) = <strong>{result.checks.shear.spacingRequired.toFixed(0)} mm</strong></p>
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
              <TableHead className="font-bold text-slate-800 h-10 border-r">Steel Type</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">A<sub>st</sub> Req (mm²)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">Provided</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">A<sub>st</sub> Prov (mm²)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium border-r">Main Tension Steel</TableCell>
              <TableCell className="text-center border-r">{result.reinforcement.astRequired.toFixed(0)}</TableCell>
              <TableCell className="text-center border-r">{inputs.providedMain.count} Nos - T{inputs.providedMain.dia}</TableCell>
              <TableCell className="text-center border-r">{result.reinforcement.astProvided.toFixed(0)}</TableCell>
              <TableCell className="text-center">
                <span className={`status-badge ${result.reinforcement.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>
                  {result.reinforcement.status}
                </span>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium border-r">Shear Stirrups</TableCell>
              <TableCell className="text-center border-r">{result.checks.shear.asv_sv_req.toFixed(3)} (Asv/sv)</TableCell>
              <TableCell className="text-center border-r">{inputs.providedShear.legs}L-T{inputs.providedShear.dia} @ {inputs.providedShear.spacing} mm</TableCell>
              <TableCell className="text-center border-r">{result.checks.shear.asv_sv_prov.toFixed(3)}</TableCell>
              <TableCell className="text-center">
                <span className={`status-badge ${result.checks.shear.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>
                  {result.checks.shear.status}
                </span>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      {/* 5. Analysis Diagrams */}
      <div className="report-card">
        <div className="report-header">5. Structural Analysis Diagrams</div>
        <div className="p-4">
          <BeamDiagrams inputs={inputs} result={result} isPrint={true} />
        </div>
      </div>

      <div className="mt-8 pt-6 border-t-2 border-slate-300 text-center">
        <p className="text-[8pt] text-slate-500 italic">This structural design report is computer-generated based on IS 456:2000 provisions. All designs must be verified by a registered professional engineer before implementation.</p>
        <p className="text-[10pt] font-black mt-3 text-primary tracking-widest uppercase">END OF REPORT</p>
      </div>
    </div>
  );
};