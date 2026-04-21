"use client"

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { StaircaseInputs, StaircaseResult } from "@/lib/staircase-calculations";
import { Layout, Maximize2, Activity } from "lucide-react";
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
  isPrint?: boolean;
}

const StaircasePlan = ({ inputs, isEnlarged = false, isPrint = false }: { inputs: StaircaseInputs, isEnlarged?: boolean, isPrint?: boolean }) => {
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
      <svg width={isPrint ? "650" : "100%"} height={isEnlarged ? "220" : isPrint ? "150" : "150"} viewBox={`0 0 ${viewBoxW} ${viewBoxH}`} preserveAspectRatio="xMidYMid meet">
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
        
        <line x1={offsetX} y1={offsetY + rectH + 25} x2={offsetX + a_px} y2={offsetY + rectH + 25} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX} ${offsetY + rectH + 25} l6 -4 v8 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px} ${offsetY + rectH + 25} l-6 -4 v8 z`} fill="#1e293b" />
        <text x={offsetX + a_px / 2} y={offsetY + rectH + 45} fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">a = {a}</text>
        
        <line x1={offsetX + a_px} y1={offsetY + rectH + 25} x2={offsetX + a_px + T_px} y2={offsetY + rectH + 25} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + a_px} ${offsetY + rectH + 25} l6 -4 v8 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px + T_px} ${offsetY + rectH + 25} l-6 -4 v8 z`} fill="#1e293b" />
        <text x={offsetX + a_px + T_px / 2} y={offsetY + rectH + 45} fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">T = {T}</text>
        
        <line x1={offsetX + a_px + n * T_px} y1={offsetY + rectH + 25} x2={offsetX + totalL * scale} y2={offsetY + rectH + 25} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + a_px + n * T_px} ${offsetY + rectH + 25} l6 -4 v8 z`} fill="#1e293b" />
        <path d={`M${offsetX + totalL * scale} ${offsetY + rectH + 25} l-6 -4 v8 z`} fill="#1e293b" />
        <text x={offsetX + a_px + n * T_px + b_px / 2} y={offsetY + rectH + 45} fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">b = {b}</text>
      </svg>
    </div>
  );
};

const StaircaseSection = ({ inputs, result, isEnlarged = false, isPrint = false }: { inputs: StaircaseInputs, result: StaircaseResult, isEnlarged?: boolean, isPrint?: boolean }) => {
  const R = inputs.riser;
  const T = inputs.tread;
  const n = inputs.numTreads;
  const a = inputs.landingBottom;
  const b = inputs.landingTop;
  const D = inputs.waistDepth;

  const totalL = a + (n * T) + b;
  const scale = 700 / totalL; 
  const offsetX = 50;
  const offsetY = 280; 

  const a_px = a * scale;
  const b_px = b * scale;
  const T_px = T * scale;
  const R_px = R * scale;
  const D_px = D * scale;

  const thetaRad = Math.atan(R / T);
  const thetaDeg = (thetaRad * 180) / Math.PI;
  const cosA = Math.cos(thetaRad);
  const D_vertical = D / cosA;
  const D_v_px = D_vertical * scale;

  let concretePath = `M ${offsetX} ${offsetY} h ${a_px}`;
  for (let i = 0; i < n; i++) {
    concretePath += ` v ${-R_px} h ${T_px}`;
  }
  concretePath += ` v ${-R_px} h ${b_px} v ${D_px} h ${-b_px+T_px}`;
  concretePath += ` L ${offsetX + a_px} ${offsetY + D_v_px} h ${-a_px} z`;

  const midX = offsetX + a_px + (n * T_px) / 2;
  const midY = offsetY - (n * R_px) / 2;
  const dLabelY = midY + D_v_px + 25;

  const effX1 = offsetX + (Math.min(a / 2, 1000)) * scale;
  const effX2 = offsetX + (a + n * T + Math.min(b / 2, 1000)) * scale;
  const effMidX = (effX1 + effX2) / 2;

  return (
    <div className="w-full flex flex-col items-center">
      <svg width={isPrint ? "650" : "100%"} height={isEnlarged ? "350" : "300"} viewBox="0 0 800 350" preserveAspectRatio="xMidYMid meet">
        <path d={concretePath} fill="#f1f5f9" stroke="#1e293b" strokeWidth="2.5" />
        <path d={`M ${offsetX + a_px} ${offsetY} L ${offsetX + a_px + n * T_px} ${offsetY - n * R_px}`} 
          fill="none" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="6 3" />
        
        <line x1={offsetX + a_px - 25} y1={offsetY} x2={offsetX + a_px - 25} y2={offsetY - R_px} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + a_px - 25} ${offsetY} l-4 -6 h8 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px - 25} ${offsetY - R_px} l-4 6 h8 z`} fill="#1e293b" />
        <text x={offsetX + a_px - 35} y={offsetY - R_px / 2} fontSize="14" fontWeight="bold" textAnchor="end" fill="#1e293b">R = {R}</text>
        
        <line x1={offsetX + a_px} y1={offsetY - R_px - 15} x2={offsetX + a_px + T_px} y2={offsetY - R_px - 15} stroke="#1e293b" strokeWidth="1" />
        <path d={`M${offsetX + a_px} ${offsetY - R_px - 15} l6 -4 v8 z`} fill="#1e293b" />
        <path d={`M${offsetX + a_px + T_px} ${offsetY - R_px - 15} l-6 -4 v8 z`} fill="#1e293b" />
        <text x={offsetX + a_px + T_px / 2} y={offsetY - R_px - 25} fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">T = {T}</text>
        
        <text 
          x={midX} 
          y={dLabelY} 
          fontSize="14" 
          fontWeight="bold" 
          textAnchor="middle" 
          fill="#2563eb"
          transform={`rotate(${-thetaDeg}, ${midX}, ${dLabelY})`}
        >
          D = {D}
        </text>
        
        <line x1={effX1} y1={offsetY + 45} x2={effX2} y2={offsetY + 45} stroke="#1e293b" strokeWidth="1.5" />
        <path d={`M${effX1} ${offsetY + 45} l8 -5 v10 z`} fill="#1e293b" />
        <path d={`M${effX2} ${offsetY + 45} l-8 -5 v10 z`} fill="#1e293b" />
        <text x={effMidX} y={offsetY + 35} fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">
          Effective Span L = {result.geometry.effectiveSpan.toFixed(3)} m
        </text>

        <line x1={effX1} y1={offsetY + 10} x2={effX1} y2={offsetY + 60} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 2" />
        <line x1={effX2} y1={offsetY - n * R_px + 10} x2={effX2} y2={offsetY + 60} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 2" />
      </svg>
    </div>
  );
};

