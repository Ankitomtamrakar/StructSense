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
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Breadth (b):</span> <strong className="text-primary">{inputs.buildingBreadth} m</strong></p>
            <p className="flex justify-between"><span>Depth (d):</span> <strong className="text-primary">{inputs.buildingDepth} m</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Basic Speed (Vb):</span> <strong className="text-primary">{inputs.basicWindSpeed} m/s</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Terrain Cat:</span> <strong className="text-primary">Category {inputs.terrainCategory}</strong></p>
            <p className="flex justify-between"><span>Struct Type:</span> <strong className="text-primary">{inputs.structureType}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Frequency (fa):</span> <strong className="text-primary">{inputs.naturalFrequency} Hz</strong></p>
            <p className="flex justify-between border-b border-slate-200 pb-1"><span>Damping (β):</span> <strong className="text-primary">{inputs.dampingRatio}</strong></p>
            <p className="flex justify-between"><span>Status:</span> <strong className="text-emerald-600 uppercase">Analyzed</strong></p>
          </div>
        </div>
      </div>

      {/* 1. Design Wind Speed Calculations */}
      <div className="report-card">
        <div className="report-header">1. Design Wind Speed (Vz) Parameters (Cl 6.3)</div>
        <div className="p-4 text-xs space-y-3">
          <div className="bg-slate-50 p-4 border border-dashed rounded-lg space-y-2">
            <p className="font-mono bg-white p-2 border rounded">Vz = Vb × k1 × k2 × k3 × k4</p>
            <div className="grid grid-cols-2 gap-4">
              <p>• k1 (Risk Coefficient) = <strong>{inputs.k1}</strong></p>
              <p>• k3 (Topography) = <strong>{inputs.k3}</strong></p>
              <p>• k4 (Importance) = <strong>{inputs.k4}</strong></p>
              <p>• k2 (Terrain/Height) = <strong>Variable (Table 2)</strong></p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Dynamic Parameters */}
      <div className="report-card">
        <div className="report-header">2. Dynamic Response Parameters (Clause 10)</div>
        <div className="p-4 text-xs">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-1">
              <p>• Integral Scale (Lh) = 100(h/10)⁰·²⁵ = <strong>{result.globalParams.L_h.toFixed(2)} m</strong></p>
              <p>• Peak Factor (gv) = <strong>{result.globalParams.gv.toFixed(2)}</strong></p>
              <p>• Structural Damping (β) = <strong>{inputs.dampingRatio}</strong></p>
            </div>
            <div className="bg-slate-50 p-4 border rounded-lg">
              <p className="font-bold underline mb-1">Gust Factor Method:</p>
              <p className="font-mono text-[9px]">G = 1 + r·gv·Iz·√(Bs + Dynamic_Part)</p>
              <p className="mt-2 text-[9px] italic text-muted-foreground leading-relaxed">Resonant response based on background factor (Bs) and spectrum density (E) per Cl 10.2.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Design Wind Forces Table */}
      <div className="report-card">
        <div className="report-header">3. Integrated Floor-wise Design Forces</div>
        <Table className="border-none">
          <TableHeader className="bg-slate-100">
            <TableRow>
              <TableHead className="font-bold text-slate-800 h-10 border-r">Level</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">Height (m)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">Mean Spd Vzd (m/s)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">Gust Factor (G)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10 border-r">Pressure pd (kN/m²)</TableHead>
              <TableHead className="font-bold text-slate-800 text-center h-10">Lateral Force (kN)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.levels.map((lvl) => (
              <TableRow key={lvl.level}>
                <TableCell className="font-medium border-r">{lvl.level}</TableCell>
                <TableCell className="text-center border-r">{lvl.height.toFixed(1)}</TableCell>
                <TableCell className="text-center border-r">{lvl.vzd.toFixed(2)}</TableCell>
                <TableCell className="text-center border-r font-bold">{lvl.G.toFixed(3)}</TableCell>
                <TableCell className="text-center border-r">{(lvl.pz_bar * lvl.G * inputs.ka).toFixed(3)}</TableCell>
                <TableCell className="text-center font-black text-blue-700">{lvl.force.toFixed(2)}</TableCell>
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
