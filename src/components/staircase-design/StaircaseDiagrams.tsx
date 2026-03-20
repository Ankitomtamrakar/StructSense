"use client"

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import { StaircaseInputs, StaircaseResult } from "@/lib/staircase-calculations";
import { ChartArea, Layout, Scissors, Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Props {
  inputs: StaircaseInputs;
  result: StaircaseResult;
}

const StaircasePlan = ({ inputs, isEnlarged = false }: { inputs: StaircaseInputs, isEnlarged?: boolean }) => {
  const a = inputs.landingBottom;
  const b = inputs.landingTop;
  const T = inputs.tread;
  const n = inputs.numTreads;
  const W = inputs.width;

  const totalL = a + (n * T) + b;
  const viewBoxW = 800;
  const viewBoxH = 180;
  const scale = 700 / totalL; 
  const offsetX = 50;
  const offsetY = 20;
  const rectH = 100;

  const a_px = a * scale;
  const b_px = b * scale;
  const T_px = T * scale;

  return (
    <div className="w-full flex flex-col items-center">
      <svg width="100%" height={isEnlarged ? "220" : "150"} viewBox={`0 0 ${viewBoxW} ${viewBoxH}`} preserveAspectRatio="xMidYMid meet">
        <rect x={offsetX} y={offsetY} width={totalL * scale} height={rectH} fill="none" stroke="#1e293b" strokeWidth="2" />
        <line x1={offsetX + a_px} y1={offsetY} x2={offsetX + a_px} y2={offsetY + rectH} stroke="#64748b" strokeWidth="2" strokeDasharray="4 2" />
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
        <line x1={offsetX + a_px + (n * T_px)} y1={offsetY} x2={offsetX + a_px + (n * T_px)} y2={offsetY + rectH} stroke="#64748b" strokeWidth="2" strokeDasharray="4 2" />
        
        {/* Width Dimension */}
        <line x1={offsetX + totalL * scale + 20} y1={offsetY} x2={offsetX + totalL * scale + 20} y2={offsetY + rectH} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + totalL * scale + 20} ${offsetY} l-4 6 h8 z`} fill="#1e293b" />
        <path d={`M${offsetX + totalL * scale + 20} ${offsetY + rectH} l-4 -6 h8 z`} fill="#1e293b" />
        <text 
          x={offsetX + totalL * scale + 40} 
          y={offsetY + rectH / 2} 
          fontSize="14" 
          fontWeight="bold" 
          fill="#1e293b"
          textAnchor="middle"
          transform={`rotate(90, ${offsetX + totalL * scale + 40}, ${offsetY + rectH / 2})`}
        >
          W = {W}
        </text>
        
        {/* Bottom Landing a */}
        <line x1={offsetX} y1={offsetY + rectH + 25} x2={offsetX + a_px} y2={offsetY + rectH + 25} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX} ${offsetY + rectH + 25} l6 -4 v8 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px} ${offsetY + rectH + 25} l-6 -4 v8 z`} fill="#1e293b" />
        <text x={offsetX + a_px / 2} y={offsetY + rectH + 45} fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">a = {a}</text>
        
        {/* Tread T */}
        <line x1={offsetX + a_px} y1={offsetY + rectH + 25} x2={offsetX + a_px + T_px} y2={offsetY + rectH + 25} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + a_px} ${offsetY + rectH + 25} l6 -4 v8 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px + T_px} ${offsetY + rectH + 25} l-6 -4 v8 z`} fill="#1e293b" />
        <text x={offsetX + a_px + T_px / 2} y={offsetY + rectH + 45} fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">T = {T}</text>
        
        {/* Top Landing b */}
        <line x1={offsetX + a_px + n * T_px} y1={offsetY + rectH + 25} x2={offsetX + totalL * scale} y2={offsetY + rectH + 25} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + a_px + n * T_px} ${offsetY + rectH + 25} l6 -4 v8 z`} fill="#1e293b" />
        <path d={`M${offsetX + totalL * scale} ${offsetY + rectH + 25} l-6 -4 v8 z`} fill="#1e293b" />
        <text x={offsetX + a_px + n * T_px + b_px / 2} y={offsetY + rectH + 45} fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">b = {b}</text>
      </svg>
    </div>
  );
};

