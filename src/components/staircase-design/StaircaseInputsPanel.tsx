"use client"

import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { StaircaseInputs } from "@/lib/staircase-calculations";
import { Ruler, Layers, Weight } from "lucide-react";

interface Props {
  inputs: StaircaseInputs;
  setInputs: (i: StaircaseInputs) => void;
}

export const StaircaseInputsPanel: React.FC<Props> = ({ inputs, setInputs }) => {
  const handleNumChange = (field: keyof StaircaseInputs, value: string) => {
    const n = parseFloat(value);
    setInputs({ ...inputs, [field]: isNaN(n) ? 0 : n });
  };

  const numRisers = Math.round((inputs.floorHeight * 1000) / inputs.riser) || 0;
  const numTreads = Math.max(0, numRisers - 1);
  const totalGoing = (numTreads * inputs.tread);

  return (
    <Accordion type="multiple" defaultValue={["geometry", "materials", "loads"]} className="w-full space-y-4">
      <AccordionItem value="geometry" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <Ruler className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-bold text-slate-800">Geometry & Config</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Type</Label>
              <Select value={inputs.type} onValueChange={(v: any) => setInputs({...inputs, type: v})}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="dog-legged">Dog-legged</SelectItem>
                  <SelectItem value="straight">Straight</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Floor Height (m)</Label>
              <Input type="number" step="0.1" value={inputs.floorHeight} onChange={(e) => handleNumChange('floorHeight', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Width (mm)</Label>
              <Input type="number" value={inputs.width} onChange={(e) => handleNumChange('width', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Riser (mm)</Label>
              <Input type="number" value={inputs.riser} onChange={(e) => handleNumChange('riser', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Tread (mm)</Label>
              <Input type="number" value={inputs.tread} onChange={(e) => handleNumChange('tread', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Waist Slab D (mm)</Label>
              <Input type="number" value={inputs.waistDepth} onChange={(e) => handleNumChange('waistDepth', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Landing Depth (mm)</Label>
              <Input type="number" value={inputs.landingDepth} onChange={(e) => handleNumChange('landingDepth', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Bottom Landing (mm)</Label>
              <Input type="number" value={inputs.landingBottom} onChange={(e) => handleNumChange('landingBottom', e.target.value)} className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Top Landing (mm)</Label>
              <Input type="number" value={inputs.landingTop} onChange={(e) => handleNumChange('landingTop', e.target.value)} className="h-9" />
            </div>
          </div>
          
          <div className="bg-slate-50 p-3 rounded-lg border border-dashed text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground font-medium">No. of Risers:</span>
              <span className="font-bold text-primary">{numRisers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-medium">No. of Treads:</span>
              <span className="font-bold text-primary">{numTreads}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-medium">Total Going:</span>
              <span className="font-bold text-primary">{totalGoing} mm</span>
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
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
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
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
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
