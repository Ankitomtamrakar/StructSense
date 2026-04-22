"use client"

import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BeamInputs } from "@/lib/beam-calculations";
import { Ruler, Layers } from "lucide-react";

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
    <Accordion type="multiple" defaultValue={["geometry", "materials"]} className="w-full space-y-4">
      {/* GEOMETRY */}
      <AccordionItem value="geometry" className="border rounded-xl bg-white/60 backdrop-blur-[10px] shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Ruler className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">GEOMETRY</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2 space-y-4">
          <div className="grid grid-cols-1 gap-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">BEAM TYPE</Label>
            <Select value={inputs.type} onValueChange={(v) => setInputs({ ...inputs, type: v as any })}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="simply-supported">Simply Supported</SelectItem>
                <SelectItem value="continuous">Continuous</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">SPAN</Label>
              <div className="relative">
                <Input type="number" step="0.1" value={inputs.span || ""} onChange={(e) => handleNumChange('span', e.target.value)} className="h-9 pr-8" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">WIDTH</Label>
              <div className="relative">
                <Input type="number" value={inputs.width || ""} onChange={(e) => handleNumChange('width', e.target.value)} className="h-9 pr-10" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">DEPTH</Label>
              <div className="relative">
                <Input type="number" value={inputs.depth || ""} onChange={(e) => handleNumChange('depth', e.target.value)} className="h-9 pr-10" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">CLEAR COVER</Label>
              <div className="relative">
                <Input type="number" value={inputs.clearCover || ""} onChange={(e) => handleNumChange('clearCover', e.target.value)} className="h-9 pr-10" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
              </div>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* MATERIALS */}
      <AccordionItem value="materials" className="border rounded-xl bg-white/60 backdrop-blur-[10px] shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Layers className="h-4 w-4 text-emerald-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">MATERIALS</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2 grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">CONCRETE GRADE</Label>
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
            <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">STEEL GRADE</Label>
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
    </Accordion>
  );
};
