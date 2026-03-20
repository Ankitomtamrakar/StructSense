"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import { StaircaseInputs, StaircaseResult } from "@/lib/staircase-calculations";
import { ChartArea, Layout, Scissors, Ruler, MoveRight, MoveDown } from "lucide-react";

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
  const viewBoxW = 800;
  const viewBoxH = 250;
  const scale = 600 / totalL;
  const offsetX = 100;
  const offsetY = 50;
  const rectH = 120;

  const a_px = a * scale;
  const b_px = b * scale;
  const T_px = T * scale;

  return (
    <div className="w-full flex justify-center bg-slate-50/50 rounded-lg p-6 border border-dashed border-slate-200">
      <svg width="100%" height="250" viewBox={`0 0 ${viewBoxW} ${viewBoxH}`} preserveAspectRatio="xMidYMid meet">
        {/* Main boundary */}
        <rect x={offsetX} y={offsetY} width={totalL * scale} height={rectH} fill="white" stroke="#1e293b" strokeWidth="2" />
        
        {/* Bottom Landing Line */}
        <line x1={offsetX + a_px} y1={offsetY} x2={offsetX + a_px} y2={offsetY + rectH} stroke="#64748b" strokeWidth="2" strokeDasharray="4 2" />
        
        {/* Step Lines */}
        {Array.from({ length: n }).map((_, i) => (
          <line 
            key={i} 
            x1={offsetX + a_px + (i * T_px)} 
            y1={offsetY} 
            x2={offsetX + a_px + (i * T_px)} 
            y2={offsetY + rectH} 
            stroke="#1e293b" 
            strokeWidth="1.5" 
          />
        ))}

        {/* Top Landing Line */}
        <line x1={offsetX + a_px + (n * T_px)} y1={offsetY} x2={offsetX + a_px + (n * T_px)} y2={offsetY + rectH} stroke="#64748b" strokeWidth="2" strokeDasharray="4 2" />

        {/* Dimension Lines */}
        {/* W - Width */}
        <line x1={offsetX + totalL * scale + 20} y1={offsetY} x2={offsetX + totalL * scale + 20} y2={offsetY + rectH} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + totalL * scale + 20} ${offsetY} l-4 6 h8 z`} fill="#1e293b" />
        <path d={`M${offsetX + totalL * scale + 20} ${offsetY + rectH} l-4 -6 h8 z`} fill="#1e293b" />
        <text x={offsetX + totalL * scale + 35} y={offsetY + rectH / 2 + 5} fontSize="14" fontWeight="bold" fill="#1e293b">W = {W} mm</text>

        {/* Bottom Landing Length (a) */}
        <line x1={offsetX} y1={offsetY + rectH + 25} x2={offsetX + a_px} y2={offsetY + rectH + 25} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX} ${offsetY + rectH + 25} l6 -4 v8 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px} ${offsetY + rectH + 25} l-6 -4 v8 z`} fill="#1e293b" />
        <text x={offsetX + a_px / 2 - 15} y={offsetY + rectH + 45} fontSize="14" fontWeight="bold" fill="#1e293b">a = {a}</text>

        {/* Tread (T) */}
        <line x1={offsetX + a_px} y1={offsetY + rectH + 25} x2={offsetX + a_px + T_px} y2={offsetY + rectH + 25} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + a_px} ${offsetY + rectH + 25} l6 -4 v8 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px + T_px} ${offsetY + rectH + 25} l-6 -4 v8 z`} fill="#1e293b" />
        <text x={offsetX + a_px + T_px / 2 - 15} y={offsetY + rectH + 45} fontSize="14" fontWeight="bold" fill="#1e293b">T = {T}</text>

        {/* Top Landing (b) */}
        <line x1={offsetX + a_px + n * T_px} y1={offsetY + rectH + 25} x2={offsetX + totalL * scale} y2={offsetY + rectH + 25} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + a_px + n * T_px} ${offsetY + rectH + 25} l6 -4 v8 z`} fill="#1e293b" />
        <path d={`M${offsetX + totalL * scale} ${offsetY + rectH + 25} l-6 -4 v8 z`} fill="#1e293b" />
        <text x={offsetX + a_px + n * T_px + b_px / 2 - 15} y={offsetY + rectH + 45} fontSize="14" fontWeight="bold" fill="#1e293b">b = {b}</text>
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
  const scale = 550 / totalL;
  const offsetX = 100;
  const offsetY = 250;

  const a_px = a * scale;
  const b_px = b * scale;
  const T_px = T * scale;
  const R_px = R * scale;
  const D_px = D * scale;

  // Geometry for constant waist depth D
  const angle = Math.atan(R / T);
  const cosA = Math.cos(angle);
  const D_vertical = D / cosA;
  const D_v_px = D_vertical * scale;
  const D_landing_px = D_px;

  // Paths
  let concretePath = `M ${offsetX} ${offsetY} h ${a_px}`;
  for (let i = 0; i < n; i++) {
    concretePath += ` v ${-R_px} h ${T_px}`;
  }
  concretePath += ` v ${-R_px} h ${b_px} v ${D_landing_px} h ${-b_px}`;
  
  // Inclined bottom face junction calculation for constant depth
  const topX = offsetX + a_px + n * T_px;
  const topY = offsetY - (n + 1) * R_px + D_landing_px;
  
  concretePath += ` L ${offsetX + a_px} ${offsetY + D_v_px} h ${-a_px} z`;

  return (
    <div className="w-full flex justify-center bg-slate-50/50 rounded-lg p-6 border border-dashed border-slate-200">
      <svg width="100%" height="350" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid meet">
        {/* Concrete Fill */}
        <path d={concretePath} fill="#f1f5f9" stroke="#1e293b" strokeWidth="2.5" />
        
        {/* Nosing Line (Blue Dashed) */}
        <path d={`M ${offsetX + a_px} ${offsetY} L ${offsetX + a_px + n * T_px} ${offsetY - n * R_px}`} 
          fill="none" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="6 3" />

        {/* Dimension Annotations */}
        {/* R - Riser */}
        <line x1={offsetX + a_px - 25} y1={offsetY} x2={offsetX + a_px - 25} y2={offsetY - R_px} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + a_px - 25} ${offsetY} l-4 -6 h8 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px - 25} ${offsetY - R_px} l-4 6 h8 z`} fill="#1e293b" />
        <text x={offsetX + a_px - 55} y={offsetY - R_px / 2 + 5} fontSize="14" fontWeight="bold" fill="#1e293b">R</text>

        {/* T - Tread */}
        <line x1={offsetX + a_px} y1={offsetY - R_px - 15} x2={offsetX + a_px + T_px} y2={offsetY - R_px - 15} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + a_px} ${offsetY - R_px - 15} l6 -4 v8 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px + T_px} ${offsetY - R_px - 15} l-6 -4 v8 z`} fill="#1e293b" />
        <text x={offsetX + a_px + T_px / 2 - 10} y={offsetY - R_px - 25} fontSize="14" fontWeight="bold" fill="#1e293b">T</text>

        {/* D - Waist Depth */}
        <line x1={offsetX + a_px + 20} y1={offsetY + D_v_px - 5} x2={offsetX + a_px + 20 + D_px * Math.sin(angle)} y2={offsetY + D_v_px - 5 - D_px * Math.cos(angle)} stroke="#2563eb" strokeWidth="1" />
        <text x={offsetX + a_px + 40} y={offsetY + D_v_px + 10} fontSize="14" fontWeight="bold" fill="#2563eb">D = {D}</text>

        {/* Effective Span L (Center to Center) */}
        <line x1={offsetX + a_px / 2} y1={offsetY + 80} x2={offsetX + a_px + n * T_px + b_px / 2} y2={offsetY + 80} stroke="#1e293b" strokeWidth="1.5" />
        <path d={`M${offsetX + a_px / 2} ${offsetY + 80} l8 -5 v10 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px + n * T_px + b_px / 2} ${offsetY + 80} l-8 -5 v10 z`} fill="#1e293b" />
        <text x={offsetX + (a_px + n * T_px) / 2} y={offsetY + 105} fontSize="14" fontWeight="black" textAnchor="middle" fill="#1e293b">EFFECTIVE SPAN (L)</text>
      </svg>
    </div>
  );
};

