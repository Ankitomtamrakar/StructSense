"use client"

import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { BeamInputs } from "@/lib/beam-calculations";
import { Ruler, Weight, Layers } from "lucide-react";

interface Props {
  inputs: BeamInputs;
  setInputs: (i: BeamInputs) => void;
}

export const BeamInputsPanel: React.FC<Props> = ({ inputs, setInputs }) => {
  const handleNumChange = (field: keyof BeamInputs, value: string) => {
    const n = parseFloat(value);
    setInputs({ ...inputs, [field]: isNaN(n) ? 0 : n });
  };

  return (
    <Accordion type="multiple" defaultValue={["geometry", "materials", "loads"]} className="w-full space-y-4">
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
              <Input type="number" value={inputs.span} onChange={(e) => handleNumChange('span', e.target.value)} className="h-9 pr-8" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">WIDTH</Label>
            <div className="relative">
              <Input type="number" value={inputs.width} onChange={(e) => handleNumChange('width', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">DEPTH</Label>
            <div className="relative">
              <Input type="number" value={inputs.depth} onChange={(e) => handleNumChange('depth', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">CLEAR COVER</Label>
            <div className="relative">
              <Input type="number" value={inputs.clearCover} onChange={(e) => handleNumChange('clearCover', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>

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
            <div className="relative">
              <Input type="number" value={inputs.concreteGrade} onChange={(e) => handleNumChange('concreteGrade', e.target.value)} className="h-9 pr-14" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">N/mm^2</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">STEEL GRADE</Label>
            <div className="relative">
              <Input type="text" value={inputs.steelGrade} onChange={(e) => setInputs({...inputs, steelGrade: e.target.value})} className="h-9 pr-14" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">N/mm^2</span>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="loads" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Weight className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">LOADS</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2 space-y-6">
          {/* Beam Loading Diagram */}
          <div className="w-full bg-slate-50/50 rounded-lg p-4 border border-dashed border-slate-200">
            <div className="relative w-full h-24 flex items-center justify-center">
              <svg width="100%" height="80" viewBox="0 0 400 80" preserveAspectRatio="xMidYMid meet" className="overflow-visible">
                {/* UDL Wavy Line */}
                <path 
                  d="M 50 25 Q 60 15, 70 25 T 90 25 T 110 25 T 130 25 T 150 25 T 170 25 T 190 25 T 210 25 T 230 25 T 250 25 T 270 25 T 290 25 T 310 25 T 330 25 T 350 25" 
                  fill="none" 
                  stroke="#f59e0b" 
                  strokeWidth="1.5"
                  className="animate-in fade-in duration-700"
                />
                
                {/* UDL Arrows */}
                {[70, 110, 150, 190, 230, 270, 310, 330].map((x, i) => (
                  <path key={i} d={`M ${x} 25 V 40`} stroke="#f59e0b" strokeWidth="1" />
                ))}

                {/* Main Beam */}
                <rect x="50" y="40" width="300" height="4" fill="#1e293b" />
                
                {/* Supports */}
                <path d="M 40 55 L 50 44 L 60 55 Z" fill="#64748b" stroke="#475569" />
                <path d="M 340 55 L 350 44 L 360 55 Z" fill="#64748b" stroke="#475569" />
                
                {/* Support Base Lines */}
                <line x1="35" y1="55" x2="65" y2="55" stroke="#94a3b8" strokeWidth="2" />
                <line x1="335" y1="55" x2="365" y2="55" stroke="#94a3b8" strokeWidth="2" />

                {/* Dimension Line */}
                <line x1="50" y1="70" x2="350" y2="70" stroke="#94a3b8" strokeWidth="1" />
                <path d="M 50 70 l 5 -3 v 6 z" fill="#94a3b8" />
                <path d="M 350 70 l -5 -3 v 6 z" fill="#94a3b8" />
                <text x="200" y="66" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#64748b">
                  L = {inputs.span} m
                </text>
                <text x="200" y="12" fontSize="9" fontWeight="bold" textAnchor="middle" fill="#f59e0b" className="uppercase tracking-tighter">
                  w = {inputs.udl} kN/m
                </text>
              </svg>
            </div>
            <p className="text-[9px] text-center font-bold text-muted-foreground mt-2 uppercase tracking-widest">
              Beam Loading Configuration
            </p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">UDL</Label>
            <div className="relative">
              <Input type="number" value={inputs.udl} onChange={(e) => handleNumChange('udl', e.target.value)} className="h-9 pr-12" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">kN/m</span>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
