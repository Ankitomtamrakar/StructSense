"use client"

import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { StaircaseInputs, calculateStaircase } from "@/lib/staircase-calculations";
import { Ruler, Layers, Weight } from "lucide-react";

interface Props {
  inputs: StaircaseInputs;
  setInputs: (i: StaircaseInputs) => void;
}

export const StaircaseInputsPanel: React.FC<Props> = ({ inputs, setInputs }) => {
  const result = calculateStaircase(inputs);

  const handleNumChange = (field: keyof StaircaseInputs, value: string) => {
    const n = parseFloat(value);
    setInputs({ ...inputs, [field]: isNaN(n) ? 0 : n });
  };

  return (
    <Accordion type="multiple" defaultValue={["geometry", "materials", "loads"]} className="w-full space-y-4">
      <AccordionItem value="geometry" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Ruler className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">GEOMETRY & CONFIG</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2">
          <div className="grid grid-cols-2 gap-x-3 gap-y-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">BOTTOM LANDING</Label>
              <div className="relative">
                <Input type="number" value={inputs.landingBottom} onChange={(e) => handleNumChange('landingBottom', e.target.value)} className="h-9 pr-10" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground lowercase">mm</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">TOP LANDING</Label>
              <div className="relative">
                <Input type="number" value={inputs.landingTop} onChange={(e) => handleNumChange('landingTop', e.target.value)} className="h-9 pr-10" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground lowercase">mm</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">RISER</Label>
              <div className="relative">
                <Input type="number" value={inputs.riser} onChange={(e) => handleNumChange('riser', e.target.value)} className="h-9 pr-10" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground lowercase">mm</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">TREAD</Label>
              <div className="relative">
                <Input type="number" value={inputs.tread} onChange={(e) => handleNumChange('tread', e.target.value)} className="h-9 pr-10" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground lowercase">mm</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">NO. OF TREADS</Label>
              <Input type="number" value={inputs.numTreads} onChange={(e) => handleNumChange('numTreads', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">WIDTH OF STAIR</Label>
              <div className="relative">
                <Input type="number" value={inputs.width} onChange={(e) => handleNumChange('width', e.target.value)} className="h-9 pr-10" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground lowercase">mm</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">WAIST SLAB (D)</Label>
              <div className="relative">
                <Input type="number" value={inputs.waistDepth} onChange={(e) => handleNumChange('waistDepth', e.target.value)} className="h-9 pr-10" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground lowercase">mm</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">LANDING DEPTH</Label>
              <div className="relative">
                <Input type="number" value={inputs.landingDepth} onChange={(e) => handleNumChange('landingDepth', e.target.value)} className="h-9 pr-10" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground lowercase">mm</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">FLOOR HEIGHT</Label>
              <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
                {result.geometry.floorHeight.toFixed(2)} m
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">TOTAL GOING</Label>
              <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
                {(result.geometry.going * 1000).toFixed(0)} mm
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">INCL. STEP LEN.</Label>
              <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
                {result.geometry.stepInclinedLength.toFixed(1)} mm
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">EFF. SPAN (Cl 33.1)</Label>
              <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
                {result.geometry.effectiveSpan.toFixed(3)} m
              </div>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="materials" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline">
          <div className="flex items-center gap-3">
            <Layers className="h-4 w-4 text-emerald-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">MATERIALS</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 grid grid-cols-2 gap-3">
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
        <AccordionTrigger className="px-5 py-4 hover:no-underline">
          <div className="flex items-center gap-3">
            <Weight className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-bold text-slate-800 uppercase">LOAD INPUTS</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">FLOOR FINISH</Label>
              <div className="relative">
                <Input type="number" step="0.1" value={inputs.floorFinish} onChange={(e) => handleNumChange('floorFinish', e.target.value)} className="h-9 pr-14" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground lowercase">kN/m²</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">LIVE LOAD</Label>
              <div className="relative">
                <Input type="number" step="0.1" value={inputs.liveLoad} onChange={(e) => handleNumChange('liveLoad', e.target.value)} className="h-9 pr-14" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground lowercase">kN/m²</span>
              </div>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};