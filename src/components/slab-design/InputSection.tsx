"use client"

import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { SlabInputs, DesignResult } from "@/lib/slab-calculations";
import { Ruler, Layers, Weight } from "lucide-react";

interface Props {
  inputs: SlabInputs;
  setInputs: (i: SlabInputs) => void;
  result?: DesignResult | null;
}

const TWO_WAY_CASES = [
  { id: 1, name: "Interior Panels" },
  { id: 2, name: "One Short Edge Discontinuous" },
  { id: 3, name: "One Long Edge Discontinuous" },
  { id: 4, name: "Two Adjacent Edges Discontinuous" },
  { id: 5, name: "Two Short Edges Discontinuous" },
  { id: 6, name: "Two Long Edges Discontinuous" },
  { id: 7, name: "Three Edges Discontinuous (One Long Edge Cont.)" },
  { id: 8, name: "Three Edges Discontinuous (One Short Edge Cont.)" },
  { id: 9, name: "Four Edges Discontinuous" },
];

const CONCRETE_GRADES = ["20", "25", "30", "35", "40", "45", "50"];

export const InputSection: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const handleChange = (field: keyof SlabInputs, value: any) => {
    setInputs({ ...inputs, [field]: value });
  };

  const handleNumChange = (field: keyof SlabInputs, value: string) => {
    const n = parseFloat(value);
    setInputs({ ...inputs, [field]: isNaN(n) ? 0 : n });
  };

  const relevantBarDia = inputs.slabType === 'one-way' 
    ? inputs.provided.oneWaySpan.dia 
    : inputs.provided.twoWaySpanX.dia;
  const calculatedEffectiveDepth = inputs.totalDepth - inputs.clearCover - (relevantBarDia / 2);

  return (
    <div className="space-y-4">
      <Accordion type="multiple" defaultValue={["geometry", "materials", "loads"]} className="w-full space-y-4">
        {/* A. Geometry */}
        <AccordionItem value="geometry" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
          <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                <Ruler className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-slate-800 tracking-tight">Geometry & Config</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-5 pt-2">
            <div className="grid grid-cols-1 gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="slabId" className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Slab ID</Label>
                  <Input id="slabId" value={inputs.slabId} onChange={(e) => handleChange('slabId', e.target.value)} className="h-9 text-sm" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Boundary</Label>
                  {inputs.slabType === 'one-way' ? (
                    <Select value={inputs.condition} onValueChange={(v) => handleChange('condition', v)}>
                      <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="simply-supported">Simply Supported</SelectItem>
                        <SelectItem value="continuous">Continuous</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Select value={inputs.twoWayCondition.toString()} onValueChange={(v) => handleChange('twoWayCondition', parseInt(v))}>
                      <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {TWO_WAY_CASES.map(c => (
                          <SelectItem key={c.id} value={c.id.toString()}>Case {c.id}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>

              {inputs.slabType === 'one-way' ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="lx" className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                        Short Span (L<sub>x</sub>)
                      </Label>
                      <div className="relative">
                        <Input id="lx" type="number" step="0.1" value={inputs.lx} onChange={(e) => handleNumChange('lx', e.target.value)} className="h-9 pr-8 text-sm" />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="depth" className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Total Depth (D)</Label>
                      <div className="relative">
                        <Input id="depth" type="number" value={inputs.totalDepth} onChange={(e) => handleNumChange('totalDepth', e.target.value)} className="h-9 pr-10 text-sm" />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="clearCover" className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Clear Cover</Label>
                      <div className="relative">
                        <Input id="clearCover" type="number" value={inputs.clearCover} onChange={(e) => handleNumChange('clearCover', e.target.value)} className="h-9 pr-10 text-sm" />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Eff. Depth (d)</Label>
                      <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
                        {calculatedEffectiveDepth.toFixed(1)} mm
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="lx" className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                        Short Span (L<sub>x</sub>)
                      </Label>
                      <div className="relative">
                        <Input id="lx" type="number" step="0.1" value={inputs.lx} onChange={(e) => handleNumChange('lx', e.target.value)} className="h-9 pr-8 text-sm" />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ly" className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                        Long Span (L<sub>y</sub>)
                      </Label>
                      <div className="relative">
                        <Input id="ly" type="number" step="0.1" value={inputs.ly} onChange={(e) => handleNumChange('ly', e.target.value)} className="h-9 pr-8 text-sm" />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="depth" className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Total Depth (D)</Label>
                      <div className="relative">
                        <Input id="depth" type="number" value={inputs.totalDepth} onChange={(e) => handleNumChange('totalDepth', e.target.value)} className="h-9 pr-10 text-sm" />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="clearCover" className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Clear Cover</Label>
                      <div className="relative">
                        <Input id="clearCover" type="number" value={inputs.clearCover} onChange={(e) => handleNumChange('clearCover', e.target.value)} className="h-9 pr-10 text-sm" />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">mm</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-2">
                    <div className="bg-slate-50 p-3 rounded-lg border border-dashed flex justify-between items-center">
                      <span className="text-xs font-medium text-slate-500">Calculated Eff. Depth (d):</span>
                      <span className="text-sm font-bold text-primary">{calculatedEffectiveDepth.toFixed(1)} mm</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* B. Materials */}
        <AccordionItem value="materials" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
          <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Layers className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-slate-800 tracking-tight">Material Properties</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-5 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Concrete Grade</Label>
                <Select value={inputs.concreteGrade.toString()} onValueChange={(v) => handleNumChange('concreteGrade', v)}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CONCRETE_GRADES.map(grade => (
                      <SelectItem key={grade} value={grade}>M{grade}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Steel Grade</Label>
                <Select value={inputs.steelGrade} onValueChange={(v) => handleChange('steelGrade', v)}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="415">Fe415</SelectItem>
                    <SelectItem value="500">Fe500</SelectItem>
                    <SelectItem value="550">Fe550</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* C. Loads */}
        <AccordionItem value="loads" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
          <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                <Weight className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-slate-800 tracking-tight">Load Intensity</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-5 pt-2">
            <div className="grid grid-cols-1 gap-4">
              <div className="grid grid-cols-2 gap-3">
                {/* Self Weight (Calculated, read-only) */}
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Self Weight</Label>
                  <div className="relative">
                    <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
                      {((inputs.totalDepth / 1000) * 25).toFixed(2)}
                    </div>
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground uppercase">kN/m²</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Floor Finish</Label>
                  <div className="relative">
                    <Input type="number" step="0.1" value={inputs.floorFinish} onChange={(e) => handleNumChange('floorFinish', e.target.value)} className="h-9 pr-14 text-sm" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground uppercase">kN/m²</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Live Load</Label>
                  <div className="relative">
                    <Input type="number" step="0.1" value={inputs.liveLoad} onChange={(e) => handleNumChange('liveLoad', e.target.value)} className="h-9 pr-14 text-sm" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground uppercase">kN/m²</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Partition Load</Label>
                  <div className="relative">
                    <Input type="number" step="0.1" value={inputs.partitionLoad} onChange={(e) => handleNumChange('partitionLoad', e.target.value)} className="h-9 pr-14 text-sm" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground uppercase">kN/m²</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex flex-col items-center gap-1">
                <span className="text-[10px] font-black uppercase text-primary tracking-widest">Factored Design Load (w<sub>u</sub>)</span>
                <span className="text-2xl font-black text-primary leading-none">
                  {result?.loads.factoredLoad.toFixed(2) || "0.00"}
                  <span className="text-xs ml-1 font-bold">kN/m²</span>
                </span>
                <span className="text-[9px] text-primary/60 font-medium">Auto-calculated using 1.5γ factor</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};
