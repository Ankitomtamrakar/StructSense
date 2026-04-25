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
    <div className="font-body text-slate-900 p-0 max-w-[210mm] mx-auto bg-transparent">
      {/* Professional Header */}
      <div className="mb-6 overflow-hidden rounded-t-lg border-b-4 border-blue-600 bg-white border border-slate-200">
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
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Force Coeff (Cf):</span> <strong className="text-primary">{inputs.cf}</strong></p>
            <p className="flex justify-between"><span>Damping (β):</span> <strong className="text-primary">{inputs.dampingRatio}</strong></p>
          </div>
        </div>
      </div>

      {/* 1. Design Wind Speed Calculations */}
      <div className="report-card">
        <div className="report-header">1. Design Wind Speed (Vz) Parameters (IS 875 Cl 6.3)</div>
        <div className="p-4 text-xs space-y-3">
          <div className="bg-slate-50 p-4 border border-dashed rounded-lg space-y-2">
            <p className="font-mono bg-white p-2 border rounded">V<sub>z</sub> = V<sub>b</sub> × k<sub>1</sub> × k<sub>2</sub> × k<sub>3</sub> × k<sub>4</sub></p>
            <div className="grid grid-cols-2 gap-4">
              <p>• k<sub>1</sub> (Risk Coefficient) = <strong>{inputs.k1}</strong> (Cl 6.3.1)</p>
              <p>• k<sub>3</sub> (Topography) = <strong>{inputs.k3}</strong> (Cl 6.3.3)</p>
              <p>• k<sub>4</sub> (Importance) = <strong>{inputs.k4}</strong> (Cl 6.3.4)</p>
              <p>• k<sub>2</sub> (Terrain/Height) = <strong>Variable per Level</strong> (Table 2)</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Detailed Dynamic Parameters Calculation */}
      <div className="report-card">
        <div className="report-header">2. Detailed Dynamic Parameters Calculation (Clause 10)</div>
        <div className="p-4 text-[9px] space-y-4">
          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">A. Aerodynamic Roughness (Cl 6.3.2.1)</p>
              <p>z<sub>0</sub> = {result.globalParams.z0} m (Terrain Cat {inputs.terrainCategory})</p>
              <p>Roughness Factor (r) = {result.globalParams.r} (Table 33, Cl 10.2)</p>
            </div>

            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">B. Turbulence Intensity at h (Cl 6.5)</p>
              <p className="italic">I<sub>z,h</sub> = 0.5 / ln(h / z<sub>0</sub>) (for Cat 1,2,3)</p>
              <p>I<sub>z,h</sub> at {inputs.buildingHeight}m = <strong>{result.globalParams.iz_h.toFixed(4)}</strong></p>
            </div>

            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">C. Integral Length Scale (Cl 10.2)</p>
              <p className="italic">L<sub>h</sub> = ℓ (h/10)<sup>0.25</sup></p>
              <p>L<sub>h</sub> = {result.globalParams.L_h.toFixed(2)} m</p>
            </div>

            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">D. Mean Design Speed at h (Cl 10.2)</p>
              <p className="italic">V<sub>z,d,h</sub> = V<sub>b</sub> × k<sub>1</sub> × k̄<sub>2</sub> × k<sub>3</sub> × k<sub>4</sub></p>
              <p>V<sub>z,d,h</sub> = <strong>{result.globalParams.vzd_h.toFixed(2)} m/s</strong></p>
            </div>

            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">E. Effective Reduced Frequency (Cl 10.2)</p>
              <p className="italic">N = f<sub>a</sub> L<sub>h</sub> / V<sub>z,d,h</sub></p>
              <p>N = <strong>{result.globalParams.N.toFixed(4)}</strong></p>
            </div>

            <div className="space-y-1 border-b pb-2">
              <p className="font-bold text-primary uppercase">F. Spectrum of Turbulence (Cl 10.2)</p>
              <p className="italic">E = πN / (1 + 70.8N<sup>2</sup>)<sup>5/6</sup></p>
              <p>E = <strong>{result.globalParams.E.toFixed(4)}</strong></p>
            </div>
          </div>

          <div className="bg-primary/5 p-3 rounded border border-primary/20 text-center mt-2">
            <p className="font-bold text-primary uppercase mb-1">G. Integrated Gust Factor Formula (Cl 10.2)</p>
            <p className="font-mono text-[10px]">G = 1 + r · I<sub>z</sub> · √[g<sub>v</sub><sup>2</sup> · B<sub>s</sub> + (g<sub>R</sub><sup>2</sup> · S · E / β)]</p>
            <p className="text-[8px] text-muted-foreground mt-1 italic">Gust factor accounts for background (Bs) and resonant response.</p>
          </div>
        </div>
      </div>

      {/* 3. Design Wind Forces Table */}
      <div className="report-card">
        <div className="report-header">3. Integrated Floor-wise Design Forces (Cl 6.3, 10.2 & 10.3)</div>
        <Table className="border-none">
          <TableHeader className="bg-slate-100">
            <TableRow>
              <TableHead className="font-bold text-slate-800 h-10 border-r text-[9px]">Level</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Height (m)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Gust (G)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Pressure (kN/m²)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r text-[9px]">Along Fx (kN)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 text-[9px]">Across Fy (kN)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.levels.map((lvl) => (
              <TableRow key={lvl.level}>
                <TableCell className="font-medium border-r text-[9px] py-1">{lvl.level}</TableCell>
                <TableCell className="text-center border-r text-[9px] py-1">{lvl.height.toFixed(1)}</TableCell>
                <TableCell className="text-center border-r font-bold text-[9px] py-1">{lvl.G.toFixed(3)}</TableCell>
                <TableCell className="text-center border-r text-[9px] py-1">{(lvl.pz_bar * lvl.G).toFixed(3)}</TableCell>
                <TableCell className="text-center border-r font-black text-blue-700 text-[9px] py-1">{lvl.forceAlong.toFixed(2)}</TableCell>
                <TableCell className="text-center font-black text-indigo-700 text-[9px] py-1">{lvl.forceAcross.toFixed(2)}</TableCell>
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
