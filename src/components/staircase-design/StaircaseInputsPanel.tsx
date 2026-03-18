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
            <span className="text-sm font-bold text-slate-800">Geometry & Config</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 pt-2">
          <div className="grid grid-cols-2 gap-x-3 gap-y-4">
            {/* Row 1: Bottom Landing and Top Landing */}
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Bottom Landing (mm)</Label>
              <Input type="number" value={inputs.landingBottom} onChange={(e) => handleNumChange('landingBottom', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Top Landing (mm)</Label>
              <Input type="number" value={inputs.landingTop} onChange={(e) => handleNumChange('landingTop', e.target.value)} className="h-9" />
            </div>

            {/* Row 2: Riser and Tread */}
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Riser (mm)</Label>
              <Input type="number" value={inputs.riser} onChange={(e) => handleNumChange('riser', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Tread (mm)</Label>
              <Input type="number" value={inputs.tread} onChange={(e) => handleNumChange('tread', e.target.value)} className="h-9" />
            </div>

            {/* Row 3: No of Treads and Width of Stair */}
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">No. of Treads</Label>
              <Input type="number" value={inputs.numTreads} onChange={(e) => handleNumChange('numTreads', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Width of Stair (mm)</Label>
              <Input type="number" value={inputs.width} onChange={(e) => handleNumChange('width', e.target.value)} className="h-9" />
            </div>

            {/* Row 4: Waist Slab and Landing Depth */}
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Waist Slab D (mm)</Label>
              <Input type="number" value={inputs.waistDepth} onChange={(e) => handleNumChange('waistDepth', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Landing Depth (mm)</Label>
              <Input type="number" value={inputs.landingDepth} onChange={(e) => handleNumChange('landingDepth', e.target.value)} className="h-9" />
            </div>

            {/* Row 5: Floor Height and Total Going */}
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Floor Height</Label>
              <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
                {result.geometry.floorHeight.toFixed(2)} m
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Total Going</Label>
              <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
                {(result.geometry.going * 1000).toFixed(0)} mm
              </div>
            </div>

            {/* Row 6: Inclined Step Length and Effective Span */}
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Incl. Step Len.</Label>
              <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
                {result.geometry.stepInclinedLength.toFixed(1)} mm
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Eff. Span (Cl 33.1)</Label>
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
            <span className="text-sm font-bold text-slate-800">Materials</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground">Concrete</Label>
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
            <Label className="text-[10px] font-bold text-muted-foreground">Steel</Label>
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
            <span className="text-sm font-bold text-slate-800">Load Inputs</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground">Floor Finish</Label>
              <Input type="number" step="0.1" value={inputs.floorFinish} onChange={(e) => handleNumChange('floorFinish', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground">Live Load</Label>
              <Input type="number" step="0.1" value={inputs.liveLoad} onChange={(e) => handleNumChange('liveLoad', e.target.value)} className="h-9" />
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
