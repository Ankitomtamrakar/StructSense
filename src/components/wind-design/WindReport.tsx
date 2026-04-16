"use client"

import React, { useState, useEffect } from 'react';
import { WindInputs, WindResult } from "@/lib/wind-calculations";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface Props {
  inputs: WindInputs;
  result: WindResult;
  projectTitle: string;
}

export const WindReport: React.FC<Props> = ({ inputs, result, projectTitle }) => {
  const [reportDate, setReportDate] = useState("");
  
  useEffect(() => {
    setReportDate(new Date().toLocaleDateString());
  }, []);

  return (
    <div className="hidden print:block font-body text-slate-900 p-2 max-w-[210mm] mx-auto bg-white">
      {/* Professional Header */}
      <div className="mb-6 overflow-hidden rounded-t-lg shadow-md border-b-4 border-blue-600">
        <div className="p-6 flex justify-between items-center print-color-adjust:exact"
          style={{ backgroundColor: '#1e293b', WebkitPrintColorAdjust: 'exact' }}>
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-white uppercase leading-tight">
              {projectTitle || "DYNAMIC WIND ANALYSIS REPORT"}
            </h1>
            <div className="flex items-center gap-3">
              <span className="bg-blue-600 text-white px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider print-color-adjust:exact">
                Developed by Ankit Tamrakar
              </span>
              <p className="text-xs font-semibold text-slate-300">
                Project ID: <span className="text-white">{inputs.windId}</span> | Date: {reportDate}
              </p>
            </div>
          </div>  
          <div className="text-right border-l-2 border-slate-500 pl-6">
            <h2 className="text-3xl font-brand font-bold text-blue-400 leading-none">Struct<span className="text-slate-400">Sense</span></h2>
            <p className="text-[9px] tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">IS 875 (Part 3): 2015</p>
          </div>
        </div>
        
        <div className="p-4 grid grid-cols-3 gap-6 text-xs bg-slate-50 border-b">
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Build. Ht (h):</span> <strong className="text-primary">{inputs.buildingHeight} m</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>X Dimension:</span> <strong className="text-primary">{inputs.buildingBreadth} m</strong></p>
            <p className="flex justify-between"><span>Y Dimension:</span> <strong className="text-primary">{inputs.buildingDepth} m</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Basic Speed (Vb):</span> <strong className="text-primary">{inputs.basicWindSpeed} m/s</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Terrain Cat:</span> <strong className="text-primary">Category {inputs.terrainCategory}</strong></p>
            <p className="flex justify-between"><span>Struct Type:</span> <strong className="text-primary">{inputs.structureType}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Freq (X/Along):</span> <strong className="text-primary">{inputs.naturalFrequencyX} Hz</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Freq (Y/Across):</span> <strong className="text-primary">{inputs.naturalFrequencyY} Hz</strong></p>
            <p className="flex justify-between"><span>Damping (β):</span> <strong className="text-primary">{inputs.dampingRatio}</strong></p>
          </div>
        </div>
      </div>

      {/* 1. Design Wind Speed Calculations */}
      <div className="report-card">
        <div className="report-header">1. Design Wind Speed (Vz) Parameters (Cl 6.3)</div>
        <div className="p-4 text-xs space-y-3">
          <div className="bg-slate-50 p-4 border border-dashed rounded-lg space-y-2">
            <p className="font-mono bg-white p-2 border rounded">V<sub>z</sub> = V<sub>b</sub> × k<sub>1</sub> × k<sub>2</sub> × k<sub>3</sub> × k<sub>4</sub></p>
            <div className="grid grid-cols-2 gap-4">
              <p>• k<sub>1</sub> (Risk Coefficient) = <strong>{inputs.k1}</strong></p>
              <p>• k<sub>3</sub> (Topography) = <strong>{inputs.k3}</strong></p>
              <p>• k<sub>4</sub> (Importance) = <strong>{inputs.k4}</strong></p>
              <p>• k<sub>2</sub> (Terrain/Height) = <strong>Variable per Level (Table 2)</strong></p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Detailed Dynamic Parameters Calculation */}
      <div className="report-card">
        <div className="report-header">2. Detailed Dynamic Parameters Calculation (Clause 10)</div>
        <div className="p-4 text-[9px] space-y-4">
          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            {/* Aerodynamic Roughness */}
            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">A. Aerodynamic Roughness (Cl 6.3.2.1)</p>
              <p>z<sub>0</sub> = {result.globalParams.z0} m (Terrain Cat {inputs.terrainCategory})</p>
              <p>Roughness Factor (r) = {result.globalParams.r} (Table 33, Cl 10.2)</p>
            </div>

            {/* Turbulence Intensity */}
            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">B. Turbulence Intensity at h (Cl 6.5)</p>
              <p className="italic">I<sub>z,h</sub> = 1 / [C × ln(h / z<sub>0</sub>)]</p>
              <p>For Cat {inputs.terrainCategory}, C = {inputs.terrainCategory === 4 ? "1.7" : "2.0"}</p>
              <p>I<sub>z,h</sub> = 1 / [{inputs.terrainCategory === 4 ? "1.7" : "2.0"} × ln({inputs.buildingHeight} / {result.globalParams.z0})] = <strong>{result.globalParams.iz_h.toFixed(4)}</strong></p>
            </div>

            {/* Integral Length Scale */}
            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">C. Integral Length Scale (Cl 10.2)</p>
              <p className="italic">L<sub>h</sub> = ℓ (h/10)<sup>ε</sup></p>
              <p>L<sub>h</sub> = {inputs.terrainCategory === 4 ? "150" : "100"} × ({inputs.buildingHeight}/10)<sup>0.25</sup> = <strong>{result.globalParams.L_h.toFixed(2)} m</strong></p>
            </div>

            {/* Mean Design Speed */}
            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">D. Mean Design Speed at h (Cl 10.2)</p>
              <p className="italic">V<sub>z,d,h</sub> = V<sub>b</sub> × k<sub>1</sub> × k̄<sub>2</sub> × k<sub>3</sub> × k<sub>4</sub></p>
              <p>V<sub>z,d,h</sub> = {inputs.basicWindSpeed} × {inputs.k1} × {(result.globalParams.vzd_h / (inputs.basicWindSpeed * inputs.k1 * inputs.k3 * inputs.k4)).toFixed(3)} × {inputs.k3} × {inputs.k4} = <strong>{result.globalParams.vzd_h.toFixed(2)} m/s</strong></p>
            </div>

            {/* Reduced Frequency */}
            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">E. Effective Reduced Frequency (Cl 10.2)</p>
              <p className="italic">N = f<sub>a</sub> L<sub>h</sub> / V<sub>z,d,h</sub></p>
              <p>N = {inputs.naturalFrequencyX} × {result.globalParams.L_h.toFixed(2)} / {result.globalParams.vzd_h.toFixed(2)} = <strong>{result.globalParams.N.toFixed(4)}</strong></p>
            </div>

            {/* Spectrum Density */}
            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">F. Spectrum of Turbulence (Cl 10.2)</p>
              <p className="italic">E = πN / (1 + 70.8N<sup>2</sup>)<sup>5/6</sup></p>
              <p>E = π × {result.globalParams.N.toFixed(4)} / (1 + 70.8 × {result.globalParams.N.toFixed(4)}<sup>2</sup>)<sup>0.833</sup> = <strong>{result.globalParams.E.toFixed(4)}</strong></p>
            </div>

            {/* Size Reduction */}
            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">G. Size Reduction Factor (Cl 10.2)</p>
              <p className="italic">S = 1 / [(1 + 3.5 f<sub>a</sub> h / V<sub>z,d,h</sub>)(1 + 4 f<sub>a</sub> b / V<sub>z,d,h</sub>)]</p>
              <p>S = 1 / [(1 + 3.5 × {inputs.naturalFrequencyX} × {inputs.buildingHeight} / {result.globalParams.vzd_h.toFixed(2)})(1 + 4 × {inputs.naturalFrequencyX} × {inputs.buildingBreadth} / {result.globalParams.vzd_h.toFixed(2)})]</p>
              <p>S = <strong>{result.globalParams.S.toFixed(4)}</strong></p>
            </div>

            {/* Peak Factors */}
            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">H. Peak Factors (Cl 10.2)</p>
              <p>Upwind Peak factor (g<sub>v</sub>) = 3.5</p>
              <p className="italic text-[8px]">g<sub>R</sub> = √[2 ln(f<sub>a</sub> T)] + 0.577 / √[2 ln(f<sub>a</sub> T)]</p>
              <p>Resonant Peak (g<sub>R</sub>) = <strong>{result.globalParams.gR.toFixed(3)}</strong></p>
            </div>
          </div>

          <div className="bg-primary/5 p-3 rounded border border-primary/20 text-center mt-2">
            <p className="font-bold text-primary uppercase mb-1">I. Integrated Gust Factor Formula (Level-wise)</p>
            <p className="font-mono text-[10px]">G = 1 + r · I<sub>z</sub> · √[g<sub>v</sub><sup>2</sup> · B<sub>s</sub> + (g<sub>R</sub><sup>2</sup> · S · E / β)]</p>
            <p className="text-[8px] text-muted-foreground mt-1 italic">Note: Gust factor accounts for background (Bs) and resonant (S·E/β) response components.</p>
          </div>
        </div>
      </div>

      {/* 3. Design Wind Forces Table */}
      <div className="report-card">
        <div className="report-header">3. Integrated Floor-wise Design Forces</div>
        <Table className="border-none">
          <TableHeader className="bg-slate-100">
            <TableRow>
              <TableHead className="font-bold text-slate-800 h-10 border-r text-[9px]">Level</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Height (m)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">I<sub>z</sub> (Turbulence)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Gust Factor (G)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Pressure p<sub>d</sub> (kN/m²)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 text-[9px]">Lateral Force (kN)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.levels.map((lvl) => (
              <TableRow key={lvl.level}>
                <TableCell className="font-medium border-r text-[9px] py-1">{lvl.level}</TableCell>
                <TableCell className="text-center border-r text-[9px] py-1">{lvl.height.toFixed(1)}</TableCell>
                <TableCell className="text-center border-r text-[9px] py-1">{lvl.iz.toFixed(3)}</TableCell>
                <TableCell className="text-center border-r font-bold text-[9px] py-1">{lvl.G.toFixed(3)}</TableCell>
                <TableCell className="text-center border-r text-[9px] py-1">{(lvl.pz_bar * lvl.G * (inputs.ka || 1)).toFixed(3)}</TableCell>
                <TableCell className="text-center font-black text-blue-700 text-[9px] py-1">{lvl.force.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-8 pt-6 border-t-2 border-slate-300 text-center">
        <p className="text-[8pt] text-slate-500 italic">This dynamic wind analysis report is computer-generated based on IS 875 (Part 3): 2015 provisions. All calculations must be verified by a registered professional structural engineer.</p>
        <p className="text-[10pt] font-black mt-3 text-blue-700 tracking-widest uppercase">END OF REPORT</p>
      </div>
    </div>
  );
};
