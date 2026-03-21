"use client"

import React, { useState, useRef } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { BeamInputs, PointLoad, MomentLoad, UVLLoad } from "@/lib/beam-calculations";
import { Weight, ArrowDown, RotateCw, Triangle, X, Trash2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Props {
  inputs: BeamInputs;
  setInputs: (i: BeamInputs) => void;
}

type LoadTool = 'point' | 'moment' | 'uvl' | null;

export const BeamLoadsPanel: React.FC<Props> = ({ inputs, setInputs }) => {
  const [activeTool, setActiveTool] = useState<LoadTool>(null);
  const [selectedLoadId, setSelectedLoadId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!activeTool || !svgRef.current) return;

    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const normalizedX = (x / rect.width) * inputs.span;
    const clampedX = Math.max(0, Math.min(inputs.span, parseFloat(normalizedX.toFixed(2))));

    if (activeTool === 'point') {
      const newLoad: PointLoad = { id: `p-${Date.now()}`, magnitude: 10, location: clampedX };
      setInputs({ ...inputs, pointLoads: [...(inputs.pointLoads || []), newLoad] });
      setSelectedLoadId(newLoad.id);
    } else if (activeTool === 'moment') {
      const newMoment: MomentLoad = { id: `m-${Date.now()}`, magnitude: 10, location: clampedX };
      setInputs({ ...inputs, moments: [...(inputs.moments || []), newMoment] });
      setSelectedLoadId(newMoment.id);
    } else if (activeTool === 'uvl') {
      const newUvl: UVLLoad = { id: `u-${Date.now()}`, startMag: 0, endMag: 10, startLoc: clampedX, endLoc: Math.min(inputs.span, clampedX + 1) };
      setInputs({ ...inputs, uvls: [...(inputs.uvls || []), newUvl] });
      setSelectedLoadId(newUvl.id);
    }

    setActiveTool(null);
  };

  const deleteLoad = (id: string) => {
    setInputs({
      ...inputs,
      pointLoads: (inputs.pointLoads || []).filter(l => l.id !== id),
      moments: (inputs.moments || []).filter(m => m.id !== id),
      uvls: (inputs.uvls || []).filter(u => u.id !== id),
    });
    setSelectedLoadId(null);
  };

  const renderLoadProps = () => {
    const pLoad = (inputs.pointLoads || []).find(l => l.id === selectedLoadId);
    const mLoad = (inputs.moments || []).find(m => m.id === selectedLoadId);
    const uLoad = (inputs.uvls || []).find(u => u.id === selectedLoadId);

    if (!selectedLoadId) return null;

    return (
      <Card className="p-4 mt-4 bg-slate-50 border-dashed border-primary/20 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
        <div className="flex items-center justify-between">
          <h4 className="text-[10px] font-black uppercase text-primary tracking-widest">Load Properties</h4>
          <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => deleteLoad(selectedLoadId)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        {pLoad && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[9px] font-bold text-muted-foreground uppercase">MAGNITUDE (kN)</Label>
              <Input type="number" value={pLoad.magnitude} onChange={(e) => {
                const updated = inputs.pointLoads.map(l => l.id === pLoad.id ? { ...l, magnitude: parseFloat(e.target.value) || 0 } : l);
                setInputs({ ...inputs, pointLoads: updated });
              }} className="h-8 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[9px] font-bold text-muted-foreground uppercase">LOCATION (m)</Label>
              <Input type="number" step="0.1" value={pLoad.location} onChange={(e) => {
                const updated = inputs.pointLoads.map(l => l.id === pLoad.id ? { ...l, location: parseFloat(e.target.value) || 0 } : l);
                setInputs({ ...inputs, pointLoads: updated });
              }} className="h-8 text-xs" />
            </div>
          </div>
        )}

        {mLoad && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[9px] font-bold text-muted-foreground uppercase">MOMENT (kNm)</Label>
              <Input type="number" value={mLoad.magnitude} onChange={(e) => {
                const updated = inputs.moments.map(l => l.id === mLoad.id ? { ...l, magnitude: parseFloat(e.target.value) || 0 } : l);
                setInputs({ ...inputs, moments: updated });
              }} className="h-8 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[9px] font-bold text-muted-foreground uppercase">LOCATION (m)</Label>
              <Input type="number" step="0.1" value={mLoad.location} onChange={(e) => {
                const updated = inputs.moments.map(l => l.id === mLoad.id ? { ...l, location: parseFloat(e.target.value) || 0 } : l);
                setInputs({ ...inputs, moments: updated });
              }} className="h-8 text-xs" />
            </div>
          </div>
        )}

        {uLoad && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[9px] font-bold text-muted-foreground uppercase">START MAG (kN/m)</Label>
                <Input type="number" value={uLoad.startMag} onChange={(e) => {
                  const updated = inputs.uvls.map(l => l.id === uLoad.id ? { ...l, startMag: parseFloat(e.target.value) || 0 } : l);
                  setInputs({ ...inputs, uvls: updated });
                }} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[9px] font-bold text-muted-foreground uppercase">END MAG (kN/m)</Label>
                <Input type="number" value={uLoad.endMag} onChange={(e) => {
                  const updated = inputs.uvls.map(l => l.id === uLoad.id ? { ...l, endMag: parseFloat(e.target.value) || 0 } : l);
                  setInputs({ ...inputs, uvls: updated });
                }} className="h-8 text-xs" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[9px] font-bold text-muted-foreground uppercase">START LOC (m)</Label>
                <Input type="number" step="0.1" value={uLoad.startLoc} onChange={(e) => {
                  const updated = inputs.uvls.map(l => l.id === uLoad.id ? { ...l, startLoc: parseFloat(e.target.value) || 0 } : l);
                  setInputs({ ...inputs, uvls: updated });
                }} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[9px] font-bold text-muted-foreground uppercase">END LOC (m)</Label>
                <Input type="number" step="0.1" value={uLoad.endLoc} onChange={(e) => {
                  const updated = inputs.uvls.map(l => l.id === uLoad.id ? { ...l, endLoc: parseFloat(e.target.value) || 0 } : l);
                  setInputs({ ...inputs, uvls: updated });
                }} className="h-8 text-xs" />
              </div>
            </div>
          </div>
        )}
      </Card>
    );
  };

  const selfWeight = (inputs.width / 1000) * (inputs.depth / 1000) * 25;

  return (
    <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
      <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <Weight className="h-4 w-4 text-amber-600" />
          <CardTitle className="text-sm font-bold text-slate-800 uppercase">Interactive Loads Configuration</CardTitle>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant={activeTool === 'point' ? 'default' : 'outline'} className="h-8 gap-1.5 px-3 text-[10px] font-black uppercase" onClick={() => setActiveTool('point')}>
            <ArrowDown className="h-3 w-3" /> Point Load
          </Button>
          <Button size="sm" variant={activeTool === 'moment' ? 'default' : 'outline'} className="h-8 gap-1.5 px-3 text-[10px] font-black uppercase" onClick={() => setActiveTool('moment')}>
            <RotateCw className="h-3 w-3" /> Moment
          </Button>
          <Button size="sm" variant={activeTool === 'uvl' ? 'default' : 'outline'} className="h-8 gap-1.5 px-3 text-[10px] font-black uppercase" onClick={() => setActiveTool('uvl')}>
            <Triangle className="h-3 w-3" /> UVL
          </Button>
          {activeTool && (
            <Button size="sm" variant="ghost" className="h-8 text-destructive px-2" onClick={() => setActiveTool(null)}>
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="w-full bg-slate-50/50 rounded-xl p-6 border border-dashed border-slate-200 relative">
          {activeTool && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-primary text-white text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest animate-pulse shadow-lg">
              Click on Beam to Place {activeTool.toUpperCase()}
            </div>
          )}
          
          <svg 
            ref={svgRef}
            width="100%" 
            height="120" 
            viewBox="0 0 800 120" 
            preserveAspectRatio="xMidYMid meet" 
            className={cn("overflow-visible", activeTool ? "cursor-crosshair" : "cursor-default")}
            onClick={handleSvgClick}
          >
            {/* Main Beam Body */}
            <rect x="20" y="55" width="760" height="10" fill="#1e293b" rx="2" />
            
            {/* Supports */}
            {inputs.type === 'simply-supported' ? (
              <>
                <path d="M 10 85 L 20 65 L 30 85 Z" fill="#64748b" />
                <circle cx="780" cy="75" r="10" fill="#64748b" />
                <line x1="0" y1="85" x2="40" y2="85" stroke="#94a3b8" strokeWidth="2" />
                <line x1="760" y1="85" x2="800" y2="85" stroke="#94a3b8" strokeWidth="2" />
              </>
            ) : (
              <>
                <rect x="0" y="45" width="20" height="30" fill="#64748b" />
                <rect x="780" y="45" width="20" height="30" fill="#64748b" />
                <line x1="20" y1="45" x2="20" y2="75" stroke="#1e293b" strokeWidth="2" />
                <line x1="780" y1="45" x2="780" y2="75" stroke="#1e293b" strokeWidth="2" />
              </>
            )}

            {/* Render Point Loads */}
            {(inputs.pointLoads || []).map(p => {
              const x = 20 + (p.location / inputs.span) * 760;
              const isSelected = selectedLoadId === p.id;
              return (
                <g key={p.id} className="cursor-pointer group" onClick={(e) => { e.stopPropagation(); setSelectedLoadId(p.id); }}>
                  <line x1={x} y1="15" x2={x} y2="55" stroke={isSelected ? "#2563eb" : "#ef4444"} strokeWidth={isSelected ? "4" : "3"} />
                  <path d={`M ${x} 55 l -6 -8 h 12 z`} fill={isSelected ? "#2563eb" : "#ef4444"} />
                  <text x={x} y="10" textAnchor="middle" fontSize="11" fontWeight="black" fill={isSelected ? "#2563eb" : "#ef4444"}>{p.magnitude} kN</text>
                </g>
              );
            })}

            {/* Render Moments */}
            {(inputs.moments || []).map(m => {
              const x = 20 + (m.location / inputs.span) * 760;
              const isSelected = selectedLoadId === m.id;
              return (
                <g key={m.id} className="cursor-pointer" onClick={(e) => { e.stopPropagation(); setSelectedLoadId(m.id); }}>
                  <path d={`M ${x-15} 55 A 15 15 0 1 1 ${x+15} 55`} fill="none" stroke={isSelected ? "#2563eb" : "#9333ea"} strokeWidth="3" />
                  <path d={`M ${x+15} 55 l -4 -7 h 8 z`} fill={isSelected ? "#2563eb" : "#9333ea"} />
                  <text x={x} y="35" textAnchor="middle" fontSize="11" fontWeight="black" fill={isSelected ? "#2563eb" : "#9333ea"}>{m.magnitude} kNm</text>
                </g>
              );
            })}

            {/* Render UVLs */}
            {(inputs.uvls || []).map(u => {
              const x1 = 20 + (u.startLoc / inputs.span) * 760;
              const x2 = 20 + (u.endLoc / inputs.span) * 760;
              const h1 = (u.startMag / 20) * 40; 
              const h2 = (u.endMag / 20) * 40;
              const isSelected = selectedLoadId === u.id;
              return (
                <g key={u.id} className="cursor-pointer" onClick={(e) => { e.stopPropagation(); setSelectedLoadId(u.id); }}>
                  <path d={`M ${x1} 55 V ${55-h1} L ${x2} ${55-h2} V 55 Z`} fill={isSelected ? "#2563eb30" : "#d9770630"} stroke={isSelected ? "#2563eb" : "#d97706"} strokeWidth="2" />
                  <text x={(x1+x2)/2} y={55 - Math.max(h1,h2) - 10} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#d97706">{u.startMag}-{u.endMag} kN/m</text>
                </g>
              );
            })}

            {/* Dimension Line */}
            <line x1="20" y1="110" x2="780" y2="110" stroke="#94a3b8" strokeWidth="1.5" />
            <path d="M 20 110 l 8 -4 v 8 z" fill="#94a3b8" />
            <path d="M 780 110 l -8 -4 v 8 z" fill="#94a3b8" />
            <text x="400" y="105" fontSize="12" fontWeight="black" textAnchor="middle" fill="#64748b">SPAN L = {inputs.span} m</text>
          </svg>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Self Weight (Automated)</Label>
            <div className="h-10 px-4 flex items-center rounded-lg border-2 border-dashed border-primary/20 bg-primary/5 text-sm font-black text-primary">
              {selfWeight.toFixed(2)} 
              <span className="text-[10px] ml-2 font-bold opacity-60 uppercase">kN/m</span>
            </div>
            <p className="text-[9px] text-muted-foreground italic">Calculated using 25 kN/m³ density for RCC.</p>
          </div>
          
          {selectedLoadId ? renderLoadProps() : (
            <div className="h-full flex items-center justify-center p-4 border rounded-lg bg-slate-50 border-dashed">
              <p className="text-[10px] font-bold text-slate-400 uppercase text-center">Select a load on the diagram to edit its properties</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
