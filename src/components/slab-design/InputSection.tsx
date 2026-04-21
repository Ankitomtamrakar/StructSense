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
  { id: 1, name: "Case 1 - Interior Panels" },
  { id: 2, name: "Case 2 - One Short Edge Discontinuous" },
  { id: 3, name: "Case 3 - One Long Edge Discontinuous" },
  { id: 4, name: "Case 4 - Two Adjacent Edges Discontinuous" },
  { id: 5, name: "Case 5 - Two Short Edges Discontinuous" },
  { id: 6, name: "Case 6 - Two Long Edges Discontinuous" },
  { id: 7, name: "Case 7 - Three Edges Discontinuous (One Long Edge Cont.)" },
  { id: 8, name: "Case 8 - Three Edges Discontinuous (One Short Edge Cont.)" },
  { id: 9, name: "Case 9 - Four Edges Discontinuous" },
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

  let relevantBarDia = 10;
  if (inputs.slabType === 'one-way') relevantBarDia = inputs.provided.oneWaySpan.dia;
  else if (inputs.slabType === 'two-way') relevantBarDia = inputs.provided.twoWaySpanX.dia;
  else if (inputs.slabType === 'cantilever') relevantBarDia = inputs.provided.cantileverMain.dia;

  const calculatedEffectiveDepth = inputs.totalDepth - inputs.clearCover - (relevantBarDia / 2);
  const effectiveSpan = inputs.lx + (calculatedEffectiveDepth / 2000);

  return (
    <div className="space-y-6">
      <Accordion type="multiple" defaultValue={["geometry", "materials", "loads"]} className="w-full space-y-5">
        {/* A. Geometry */}
        <AccordionItem value="geometry" className="border rounded-2xl bg-white/70 backdrop-blur-[5px] shadow-[0_8px_20px_-6px_rgba(0,0,0,0.05)] overflow-hidden border-slate-400/20">
          <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-slate-50/50 transition-colors">
            <div className="flex items-center gap-3 text-left">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                <Ruler className="h-4 w-4" />
              </div>
              <span className="text-sm font-black text-slate-700 tracking-tight uppercase">GEOMETRY & CONFIG</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-5 pt-2">
            <div className="grid grid-cols-1 gap-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="slabId" className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Slab ID</Label>
                  <Input id="slabId" value={inputs.slabId} onChange={(e) => handleChange('slabId', e.target.value)} className="h-9 text-xs font-bold" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Boundary / Type</Label>
                  {inputs.slabType === 'one-way' ? (
                    <Select value={inputs.condition} onValueChange={(v) => handleChange('condition', v)}>
                      <SelectTrigger className="h-9 text-xs font-bold"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="simply-supported">Simply Supported</SelectItem>
                        <SelectItem value="continuous">Continuous</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : inputs.slabType === 'two-way' ? (
                    <Select value={inputs.twoWayCondition.toString()} onValueChange={(v) => handleChange('twoWayCondition', parseInt(v))}>
                      <SelectTrigger className="h-9 text-xs font-bold"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {TWO_WAY_CASES.map(c => (
                          <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="h-9 px-3 flex items-center rounded-lg border border-dashed border-primary/30 bg-primary/5 text-[10px] font-black text-primary uppercase">
                      Cantilever Slab
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="lx" className="text-[10px] font-black text-slate-400 tracking-widest uppercase">
                    {inputs.slabType === 'cantilever' ? 'Span (L)' : <>Short Span (L<sub>x</sub>)</>}
                  </Label>
                  <div className="relative">
                    <Input id="lx" type="number" step="0.1" value={inputs.lx} onChange={(e) => handleNumChange('lx', e.target.value)} className="h-9 pr-8 text-xs font-bold" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground uppercase">m</span>
                  </div>
                </div>
                
                {inputs.slabType === 'two-way' && (
                  <div className="space-y-1.5">
                    <Label htmlFor="ly" className="text-[10px] font-black text-slate-400 tracking-widest uppercase">
                      Long Span (L<sub>y</sub>)
                    </Label>
                    <div className="relative">
                      <Input id="ly" type="number" step="0.1" value={inputs.ly} onChange={(e) => handleNumChange('ly', e.target.value)} className="h-9 pr-8 text-xs font-bold" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground uppercase">m</span>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="depth" className="text-[10px] font-black text-slate-400 tracking-widest uppercase">
                    {inputs.slabType === 'cantilever' ? 'Support Depth (D)' : 'Total Depth (D)'}
                  </Label>
                  <div className="relative">
                    <Input id="depth" type="number" value={inputs.totalDepth} onChange={(e) => handleNumChange('totalDepth', e.target.value)} className="h-9 pr-10 text-xs font-bold" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground uppercase">mm</span>
                  </div>
                </div>

                {inputs.slabType === 'cantilever' && (
                  <div className="space-y-1.5">
                    <Label htmlFor="depthEdge" className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Edge Depth (D')</Label>
                    <div className="relative">
                      <Input id="depthEdge" type="number" value={inputs.totalDepthEdge} onChange={(e) => handleNumChange('totalDepthEdge', e.target.value)} className="h-9 pr-10 text-xs font-bold" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground uppercase">mm</span>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="clearCover" className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Clear Cover</Label>
                  <div className="relative">
                    <Input id="clearCover" type="number" value={inputs.clearCover} onChange={(e) => handleNumChange('clearCover', e.target.value)} className="h-9 pr-10 text-xs font-bold" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground uppercase">mm</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Eff. Depth (d)</Label>
                  <div className="h-9 px-3 flex items-center rounded-lg border border-dashed border-primary/20 bg-primary/5 text-xs font-black text-primary">
                    {calculatedEffectiveDepth.toFixed(1)} mm
                  </div>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* B. Materials */}
        <AccordionItem value="materials" className="border rounded-2xl bg-white/70 backdrop-blur-[5px] shadow-[0_8px_20px_-6px_rgba(0,0,0,0.05)] overflow-hidden border-slate-400/20">
          <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-slate-50/50 transition-colors">
            <div className="flex items-center gap-3 text-left">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100">
                <Layers className="h-4 w-4" />
              </div>
              <span className="text-sm font-black text-slate-700 tracking-tight uppercase">MATERIAL PROPERTIES</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-5 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Concrete Grade</Label>
                <Select value={inputs.concreteGrade.toString()} onValueChange={(v) => handleNumChange('concreteGrade', v)}>
                  <SelectTrigger className="h-9 text-xs font-bold"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CONCRETE_GRADES.map(grade => (
                      <SelectItem key={grade} value={grade}>M{grade}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Steel Grade</Label>
                <Select value={inputs.steelGrade} onValueChange={(v) => handleChange('steelGrade', v)}>
                  <SelectTrigger className="h-9 text-xs font-bold"><SelectValue /></SelectTrigger>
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
        <AccordionItem value="loads" className="border rounded-2xl bg-white/70 backdrop-blur-[5px] shadow-[0_8px_20px_-6px_rgba(0,0,0,0.05)] overflow-hidden border-slate-400/20">
          <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-slate-50/50 transition-colors">
            <div className="flex items-center gap-3 text-left">
              <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-100">
                <Weight className="h-4 w-4" />
              </div>
              <span className="text-sm font-black text-slate-700 tracking-tight uppercase">LOAD INTENSITY</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-5 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Self Weight</Label>
                <div className="h-9 px-3 flex items-center rounded-lg border border-dashed border-primary/20 bg-primary/5 text-xs font-black text-primary">
                  {result?.loads.selfWeight.toFixed(2)} kN/m²
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ff" className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Floor Finish</Label>
                <div className="relative">
                  <Input id="ff" type="number" step="0.1" value={inputs.floorFinish} onChange={(e) => handleNumChange('floorFinish', e.target.value)} className="h-9 pr-14 text-xs font-bold" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground uppercase">kN/m²</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ll" className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Live Load</Label>
                <div className="relative">
                  <Input id="ll" type="number" step="0.1" value={inputs.liveLoad} onChange={(e) => handleNumChange('liveLoad', e.target.value)} className="h-9 pr-14 text-xs font-bold" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground uppercase">kN/m²</span>
                </div>
              </div>

              {inputs.slabType === 'cantilever' ? (
                <div className="space-y-1.5">
                  <Label htmlFor="edgeLoad" className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Edge Load (wr)</Label>
                  <div className="relative">
                    <Input id="edgeLoad" type="number" step="0.1" value={inputs.edgeLoad} onChange={(e) => handleNumChange('edgeLoad', e.target.value)} className="h-9 pr-14 text-xs font-bold" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground uppercase">kN/m</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="pl" className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Partition Load</Label>
                  <div className="relative">
                    <Input id="pl" type="number" step="0.1" value={inputs.partitionLoad} onChange={(e) => handleNumChange('partitionLoad', e.target.value)} className="h-9 pr-14 text-xs font-bold" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground uppercase">kN/m²</span>
                  </div>
                </div>
              )}

              <div className="col-span-2 bg-primary/5 p-4 rounded-xl border border-primary/20 flex flex-col items-center gap-1 mt-2 shadow-[inset_0_1px_4px_rgba(37,99,235,0.05)]">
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