const StaircaseSection = ({ inputs, result, isEnlarged = false }: { inputs: StaircaseInputs, result: StaircaseResult, isEnlarged?: boolean }) => {
  const R = inputs.riser;
  const T = inputs.tread;
  const n = inputs.numTreads;
  const a = inputs.landingBottom;
  const b = inputs.landingTop;
  const D = inputs.waistDepth;

  const totalL = a + (n * T) + b;
  const scale = 700 / totalL; 
  const offsetX = 50;
  const offsetY = 200;

  const a_px = a * scale;
  const b_px = b * scale;
  const T_px = T * scale;
  const R_px = R * scale;
  const D_px = D * scale;

  const angle = Math.atan(R / T) * (180 / Math.PI);
  const cosA = Math.cos(Math.atan(R / T));
  const D_vertical = D / cosA;
  const D_v_px = D_vertical * scale;
  const D_landing_px = D_px;

  let concretePath = `M ${offsetX} ${offsetY} h ${a_px}`;
  for (let i = 0; i < n; i++) {
    concretePath += ` v ${-R_px} h ${T_px}`;
  }
  concretePath += ` v ${-R_px} h ${b_px} v ${D_landing_px} h ${-b_px+T_px}`;
  concretePath += ` L ${offsetX + a_px} ${offsetY + D_v_px} h ${-a_px} z`;

  return (
    <div className="w-full flex flex-col items-center">
      <svg width="100%" height={isEnlarged ? "400" : "280"} viewBox="0 0 800 320" preserveAspectRatio="xMidYMid meet">
        <path d={concretePath} fill="#f1f5f9" stroke="#1e293b" strokeWidth="2.5" />
        <path d={`M ${offsetX + a_px} ${offsetY} L ${offsetX + a_px + n * T_px} ${offsetY - n * R_px}`} 
          fill="none" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="6 3" />
        
        {/* Riser R */}
        <line x1={offsetX + a_px - 25} y1={offsetY} x2={offsetX + a_px - 25} y2={offsetY - R_px} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + a_px - 25} ${offsetY} l-4 -6 h8 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px - 25} ${offsetY - R_px} l-4 6 h8 z`} fill="#1e293b" />
        <text x={offsetX + a_px - 35} y={offsetY - R_px / 2} fontSize="14" fontWeight="bold" textAnchor="end" fill="#1e293b">R = {R}</text>
        
        {/* Tread T */}
        <line x1={offsetX + a_px} y1={offsetY - R_px - 15} x2={offsetX + a_px + T_px} y2={offsetY - R_px - 15} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + a_px} ${offsetY - R_px - 15} l6 -4 v8 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px + T_px} ${offsetY - R_px - 15} l-6 -4 v8 z`} fill="#1e293b" />
        <text x={offsetX + a_px + T_px / 2} y={offsetY - R_px - 25} fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">T = {T}</text>
        
        {/* Waist Depth D - Positioned below the slab inclined at the same angle */}
        {(() => {
          const midX = offsetX + a_px + (n * T_px) / 2;
          const midY = (offsetY + D_v_px + 25) - (n * R_px) / 2;
          return (
            <text 
              x={midX} 
              y={midY} 
              fontSize="14" 
              fontWeight="bold" 
              fill="#2563eb"
              textAnchor="middle"
              transform={`rotate(${-angle}, ${midX}, ${midY})`}
            >
              D = {D}
            </text>
          );
        })()}

        {/* Extension Lines for Effective Span Support Centers */}
        <line 
          x1={offsetX + a_px / 2} 
          y1={offsetY} 
          x2={offsetX + a_px / 2} 
          y2={offsetY + 50} 
          stroke="#cbd5e1" 
          strokeWidth="1" 
          strokeDasharray="4 4" 
        />
        <line 
          x1={offsetX + a_px + n * T_px + b_px / 2} 
          y1={offsetY - n * R_px + D_landing_px} 
          x2={offsetX + a_px + n * T_px + b_px / 2} 
          y2={offsetY + 50} 
          stroke="#cbd5e1" 
          strokeWidth="1" 
          strokeDasharray="4 4" 
        />
        
        {/* Effective Span L */}
        <line x1={offsetX + a_px / 2} y1={offsetY + 45} x2={offsetX + a_px + n * T_px + b_px / 2} y2={offsetY + 45} stroke="#1e293b" strokeWidth="1.5" />
        <path d={`M${offsetX + a_px / 2} ${offsetY + 45} l8 -5 v10 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px + n * T_px + b_px / 2} ${offsetY + 45} l-8 -5 v10 z`} fill="#1e293b" />
        <text 
          x={offsetX + (a_px + n * T_px) / 2} 
          y={offsetY + 35} 
          fontSize="14" 
          fontWeight="black" 
          textAnchor="middle" 
          fill="#1e293b"
        >
          Eff. Span (L) = {result.geometry.effectiveSpan.toFixed(3)}m
        </text>
      </svg>
    </div>
  );
};

export const StaircaseDiagrams: React.FC<Props> = ({ inputs, result }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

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

  const DiagramsContent = ({ isEnlarged = false }: { isEnlarged?: boolean }) => (
    <div className="flex flex-col items-center">
      <div className="w-full">
        <StaircasePlan inputs={inputs} isEnlarged={isEnlarged} />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-center mt-2 mb-6">Plan View</p>
      </div>
      <div className="w-full">
        <StaircaseSection inputs={inputs} result={result} isEnlarged={isEnlarged} />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-center -mt-8 mb-4">Section View</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 no-print">
      <Dialog>
        <Card 
          className="shadow-lg border-border/60 overflow-hidden bg-white group cursor-none hover:border-primary/40 transition-all duration-300 relative"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onMouseMove={handleMouseMove}
        >
          <CardHeader className="bg-slate-50/80 border-b py-3 px-6 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <Layout className="h-4 w-4 text-primary" /> Diagrams
            </CardTitle>
            <div className="flex items-center gap-2 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-[10px] font-black uppercase tracking-wider">CLICK TO ENLARGE</span>
            </div>
          </CardHeader>
          <DialogTrigger asChild>
            <CardContent className="pt-2 pb-2 flex flex-col items-center relative overflow-hidden">
              {isHovering && (
                <div 
                  className="pointer-events-none fixed z-[9999] text-primary transition-transform duration-75 animate-in fade-in zoom-in"
                  style={{
                    left: `${mousePos.x}px`,
                    top: `${mousePos.y}px`,
                    position: 'absolute'
                  }}
                >
                  <Maximize2 className="h-6 w-6" />
                </div>
              )}
              <DiagramsContent />
            </CardContent>
          </DialogTrigger>
        </Card>

        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2 mb-4">
              <Layout className="h-4 w-4" /> Staircase Structural Detailing
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <DiagramsContent isEnlarged={true} />
          </div>
        </DialogContent>
      </Dialog>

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
    </div>
  );
};