const LoadingDiagram = ({ inputs, result, isEnlarged = false, isPrint = false }: { inputs: StaircaseInputs, result: StaircaseResult, isEnlarged?: boolean, isPrint?: boolean }) => {
  const a = inputs.landingBottom;
  const b = inputs.landingTop;
  const T = inputs.tread;
  const n = inputs.numTreads;
  const L = result.geometry.effectiveSpan;
  
  const totalL = a + (n * T) + b;
  const scale = 700 / totalL; 
  const offsetX = 50;

  const X_eff_offset = Math.min(a / 2, 1000);
  const Y_eff_offset = Math.min(b / 2, 1000);
  
  const startX = offsetX + X_eff_offset * scale;
  const endX = offsetX + (a + n * T + Y_eff_offset) * scale;
  const effW_px = endX - startX;

  const w_bottom = 1.5 * result.loadDetails.bottomLanding.total;
  const w_going = 1.5 * result.loadDetails.going.total;
  const w_top = 1.5 * result.loadDetails.topLanding.total;
  const maxW = Math.max(w_bottom, w_going, w_top);
  const loadScale = 40 / maxW;

  const seg1W = (a - X_eff_offset) * scale;
  const seg2W = (n * T) * scale;
  const seg3W = (Y_eff_offset) * scale;

  const baselineY = 60;

  return (
    <div className="w-full flex flex-col items-center">
      <svg width={isPrint ? "650" : "100%"} height={isEnlarged ? "110" : "100"} viewBox="0 0 800 100" preserveAspectRatio="xMidYMid meet">
        <line x1={startX} y1={baselineY} x2={endX} y2={baselineY} stroke="#1e293b" strokeWidth="2" />
        
        <rect x={startX} y={baselineY - w_bottom * loadScale} width={seg1W} height={w_bottom * loadScale} fill="#fbbf24" fillOpacity="0.2" stroke="#d97706" strokeWidth="1" />
        <rect x={startX + seg1W} y={baselineY - w_going * loadScale} width={seg2W} height={w_going * loadScale} fill="#fbbf24" fillOpacity="0.2" stroke="#d97706" strokeWidth="1" />
        <rect x={startX + seg1W + seg2W} y={baselineY - w_top * loadScale} width={seg3W} height={w_top * loadScale} fill="#fbbf24" fillOpacity="0.2" stroke="#d97706" strokeWidth="1" />

        <text x={startX + seg1W/2} y={baselineY - w_bottom * loadScale - 5} fontSize="9" fontWeight="bold" textAnchor="middle" fill="#d97706">{w_bottom.toFixed(1)}</text>
        <text x={startX + seg1W + seg2W/2} y={baselineY - w_going * loadScale - 5} fontSize="9" fontWeight="bold" textAnchor="middle" fill="#d97706">{w_going.toFixed(1)}</text>
        <text x={startX + seg1W + seg2W + seg3W/2} y={baselineY - w_top * loadScale - 5} fontSize="9" fontWeight="bold" textAnchor="middle" fill="#d97706">{w_top.toFixed(1)}</text>
        
        {[0, 0.25, 0.5, 0.75, 1].map((pos, idx) => {
          const xPos = startX + pos * effW_px;
          return (
            <g key={idx}>
              <line x1={xPos} y1={baselineY - 5} x2={xPos} y2={baselineY + 5} stroke="#1e293b" strokeWidth="1" />
              <text x={xPos} y={baselineY + 18} fontSize="9" fontWeight="bold" textAnchor="middle" fill="#64748b">{(pos * L).toFixed(2)}m</text>
            </g>
          )
        })}
        
        <line x1={startX} y1={0} x2={startX} y2={100} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 2" />
        <line x1={endX} y1={0} x2={endX} y2={100} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 2" />
      </svg>
    </div>
  );
};

