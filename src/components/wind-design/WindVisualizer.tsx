"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { WindInputs, WindResult } from "@/lib/wind-calculations";
import { Layout, Info } from "lucide-react";

interface Props {
  inputs: WindInputs;
  result: WindResult | null;
}

export const WindVisualizer: React.FC<Props> = ({ inputs, result }) => {
  const { buildingHeight: h, buildingBreadth: b, buildingDepth: d } = inputs;
  
  // Check if primary geometry inputs are provided
  const hasInputs = h > 0 && b > 0 && d > 0;

  const maxDim = Math.max(h, b, d) || 1;
  const scale = 250 / maxDim;

  const h_px = h * scale;
  const b_px = b * scale;
  const d_px = d * scale;

  return (
    <Card className="shadow-lg border-border/60 overflow-hidden bg-white/60 backdrop-blur-[10px] h-full flex flex-col">
      <CardHeader className="bg-slate-50/80 border-b py-3 px-6">
        <CardTitle className="text-[10px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
          <Layout className="h-4 w-4 text-primary" /> Building Profile & Wind Orientation
        </CardTitle>
      </CardHeader>
      <CardContent className="p-8 flex flex-col md:flex-row items-center justify-around gap-12 flex-1">
        {!hasInputs ? (
          <div className="flex flex-col items-center justify-center w-full h-full text-center space-y-3 py-10">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <Info className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Visualization Pending</p>
              <p className="text-xs text-slate-500 font-medium">Please provide Height, Breadth, and Depth inputs to view the building profile.</p>
            </div>
          </div>
        ) : (
          <>
            {/* Elevation View */}
            <div className="flex flex-col items-center gap-4">
              <span className="text-[9px] font-bold text-muted-foreground uppercase">Elevation View</span>
              <svg width={Math.max(b_px + 60, 100)} height={h_px + 80} viewBox={`0 0 ${b_px + 60} ${h_px + 80}`}>
                {/* Ground */}
                <line x1="10" y1={h_px + 40} x2={b_px + 50} y2={h_px + 40} stroke="#cbd5e1" strokeWidth="2" />
                {/* Building */}
                <rect x="30" y="40" width={b_px} height={h_px} fill="#3b82f620" stroke="#2563eb" strokeWidth="2" rx="2" />
                {/* Wind Arrows */}
                {[0.2, 0.5, 0.8].map((p, i) => (
                  <g key={i}>
                    <line x1="0" y1={40 + h_px * p} x2={25} y2={40 + h_px * p} stroke="#2563eb" strokeWidth="1.5" markerEnd="url(#arrowhead)" />
                  </g>
                ))}
                <defs>
                  <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L5,3 Z" fill="#2563eb" />
                  </marker>
                </defs>
                <text x={30 + b_px / 2} y={h_px + 60} fontSize="10" fontWeight="bold" textAnchor="middle" fill="#64748b">X = {b}m</text>
                <text x="20" y={40 + h_px / 2} fontSize="10" fontWeight="bold" textAnchor="middle" fill="#64748b" transform={`rotate(-90, 20, ${40 + h_px / 2})`}>H = {h}m</text>
              </svg>
            </div>

            {/* Plan View */}
            <div className="flex flex-col items-center gap-4">
              <span className="text-[9px] font-bold text-muted-foreground uppercase">Plan View (Top)</span>
              <svg width={d_px + 100} height={b_px + 60} viewBox={`0 0 ${d_px + 100} ${b_px + 60}`}>
                <rect x="50" y="30" width={d_px} height={b_px} fill="#10b98120" stroke="#059669" strokeWidth="2" rx="2" />
                <line x1="0" y1={30 + b_px / 2} x2="40" y2={30 + b_px / 2} stroke="#2563eb" strokeWidth="2" markerEnd="url(#arrowhead)" />
                <text x="20" y={20 + b_px / 2} fontSize="9" fontWeight="black" fill="#2563eb" textAnchor="middle">WIND</text>
                <text x={50 + d_px / 2} y={50 + b_px} fontSize="10" fontWeight="bold" textAnchor="middle" fill="#64748b">Y Dimension = {d}m</text>
                <text x="40" y={30 + b_px / 2} fontSize="10" fontWeight="bold" textAnchor="middle" fill="#64748b" transform={`rotate(-90, 40, ${30 + b_px / 2})`}>X = {b}m</text>
              </svg>
            </div>

            <div className="bg-slate-50/50 backdrop-blur-sm p-6 rounded-2xl border border-dashed border-slate-200 max-w-[200px] space-y-4">
              <div className="space-y-1">
                <p className="text-[9px] font-bold text-slate-400 uppercase">Aspect Ratio</p>
                <p className="text-sm font-black text-slate-700">{result?.globalParams?.heightRatio?.toFixed(2) || "0.00"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[9px] font-bold text-slate-400 uppercase">Integral Scale</p>
                <p className="text-sm font-black text-slate-700">{result?.globalParams?.L_h?.toFixed(1) || "0.0"} m</p>
              </div>
              <p className="text-[8px] italic text-muted-foreground leading-tight">Visual aid for wind direction transverse to Dimension 'X'.</p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
