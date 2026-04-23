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
  const d = result.effectiveDepth;
  const b = inputs.width;

  const isSafe = result.reinforcement.status === 'Safe' && result.checks.depth.status === 'Safe';

  return (
    <div className="font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white min-h-screen flex flex-col">
      {/* Formal Header */}
      <div className="mb-6 overflow-hidden rounded-lg border border-slate-200 shadow-sm">
        <div className="p-6 flex justify-between items-center bg-[#1e293b] print-color-adjust:exact text-white">
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight uppercase leading-tight">{projectTitle || "BEAM DESIGN REPORT"}</h1>
            <div className="flex items-center gap-3">
              <span className="bg-blue-600 text-white px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider">StructSense Professional</span>
              <p className="text-xs font-semibold text-slate-300">Beam ID: <span className="text-white">{inputs.beamId || "N/A"}</span> | Date: {reportDate}</p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
            <h2 className="text-3xl font-brand font-bold text-blue-400 leading-none">Struct<span className="text-slate-400">Sense</span></h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">IS 456:2000 | SP-16</p>
          </div>
        </div>
        <div className="p-4 grid grid-cols-3 gap-6 text-[10px] bg-slate-50 border-b">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Beam Type:</span> <strong>{inputs.type.toUpperCase()}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Span (L):</span> <strong>{inputs.span} m</strong></p>
            <p className="flex justify-between"><span>Section (b x D):</span> <strong>{inputs.width} x {inputs.depth} mm</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Concrete Grade:</span> <strong>M{inputs.concreteGrade}</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Steel Grade:</span> <strong>Fe{inputs.steelGrade}</strong></p>
            <p className="flex justify-between"><span>Effective Depth:</span> <strong>{d.toFixed(1)} mm</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Clear Cover:</span> <strong>{inputs.clearCover} mm</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Status:</span> <strong className={isSafe ? "text-emerald-600" : "text-destructive"}>{isSafe ? "SAFE" : "UNSAFE"}</strong></p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-6">
        {/* 1. Load Calculations */}
        <div className="report-card">
          <div className="report-header">1. Load Analysis (IS 456:2000 Cl 19)</div>
          <div className="p-4 text-[10px] space-y-3">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                <p>• Self Weight = ({inputs.width}/1000) × ({inputs.depth}/1000) × 25 kN/m³ = <strong>{result.selfWeight.toFixed(2)} kN/m</strong></p>
                <p>• Applied Loads: <strong>{inputs.pointLoads.length} Point, {inputs.moments.length} Moments, {inputs.uvls.length} UVLs</strong></p>
              </div>
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg">
                <p className="font-bold text-slate-700 mb-1">Peak Analysis Results (Cl 22):</p>
                <p>Max Factored Moment (M<sub>u</sub>) = <strong className="text-primary">{result.analysis.maxMu.toFixed(2)} kNm</strong></p>
                <p>Max Factored Shear (V<sub>u</sub>) = <strong className="text-primary">{result.analysis.maxVu.toFixed(2)} kN</strong></p>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Bending Moment Calculation & Section Adequacy */}
        <div className="report-card">
          <div className="report-header">2. Bending Moment & Section Adequacy (IS 456 Cl 38.1)</div>
          <div className="p-4 text-[10px] space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold border-b pb-1 mb-2">Moment Analysis:</p>
                <p>Max Design Mu = {result.analysis.maxMu.toFixed(2)} kNm</p>
                <p>f<sub>ck</sub> = {fck} N/mm², f<sub>y</sub> = {fy} N/mm²</p>
                <p className="italic text-[8px]">Moment calculation based on beam continuity (Cl 22.5).</p>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold border-b pb-1 mb-2">Depth Adequacy Check:</p>
                <p>Required Depth (d<sub>req</sub>) = √ (Mu / (Q × fck × b))</p>
                <p>d<sub>req</sub> = {result.checks.depth.required.toFixed(1)} mm</p>
                <p>Provided Depth (d<sub>prov</sub>) = {result.checks.depth.provided.toFixed(1)} mm</p>
                <p className={`font-bold mt-1 ${result.checks.depth.status === 'Safe' ? 'text-emerald-700' : 'text-red-700'}`}>
                  Result: {result.checks.depth.status.toUpperCase()} (Cl 38.1)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Reinforcement Table */}
        <div className="report-card">
          <div className="report-header">3. Reinforcement Schedule (Cl 26.5.1)</div>
          <Table className="border-none">
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-bold text-slate-800 h-10 border-r text-[9px]">Steel Type</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">A<sub>st</sub> Req (mm²)</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Provided</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">A<sub>st</sub> Prov (mm²)</TableHead>
                <TableHead className="font-bold text-slate-800 text-center h-10 text-[9px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium border-r text-[10px]">Main Tension Steel</TableCell>
                <TableCell className="text-center border-r text-[10px]">{result.reinforcement.astRequired.toFixed(0)}</TableCell>
                <TableCell className="text-center border-r text-[10px]">{inputs.providedMain.count} Nos - T{inputs.providedMain.dia}</TableCell>
                <TableCell className="text-center border-r text-[10px]">{result.reinforcement.astProvided.toFixed(0)}</TableCell>
                <TableCell className="text-center">
                  <span className={`status-badge ${result.reinforcement.status === 'Safe' ? 'status-safe-print' : 'status-unsafe-print'}`}>
                    {result.reinforcement.status}
                  </span>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        {/* 4. Analysis Diagrams */}
        <div className="report-card">
          <div className="report-header">4. Structural Analysis Diagrams</div>
          <div className="p-4">
            <BeamDiagrams inputs={inputs} result={result} isPrint={true} />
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
          Disclaimer: This structural design report is computer-generated via StructSense Professional. 
          All assumptions and results must be verified by a registered professional engineer before implementation.
        </p>
        <p className="text-[10px] font-bold text-slate-500 text-center tracking-[0.3em] uppercase">END OF BEAM REPORT</p>
      </div>
    </div>
  );
};