const AnalysisDiagram = ({ result, type, isEnlarged = false, inputs, isPrint = false }: { result: StaircaseResult, type: 'BMD' | 'SFD', isEnlarged?: boolean, inputs: StaircaseInputs, isPrint?: boolean }) => {
  const L = result.geometry.effectiveSpan;
  const a = inputs.landingBottom;
  const T = inputs.tread;
  const n = inputs.numTreads;
  const b = inputs.landingTop;
  const G = (n * T) / 1000;

  const X = Math.min(a / 2, 1000) / 1000;
  const Y = Math.min(b / 2, 1000) / 1000;

  const w1 = 1.5 * result.loadDetails.bottomLanding.total;
  const w2 = 1.5 * result.loadDetails.going.total;
  const w3 = 1.5 * result.loadDetails.topLanding.total;

  const totalLoad = (w1 * X) + (w2 * G) + (w3 * Y);
  const RB = ((w1 * X * X / 2) + (w2 * G * (X + G / 2)) + (w3 * Y * (X + G + Y / 2))) / L;
  const RA = totalLoad - RB;

  const getAnalysisValues = (x: number) => {
    if (x <= X) {
      return {
        v: RA - (w1 * x),
        m: (RA * x) - (w1 * x * x / 2)
      };
    } else if (x <= X + G) {
      return {
        v: RA - (w1 * X) - (w2 * (x - X)),
        m: (RA * x) - (w1 * X * (x - X / 2)) - (w2 * Math.pow(x - X, 2) / 2)
      };
    } else {
      const x3 = Math.max(0, x - (X + G));
      return {
        v: RA - (w1 * X) - (w2 * G) - (w3 * x3),
        m: (RA * x) - (w1 * X * (x - X / 2)) - (w2 * G * (x - (X + G / 2))) - (w3 * x3 * x3 / 2)
      };
    }
  };

  const totalL_total = a + (n * T) + b;
  const scale = 700 / totalL_total;
  const offsetX = 50;
  const startX = offsetX + X * 1000 * scale;
  const endX = offsetX + (a + n * T + Y * 1000) * scale;
  const effW_px = endX - startX;

  const points = 100;
  const baselineY = type === 'BMD' ? 100 : 60;
  const height = type === 'BMD' ? 120 : 100;
  
  let peakV = Math.max(Math.abs(RA), Math.abs(RB));
  let peakM = 0;
  let maxPos = 0;
  for (let i = 0; i <= points; i++) {
    const x = (i/points) * L;
    const { m } = getAnalysisValues(x);
    if (m > peakM) {
      peakM = m;
      maxPos = x;
    }
  }
  
  const maxVal = type === 'BMD' ? peakM : peakV;
  const dataScale = (type === 'BMD' ? 80 : 40) / (maxVal || 1);

  let pathData = `M ${startX} ${baselineY}`;
  for (let i = 0; i <= points; i++) {
    const x = (i / points) * L;
    const { v, m } = getAnalysisValues(x);
    const val = type === 'BMD' ? m : v;
    const px_x = startX + (i / points) * effW_px;
    const px_y = baselineY - (val * dataScale);
    pathData += ` L ${px_x} ${px_y}`;
  }
  pathData += ` L ${endX} ${baselineY} Z`;

  return (
    <div className="w-full flex flex-col items-center">
      <svg width={isPrint ? "650" : "100%"} height={isEnlarged ? "150" : "130"} viewBox={`0 0 800 ${height + 20}`} preserveAspectRatio="xMidYMid meet">
        <line x1={startX} y1={baselineY} x2={endX} y2={baselineY} stroke="#1e293b" strokeWidth="2" />
        <path 
          d={pathData} 
          fill={type === 'BMD' ? "#2563eb1a" : "#9333ea1a"} 
          stroke={type === 'BMD' ? "#2563eb" : "#9333ea"} 
          strokeWidth="2.5" 
        />
        {[0, 0.25, 0.5, 0.75, 1].map((pos, idx) => {
          const xPos = startX + pos * effW_px;
          return (
            <g key={idx}>
              <line x1={xPos} y1={baselineY - 5} x2={xPos} y2={baselineY + 5} stroke="#1e293b" strokeWidth="1" />
              <text x={xPos} y={baselineY + 18} fontSize="9" fontWeight="bold" textAnchor="middle" fill="#64748b">{(pos * L).toFixed(2)}m</text>
            </g>
          )
        })}
        {type === 'BMD' ? (
          <text x={startX + (maxPos/L) * effW_px} y={baselineY - peakM * dataScale - 10} fontSize="10" fontWeight="bold" textAnchor="middle" fill="#2563eb">Mmax = {peakM.toFixed(2)} kNm</text>
        ) : (
          <>
            <text x={startX - 10} y={baselineY - RA * dataScale} fontSize="9" fontWeight="bold" textAnchor="end" fill="#9333ea">{RA.toFixed(2)}</text>
            <text x={endX + 10} y={baselineY + RB * dataScale} fontSize="9" fontWeight="bold" textAnchor="start" fill="#9333ea">-{RB.toFixed(2)}</text>
          </>
        )}
        <line x1={startX} y1={0} x2={startX} y2={height + 10} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 2" />
        <line x1={endX} y1={0} x2={endX} y2={height + 10} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 2" />
      </svg>
    </div>
  );
};