export const StaircaseDiagrams: React.FC<Props> = ({ inputs, result }) => {
  const L = result.geometry.effectiveSpan;
  const wu = result.loads.factoredLoad;
  const points = 40;

  const data = Array.from({ length: points + 1 }, (_, i) => {
    const x = (i / points) * L;
    const bmd = (wu * x / 2) * (L - x);
    const sfd = (wu * L / 2) - (wu * x);
    return { 
      x: x.toFixed(2), 
      bmd: parseFloat(bmd.toFixed(2)), 
      sfd: parseFloat(sfd.toFixed(2)) 
    };
  });

  return (
    <div className="space-y-8 no-print pb-10">
      {/* Bending Moment Diagram - Full Width */}
      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b py-4 px-6">
          <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <ChartArea className="h-4 w-4 text-blue-600" /> Bending Moment Diagram (kNm)
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] pt-8 px-6">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
              <defs>
                <linearGradient id="colorBmdStair" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="x" 
                tick={{fontSize: 10, fontWeight: 700}} 
                label={{ value: 'Span Position (m)', position: 'insideBottom', offset: -10, fontSize: 11, fontWeight: 800, fill: '#64748b' }} 
              />
              <YAxis tick={{fontSize: 10, fontWeight: 700}} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }}
                labelStyle={{ fontWeight: 800 }}
              />
              <Area type="monotone" dataKey="bmd" stroke="#2563eb" fill="url(#colorBmdStair)" fillOpacity={1} strokeWidth={3} name="Moment (kNm)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Shear Force Diagram - Full Width */}
      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b py-4 px-6">
          <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <Scissors className="h-4 w-4 text-purple-600" /> Shear Force Diagram (kN)
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] pt-8 px-6">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
              <defs>
                <linearGradient id="colorSfdStair" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9333ea" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#9333ea" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="x" 
                tick={{fontSize: 10, fontWeight: 700}} 
                label={{ value: 'Span Position (m)', position: 'insideBottom', offset: -10, fontSize: 11, fontWeight: 800, fill: '#64748b' }} 
              />
              <YAxis tick={{fontSize: 10, fontWeight: 700}} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }}
                labelStyle={{ fontWeight: 800 }}
              />
              <Area type="monotone" dataKey="sfd" stroke="#9333ea" fill="url(#colorSfdStair)" fillOpacity={1} strokeWidth={3} name="Shear (kN)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Plan View - Full Width */}
      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b py-4 px-6">
          <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <Layout className="h-4 w-4 text-emerald-600" /> Staircase Plan View
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-8 flex items-center justify-center min-h-[300px]">
          <StaircasePlan inputs={inputs} />
        </CardContent>
      </Card>

      {/* Section View - Full Width */}
      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b py-4 px-6">
          <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <Ruler className="h-4 w-4 text-amber-600" /> Staircase Section View
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-8 flex items-center justify-center min-h-[400px]">
          <StaircaseSection inputs={inputs} />
        </CardContent>
      </Card>
    </div>
  );
};