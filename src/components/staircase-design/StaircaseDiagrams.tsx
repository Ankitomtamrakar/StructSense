"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { StaircaseInputs, StaircaseResult } from "@/lib/staircase-calculations";
import { ChartArea, Layout, MoveRight, MoveDown } from "lucide-react";

interface Props {
  inputs: StaircaseInputs;
  result: StaircaseResult;
}

const StaircasePlan = ({ inputs }: { inputs: StaircaseInputs }) => {
  const a = inputs.landingBottom;
  const b = inputs.landingTop;
  const T = inputs.tread;
  const n = inputs.numTreads;
  const W = inputs.width;

  const totalL = a + (n * T) + b;
  const viewBoxW = 500;
  const viewBoxH = 200;
  const scale = 400 / totalL;
  const offsetX = 50;
  const offsetY = 40;
  const rectH = 80;

  const a_px = a * scale;
  const b_px = b * scale;
  const T_px = T * scale;
  const W_px = rectH; // Simplified for visual

  return (
    <div className="w-full flex justify-center bg-slate-50/30 rounded-lg p-4 border border-dashed">
      <svg width="100%" height="200" viewBox={`0 0 ${viewBoxW} ${viewBoxH}`} preserveAspectRatio="xMidYMid meet">
        {/* Main boundary */}
        <rect x={offsetX} y={offsetY} width={totalL * scale} height={rectH} fill="none" stroke="black" strokeWidth="2" />
        
        {/* Bottom Landing Line */}
        <line x1={offsetX + a_px} y1={offsetY} x2={offsetX + a_px} y2={offsetY + rectH} stroke="black" strokeWidth="2" />
        
        {/* Step Lines */}
        {Array.from({ length: n }).map((_, i) => (
          <line 
            key={i} 
            x1={offsetX + a_px + (i * T_px)} 
            y1={offsetY} 
            x2={offsetX + a_px + (i * T_px)} 
            y2={offsetY + rectH} 
            stroke="black" 
            strokeWidth="1.5" 
          />
        ))}

        {/* Top Landing Line */}
        <line x1={offsetX + a_px + (n * T_px)} y1={offsetY} x2={offsetX + a_px + (n * T_px)} y2={offsetY + rectH} stroke="black" strokeWidth="2" />

        {/* Labels & Dimension Lines */}
        {/* W - Width */}
        <line x1={offsetX + totalL * scale + 10} y1={offsetY} x2={offsetX + totalL * scale + 10} y2={offsetY + rectH} stroke="black" strokeWidth="1" />
        <path d={`M${offsetX + totalL * scale + 10} ${offsetY} l-3 5 h6 z`} fill="black" />
        <path d={`M${offsetX + totalL * scale + 10} ${offsetY + rectH} l-3 -5 h6 z`} fill="black" />
        <text x={offsetX + totalL * scale + 20} y={offsetY + rectH / 2 + 5} fontSize="14" fontWeight="bold">W</text>

        {/* a - Bottom Landing */}
        <line x1={offsetX} y1={offsetY + rectH + 15} x2={offsetX + a_px} y2={offsetY + rectH + 15} stroke="black" strokeWidth="1" />
        <path d={`M${offsetX} ${offsetY + rectH + 15} l5 -3 v6 z`} fill="black" />
        <path d={`M${offsetX + a_px} ${offsetY + rectH + 15} l-5 -3 v6 z`} fill="black" />
        <text x={offsetX + a_px / 2 - 5} y={offsetY + rectH + 30} fontSize="14" fontWeight="bold">a</text>

        {/* T - Tread */}
        <line x1={offsetX + a_px} y1={offsetY + rectH + 15} x2={offsetX + a_px + T_px} y2={offsetY + rectH + 15} stroke="black" strokeWidth="1" />
        <path d={`M${offsetX + a_px} ${offsetY + rectH + 15} l5 -3 v6 z`} fill="black" />
        <path d={`M${offsetX + a_px + T_px} ${offsetY + rectH + 15} l-5 -3 v6 z`} fill="black" />
        <text x={offsetX + a_px + T_px / 2 - 5} y={offsetY + rectH + 30} fontSize="14" fontWeight="bold">T</text>

        {/* b - Top Landing */}
        <line x1={offsetX + a_px + n * T_px} y1={offsetY + rectH + 15} x2={offsetX + totalL * scale} y2={offsetY + rectH + 15} stroke="black" strokeWidth="1" />
        <path d={`M${offsetX + a_px + n * T_px} ${offsetY + rectH + 15} l5 -3 v6 z`} fill="black" />
        <path d={`M${offsetX + totalL * scale} ${offsetY + rectH + 15} l-5 -3 v6 z`} fill="black" />
        <text x={offsetX + a_px + n * T_px + b_px / 2 - 5} y={offsetY + rectH + 30} fontSize="14" fontWeight="bold">b</text>
      </svg>
    </div>
  );
};