export const StaircaseDiagrams: React.FC<Props> = ({ inputs, result, isPrint = false }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const labelClass = "text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mt-0";

  const DiagramsContent = ({ isEnlarged = false }: { isEnlarged?: boolean }) => (
    <div className="flex flex-col items-center w-full space-y-4">
      <StaircasePlan inputs={inputs} isEnlarged={isEnlarged} isPrint={isPrint} />
      <div className={labelClass}>Plan View</div>
      <StaircaseSection inputs={inputs} result={result} isEnlarged={isEnlarged} isPrint={isPrint} />
      <div className={labelClass}>Section View</div>
      <LoadingDiagram inputs={inputs} result={result} isEnlarged={isEnlarged} isPrint={isPrint} />
      <div className={labelClass}>Loading Diagram</div>
      <AnalysisDiagram result={result} type="BMD" inputs={inputs} isEnlarged={isEnlarged} isPrint={isPrint} />
      <div className={labelClass}>Bending Moment Diagram</div>
      <AnalysisDiagram result={result} type="SFD" inputs={inputs} isEnlarged={isEnlarged} isPrint={isPrint} />
      <div className={labelClass}>Shear Force Diagram</div>
    </div>
  );

  if (isPrint) {
    return <DiagramsContent />;
  }

  return (
    <div className="no-print">
      <Dialog>
        <Card 
          className="shadow-lg border-border/60 overflow-hidden bg-white group cursor-none hover:border-primary/40 transition-all duration-300 relative"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onMouseMove={handleMouseMove}
        >
          <CardHeader className="bg-slate-50/80 border-b py-3 px-6 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" /> Analysis & Detail Diagrams
            </CardTitle>
            <div className="flex items-center gap-2 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-[10px] font-black uppercase tracking-wider">CLICK ANYWHERE TO ENLARGE</span>
            </div>
          </CardHeader>
          <DialogTrigger asChild>
            <CardContent className="p-6 relative overflow-hidden">
              {isHovering && (
                <div 
                  className="pointer-events-none fixed z-[9999] text-primary transition-transform duration-75 animate-in fade-in zoom-in"
                  style={{ left: `${mousePos.x}px`, top: `${mousePos.y}px`, position: 'absolute' }}
                >
                  <Maximize2 className="h-6 w-6" />
                </div>
              )}
              <DiagramsContent />
            </CardContent>
          </DialogTrigger>
        </Card>

        <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2 mb-4">
              <Layout className="h-4 w-4" /> Integrated Structural Analysis
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <DiagramsContent isEnlarged={true} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};