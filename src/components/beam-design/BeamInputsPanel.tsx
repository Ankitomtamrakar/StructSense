"use client"

import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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

      <AccordionItem value="loads" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Weight className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">LOADS</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2 space-y-6">
          <div className="w-full bg-slate-50/50 rounded-lg p-4 border border-dashed border-slate-200">
            <div className="relative w-full h-24 flex items-center justify-center">
              <svg width="100%" height="80" viewBox="0 0 400 80" preserveAspectRatio="xMidYMid meet" className="overflow-visible">
                {/* UDL Wavy Line */}
                <path 
                  d="M 5 25 Q 15 15, 25 25 T 45 25 T 65 25 T 85 25 T 105 25 T 125 25 T 145 25 T 165 25 T 185 25 T 205 25 T 225 25 T 245 25 T 265 25 T 285 25 T 305 25 T 325 25 T 345 25 T 365 25 T 385 25 T 395 25" 
                  fill="none" 
                  stroke="#f59e0b" 
                  strokeWidth="1.5"
                  className="animate-in fade-in duration-700"
                />
                
                {/* UDL Arrows */}
                {[5, 45, 85, 125, 165, 205, 245, 285, 325, 365, 395].map((x, i) => (
                  <path key={i} d={`M ${x} 25 V 40`} stroke="#f59e0b" strokeWidth="1" />
                ))}

                {/* Main Beam */}
                <rect x="5" y="40" width="390" height="4" fill="#1e293b" />
                
                {/* Supports */}
                <path d="M -5 55 L 5 44 L 15 55 Z" fill="#64748b" stroke="#475569" />
                <line x1="-10" y1="55" x2="20" y2="55" stroke="#94a3b8" strokeWidth="2" />
                
                <path d="M 385 55 L 395 44 L 405 55 Z" fill="#64748b" stroke="#475569" />
                <line x1="380" y1="55" x2="410" y2="55" stroke="#94a3b8" strokeWidth="2" />

                {/* Dimension Line */}
                <line x1="5" y1="70" x2="395" y2="70" stroke="#94a3b8" strokeWidth="1" />
                <path d="M 5 70 l 5 -3 v 6 z" fill="#94a3b8" />
                <path d="M 395 70 l -5 -3 v 6 z" fill="#94a3b8" />
                <text x="200" y="66" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#64748b">
                  L = {inputs.span} m
                </text>
                <text x="200" y="12" fontSize="9" fontWeight="bold" textAnchor="middle" fill="#f59e0b" className="uppercase tracking-tighter">
                  W = {inputs.udl} kN/m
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