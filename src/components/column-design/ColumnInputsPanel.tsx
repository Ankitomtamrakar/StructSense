"use client"

import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ColumnInputs } from "@/lib/column-calculations";
import { Ruler, Weight, Layers } from "lucide-react";

interface Props {
  inputs: ColumnInputs;
  setInputs: (i: ColumnInputs) => void;
}

export const ColumnInputsPanel: React.FC<Props> = ({ inputs, setInputs }) => {
  const handleNumChange = (field: keyof ColumnInputs, value: string) => {
    const n = parseFloat(value);
    setInputs({ ...inputs, [field]: isNaN(n) ? 0 : n });
  };

  return (
    <Accordion type="multiple" defaultValue={["geometry", "materials", "loads"]} className="w-full space-y-4">
      <AccordionItem value="geometry" className="border rounded-xl bg-white/60 backdrop-blur-[10px] shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Ruler className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">GEOMETRY</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2 grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">WIDTH (b)</Label>
            <div className="relative">
              <Input type="number" value={inputs.width || ""} onChange={(e) => handleNumChange('width', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">DEPTH (D)</Label>
            <div className="relative">
              <Input type="number" value={inputs.depth || ""} onChange={(e) => handleNumChange('depth', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">HEIGHT</Label>
            <div className="relative">
              <Input type="number" value={inputs.length || ""} onChange={(e) => handleNumChange('length', e.target.value)} className="h-9 pr-8" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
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

      <AccordionItem value="loads" className="border rounded-xl bg-white/60 backdrop-blur-[10px] shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Weight className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">LOADS</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">AXIAL LOAD (P)</Label>
            <div className="relative">
              <Input type="number" value={inputs.axialLoad || ""} onChange={(e) => handleNumChange('axialLoad', e.target.value)} className="h-9 pr-10" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">kN</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">MOMENT MAJOR (Mx)</Label>
              <div className="relative">
                <Input type="number" value={inputs.momentMajor || ""} onChange={(e) => handleNumChange('momentMajor', e.target.value)} className="h-9 pr-12" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">kNm</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">MOMENT MINOR (My)</Label>
              <div className="relative">
                <Input type="number" value={inputs.momentMinor || ""} onChange={(e) => handleNumChange('momentMinor', e.target.value)} className="h-9 pr-12" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">kNm</span>
              </div>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