const StaircaseSection = ({ inputs }: { inputs: StaircaseInputs }) => {
  const R = inputs.riser;
  const T = inputs.tread;
  const n = inputs.numTreads;
  const a = inputs.landingBottom;
  const b = inputs.landingTop;
  const D = inputs.waistDepth;

  const totalL = a + (n * T) + b;
  const totalH = (n + 1) * R;
  
  const scale = 350 / totalL;
  const offsetX = 50;
  const offsetY = 180;

  const a_px = a * scale;
  const b_px = b * scale;
  const T_px = T * scale;
  const R_px = R * scale;
  const D_px = D * scale;

  // Paths
  let stepsPath = `M ${offsetX} ${offsetY} h ${a_px}`;
  for (let i = 0; i < n; i++) {
    stepsPath += ` v ${-R_px} h ${T_px}`;
  }
  stepsPath += ` v ${-R_px} h ${b_px} v ${D_px} h ${-b_px + 20}`;
  
  // Simplified waist slab path
  const angle = Math.atan(R / T);
  const cosA = Math.cos(angle);
  const waistOffset = D_px / cosA;
  
  const waistPath = `L ${offsetX + a_px} ${offsetY + D_px} h ${-a_px} z`;

  return (
    <div className="w-full flex justify-center bg-slate-50/30 rounded-lg p-4 border border-dashed">
      <svg width="100%" height="220" viewBox="0 0 500 250" preserveAspectRatio="xMidYMid meet">
        {/* Draw the staircase boundary */}
        <path d={stepsPath + ` L ${offsetX + a_px} ${offsetY + D_px} h ${-a_px} Z`} fill="none" stroke="black" strokeWidth="2" />
        
        {/* Reinforcement Line approximation */}
        <path d={`M ${offsetX + 5} ${offsetY + D_px - 5} h ${a_px} L ${offsetX + a_px + n * T_px} ${offsetY - (n-1)*R_px + 5} h ${b_px - 10}`} 
          fill="none" stroke="#2563eb" strokeWidth="1" strokeDasharray="4 2" />

        {/* Labels */}
        {/* R - Riser */}
        <line x1={offsetX + a_px - 15} y1={offsetY} x2={offsetX + a_px - 15} y2={offsetY - R_px} stroke="black" strokeWidth="1" />
        <path d={`M${offsetX + a_px - 15} ${offsetY} l-3 -5 h6 z`} fill="black" />
        <path d={`M${offsetX + a_px - 15} ${offsetY - R_px} l-3 5 h6 z`} fill="black" />
        <text x={offsetX + a_px - 35} y={offsetY - R_px / 2 + 5} fontSize="12" fontWeight="bold">R</text>

        {/* T - Tread */}
        <line x1={offsetX + a_px} y1={offsetY - R_px - 10} x2={offsetX + a_px + T_px} y2={offsetY - R_px - 10} stroke="black" strokeWidth="1" />
        <path d={`M${offsetX + a_px} ${offsetY - R_px - 10} l5 -3 v6 z`} fill="black" />
        <path d={`M${offsetX + a_px + T_px} ${offsetY - R_px - 10} l-5 -3 v6 z`} fill="black" />
        <text x={offsetX + a_px + T_px / 2 - 5} y={offsetY - R_px - 20} fontSize="12" fontWeight="bold">T</text>

        {/* a - Bottom Landing */}
        <line x1={offsetX} y1={offsetY + D_px + 15} x2={offsetX + a_px} y2={offsetY + D_px + 15} stroke="black" strokeWidth="1" />
        <path d={`M${offsetX} ${offsetY + D_px + 15} l5 -3 v6 z`} fill="black" />
        <path d={`M${offsetX + a_px} ${offsetY + D_px + 15} l-5 -3 v6 z`} fill="black" />
        <text x={offsetX + a_px / 2 - 5} y={offsetY + D_px + 35} fontSize="12" fontWeight="bold">a</text>

        {/* b - Top Landing */}
        <line x1={offsetX + a_px + n * T_px} y1={offsetY - n * R_px + D_px + 15} x2={offsetX + totalL * scale} y2={offsetY - n * R_px + D_px + 15} stroke="black" strokeWidth="1" />
        <path d={`M${offsetX + a_px + n * T_px} ${offsetY - n * R_px + D_px + 15} l5 -3 v6 z`} fill="black" />
        <path d={`M${offsetX + totalL * scale} ${offsetY - n * R_px + D_px + 15} l-5 -3 v6 z`} fill="black" />
        <text x={offsetX + a_px + n * T_px + b_px / 2 - 5} y={offsetY - n * R_px + D_px + 35} fontSize="12" fontWeight="bold">b</text>
      </svg>
    </div>
  );
};

export const StaircaseDiagrams: React.FC<Props> = ({ inputs, result }) => {
  const L = result.geometry.effectiveSpan;
  const wu = result.loads.factoredLoad;
  const points = 20;

  const data = Array.from({ length: points + 1 }, (_, i) => {
    const x = (i / points) * L;
    const bmd = (wu * x / 2) * (L - x);
    const sfd = (wu * L / 2) - (wu * x);
    return { x: x.toFixed(2), bmd: parseFloat(bmd.toFixed(2)), sfd: parseFloat(sfd.toFixed(2)) };
  });

  return (
    <div className="space-y-6 no-print">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* BMD Chart */}
        <Card className="shadow-lg border-border/60 overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b py-3">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <ChartArea className="h-3.5 w-3.5 text-blue-600" /> Bending Moment (kNm)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[250px] pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorBmdStair" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="x" tick={{fontSize: 9}} label={{ value: 'Span (m)', position: 'insideBottom', offset: -5, fontSize: 10, fontWeight: 'bold' }} />
                <YAxis tick={{fontSize: 9}} />
                <Area type="monotone" dataKey="bmd" stroke="#2563eb" fill="url(#colorBmdStair)" fillOpacity={1} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Plan View Diagram */}
        <Card className="shadow-lg border-border/60 overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b py-3">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <Layout className="h-3.5 w-3.5 text-emerald-600" /> Staircase Plan View
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 flex items-center justify-center">
            <StaircasePlan inputs={inputs} />
          </CardContent>
        </Card>
      </div>

      {/* Section View Diagram (Full Width) */}
      <Card className="shadow-lg border-border/60 overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b py-3">
          <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <Layout className="h-3.5 w-3.5 text-amber-600" /> Staircase Section View
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 flex items-center justify-center">
          <StaircaseSection inputs={inputs} />
        </CardContent>
      </Card>
    </div>
  );
};