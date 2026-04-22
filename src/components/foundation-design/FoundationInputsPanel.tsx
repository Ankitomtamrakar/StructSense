"use client"

import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FoundationInputs } from "@/lib/foundation-calculations";
import { Ruler, Mountain, Layers, Weight } from "lucide-react";

interface Props {
  inputs: FoundationInputs;
  setInputs: (i: FoundationInputs) => void;
}

export const FoundationInputsPanel: React.FC<Props> = ({ inputs, setInputs }) => {
  const handleNumChange = (field: keyof FoundationInputs, value: string) => {
    const n = parseFloat(value);
    setInputs({ ...inputs, [field]: isNaN(n) ? 0 : n });
  };

  return (
    <Accordion type="multiple" defaultValue={["geometry", "soil", "materials"]} className="w-full space-y-4">
      <AccordionItem value="geometry" className="border rounded-xl bg-white/60 backdrop-blur-[10px] shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Ruler className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">FOOTING GEOMETRY</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2 grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">LENGTH (L)</Label>
            <div className="relative">
              <Input type="number" value={inputs.footingLength || ""} onChange={(e) => handleNumChange('footingLength', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">WIDTH (B)</Label>
            <div className="relative">
              <Input type="number" value={inputs.footingWidth || ""} onChange={(e) => handleNumChange('footingWidth', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">OVERALL DEPTH (D)</Label>
            <div className="relative">
              <Input type="number" value={inputs.overallDepth || ""} onChange={(e) => handleNumChange('overallDepth', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">COVER</Label>
            <div className="relative">
              <Input type="number" value={inputs.clearCover || ""} onChange={(e) => handleNumChange('clearCover', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="soil" className="border rounded-xl bg-white/60 backdrop-blur-[10px] shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Mountain className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">SOIL & LOADS</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">SBC OF SOIL</Label>
            <div className="relative">
              <Input type="number" value={inputs.sbc || ""} onChange={(e) => handleNumChange('sbc', e.target.value)} className="h-9 pr-16" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">kN/m²</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">COLUMN AXIAL LOAD (P)</Label>
            <div className="relative">
              <Input type="number" value={inputs.axialLoad || ""} onChange={(e) => handleNumChange('axialLoad', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">kN</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">COL DEPTH (a)</Label>
              <Input type="number" value={inputs.columnDepth || ""} onChange={(e) => handleNumChange('columnDepth', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">COL WIDTH (b)</Label>
              <Input type="number" value={inputs.columnWidth || ""} onChange={(e) => handleNumChange('columnWidth', e.target.value)} className="h-9" />
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="materials" className="border rounded-xl bg-white/60 backdrop-blur-[10px] shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Layers className="h-4 w-4 text-emerald-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">MATERIALS</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2 grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">CONCRETE</Label>
            <Select value={inputs.concreteGrade.toString()} onValueChange={(v) => handleNumChange('concreteGrade', v)}>
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="20">M20</SelectItem>
                <SelectItem value="25">M25</SelectItem>
                <SelectItem value="30">M30</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">STEEL</Label>
            <Select value={inputs.steelGrade} onValueChange={(v) => setInputs({...inputs, steelGrade: v})}>
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="415">Fe415</SelectItem>
                <SelectItem value="500">Fe500</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
