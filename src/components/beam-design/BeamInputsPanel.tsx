"use client"

import React, { useState, useRef } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { BeamInputs, PointLoad, MomentLoad, UVLLoad } from "@/lib/beam-calculations";
import { Ruler, Layers, Weight, ArrowDown, RotateCw, Triangle, X, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Props {
  inputs: BeamInputs;
  setInputs: (i: BeamInputs) => void;
}

type LoadTool = 'point' | 'moment' | 'uvl' | null;

export const BeamInputsPanel: React.FC<Props> = ({ inputs, setInputs }) => {
  const [activeTool, setActiveTool] = useState<LoadTool>(null);
  const [selectedLoadId, setSelectedLoadId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const handleNumChange = (field: keyof BeamInputs, value: string) => {
    const n = parseFloat(value);
    setInputs({ ...inputs, [field]: isNaN(n) ? 0 : n });
  };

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
    <Accordion type="multiple" defaultValue={["geometry", "materials", "loads"]} className="w-full space-y-4">
      {/* GEOMETRY */}
      <AccordionItem value="geometry" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Ruler className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">GEOMETRY</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2 grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">SPAN</Label>
            <div className="relative">
              <Input type="number" step="0.1" value={inputs.span} onChange={(e) => handleNumChange('span', e.target.value)} className="h-9 pr-8" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">WIDTH</Label>
            <div className="relative">
              <Input type="number" value={inputs.width} onChange={(e) => handleNumChange('width', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground uppercase">mm</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">DEPTH</Label>
            <div className="relative">
              <Input type="number" value={inputs.depth} onChange={(e) => handleNumChange('depth', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground uppercase">mm</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">CLEAR COVER</Label>
            <div className="relative">
              <Input type="number" value={inputs.clearCover} onChange={(e) => handleNumChange('clearCover', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground uppercase">mm</span>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* MATERIALS */}
      <AccordionItem value="materials" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Layers className="h-4 w-4 text-emerald-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">MATERIALS</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2 grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">CONCRETE GRADE</Label>
            <Select value={inputs.concreteGrade.toString()} onValueChange={(v) => handleNumChange('concreteGrade', v)}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="20">M20</SelectItem>
                <SelectItem value="25">M25</SelectItem>
                <SelectItem value="30">M30</SelectItem>
                <SelectItem value="35">M35</SelectItem>
                <SelectItem value="40">M40</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">STEEL GRADE</Label>
            <Select value={inputs.steelGrade} onValueChange={(v) => setInputs({...inputs, steelGrade: v})}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="415">Fe415</SelectItem>
                <SelectItem value="500">Fe500</SelectItem>
                <SelectItem value="550">Fe550</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* LOADS */}
      <AccordionItem value="loads" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Weight className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">LOADS</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2 space-y-4">
          {/* Tool Selector */}
          <div className="flex items-center gap-2 mb-2">
            <Button size="sm" variant={activeTool === 'point' ? 'default' : 'outline'} className="h-8 gap-1.5 px-2 text-[10px] font-black uppercase" onClick={() => setActiveTool('point')}>
              <ArrowDown className="h-3 w-3" /> Point Load
            </Button>
            <Button size="sm" variant={activeTool === 'moment' ? 'default' : 'outline'} className="h-8 gap-1.5 px-2 text-[10px] font-black uppercase" onClick={() => setActiveTool('moment')}>
              <RotateCw className="h-3 w-3" /> Moment
            </Button>
            <Button size="sm" variant={activeTool === 'uvl' ? 'default' : 'outline'} className="h-8 gap-1.5 px-2 text-[10px] font-black uppercase" onClick={() => setActiveTool('uvl')}>
              <Triangle className="h-3 w-3" /> UVL
            </Button>
            <Button size="sm" variant="ghost" className="h-8 ml-auto text-[10px] font-black uppercase" onClick={() => setActiveTool(null)}>
              <X className="h-3 w-3" />
            </Button>
          </div>

          {/* Interactive SVG */}
          <div className="w-full bg-slate-50/50 rounded-xl p-4 border border-dashed border-slate-200 relative">
            {activeTool && (
              <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 bg-primary text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest animate-pulse shadow-lg">
                Click on Beam to Place {activeTool === 'point' ? 'Point Load' : activeTool === 'moment' ? 'Moment' : 'UVL'}
              </div>
            )}
            
            <svg 
              ref={svgRef}
              width="100%" 
              height="100" 
              viewBox="0 0 500 100" 
              preserveAspectRatio="xMidYMid meet" 
              className={cn("overflow-visible", activeTool ? "cursor-crosshair" : "cursor-default")}
              onClick={handleSvgClick}
            >
              {/* UDL Wavy Line (Self Weight) */}
              <path 
                d="M 10 30 Q 20 20, 30 30 T 50 30 T 70 30 T 90 30 T 110 30 T 130 30 T 150 30 T 170 30 T 190 30 T 210 30 T 230 30 T 250 30 T 270 30 T 290 30 T 310 30 T 330 30 T 350 30 T 370 30 T 390 30 T 410 30 T 430 30 T 450 30 T 470 30 T 490 30" 
                fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="2 2" opacity="0.4"
              />

              {/* Main Beam */}
              <rect x="10" y="45" width="480" height="6" fill="#1e293b" rx="2" />
              
              {/* Supports */}
              <path d="M 5 65 L 10 52 L 15 65 Z" fill="#64748b" />
              <path d="M 485 65 L 490 52 L 495 65 Z" fill="#64748b" />
              <line x1="0" y1="65" x2="20" y2="65" stroke="#94a3b8" strokeWidth="2" />
              <line x1="480" y1="65" x2="500" y2="65" stroke="#94a3b8" strokeWidth="2" />

              {/* Render Point Loads */}
              {(inputs.pointLoads || []).map(p => {
                const x = 10 + (p.location / inputs.span) * 480;
                const isSelected = selectedLoadId === p.id;
                return (
                  <g key={p.id} className="cursor-pointer group" onClick={(e) => { e.stopPropagation(); setSelectedLoadId(p.id); }}>
                    <line x1={x} y1="15" x2={x} y2="45" stroke={isSelected ? "#2563eb" : "#ef4444"} strokeWidth={isSelected ? "3" : "2"} />
                    <path d={`M ${x} 45 l -4 -6 h 8 z`} fill={isSelected ? "#2563eb" : "#ef4444"} />
                    <text x={x} y="10" textAnchor="middle" fontSize="9" fontWeight="bold" fill={isSelected ? "#2563eb" : "#ef4444"}>{p.magnitude}kN</text>
                  </g>
                );
              })}

              {/* Render Moments */}
              {(inputs.moments || []).map(m => {
                const x = 10 + (m.location / inputs.span) * 480;
                const isSelected = selectedLoadId === m.id;
                return (
                  <g key={m.id} className="cursor-pointer" onClick={(e) => { e.stopPropagation(); setSelectedLoadId(m.id); }}>
                    <path d={`M ${x-10} 45 A 10 10 0 1 1 ${x+10} 45`} fill="none" stroke={isSelected ? "#2563eb" : "#9333ea"} strokeWidth="2" />
                    <path d={`M ${x+10} 45 l -3 -5 h 6 z`} fill={isSelected ? "#2563eb" : "#9333ea"} />
                    <text x={x} y="30" textAnchor="middle" fontSize="9" fontWeight="bold" fill={isSelected ? "#2563eb" : "#9333ea"}>{m.magnitude}kNm</text>
                  </g>
                );
              })}

              {/* Render UVLs */}
              {(inputs.uvls || []).map(u => {
                const x1 = 10 + (u.startLoc / inputs.span) * 480;
                const x2 = 10 + (u.endLoc / inputs.span) * 480;
                const h1 = (u.startMag / 20) * 30; // Scale height
                const h2 = (u.endMag / 20) * 30;
                const isSelected = selectedLoadId === u.id;
                return (
                  <g key={u.id} className="cursor-pointer" onClick={(e) => { e.stopPropagation(); setSelectedLoadId(u.id); }}>
                    <path d={`M ${x1} 45 V ${45-h1} L ${x2} ${45-h2} V 45 Z`} fill={isSelected ? "#2563eb20" : "#d9770620"} stroke={isSelected ? "#2563eb" : "#d97706"} strokeWidth="1.5" />
                  </g>
                );
              })}

              {/* Dimension Line */}
              <line x1="10" y1="85" x2="490" y2="85" stroke="#94a3b8" strokeWidth="1" />
              <path d="M 10 85 l 5 -3 v 6 z" fill="#94a3b8" />
              <path d="M 490 85 l -5 -3 v 6 z" fill="#94a3b8" />
              <text x="250" y="80" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#64748b">L = {inputs.span} m</text>
            </svg>
          </div>

          {/* Self Weight Display */}
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Self Weight</Label>
            <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
              {selfWeight.toFixed(2)} 
              <span className="text-[9px] ml-1 font-medium opacity-60 uppercase">kN/m</span>
            </div>
          </div>

          {/* Load Property Editor */}
          {renderLoadProps()}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};