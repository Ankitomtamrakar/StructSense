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
      <AccordionItem value="geometry" className="border rounded-xl bg-white shadow-sm overflow-hidden">
        <AccordionTrigger className="px-5 py-4 hover:no-underline">
          <div className="flex items-center gap-3">
            <Ruler className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-bold text-slate-800">Geometry</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold uppercase">Span (m)</Label>
            <Input type="number" value={inputs.span} onChange={(e) => handleNumChange('span', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold uppercase">Width (mm)</Label>
            <Input type="number" value={inputs.width} onChange={(e) => handleNumChange('width', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold uppercase">Depth (mm)</Label>
            <Input type="number" value={inputs.depth} onChange={(e) => handleNumChange('depth', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold uppercase">Cover (mm)</Label>
            <Input type="number" value={inputs.clearCover} onChange={(e) => handleNumChange('clearCover', e.target.value)} />
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="materials" className="border rounded-xl bg-white shadow-sm overflow-hidden">
        <AccordionTrigger className="px-5 py-4 hover:no-underline">
          <div className="flex items-center gap-3">
            <Layers className="h-4 w-4 text-emerald-600" />
            <span className="text-sm font-bold text-slate-800">Materials</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5 grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold uppercase">fck (N/mm²)</Label>
            <Input type="number" value={inputs.concreteGrade} onChange={(e) => handleNumChange('concreteGrade', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold uppercase">fy (N/mm²)</Label>
            <Input type="text" value={inputs.steelGrade} onChange={(e) => setInputs({...inputs, steelGrade: e.target.value})} />
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="loads" className="border rounded-xl bg-white shadow-sm overflow-hidden">
        <AccordionTrigger className="px-5 py-4 hover:no-underline">
          <div className="flex items-center gap-3">
            <Weight className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-bold text-slate-800">Loads</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold uppercase">UDL (kN/m)</Label>
            <Input type="number" value={inputs.udl} onChange={(e) => handleNumChange('udl', e.target.value)} />
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
