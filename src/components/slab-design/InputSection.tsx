"use client"

import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { SlabInputs, DesignResult } from "@/lib/slab-calculations";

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

export const InputSection: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const handleChange = (field: keyof SlabInputs, value: any) => {
    setInputs({ ...inputs, [field]: value });
  };

  const handleNumChange = (field: keyof SlabInputs, value: string) => {
    const n = parseFloat(value);
    setInputs({ ...inputs, [field]: isNaN(n) ? 0 : n });
  };

  // Calculate Effective Depth (d) for display in InputSection
  // d = Overall Depth (D) - Clear Cover - Main Bar Dia / 2
  const calculatedEffectiveDepth = inputs.totalDepth - inputs.clearCover - (inputs.barDia / 2);

  return (
    <div className="space-y-6">
      <Accordion type="multiple" defaultValue={["geometry", "materials", "loads"]} className="w-full space-y-4">
        <AccordionItem value="geometry" className="border rounded-lg bg-card shadow-sm overflow-hidden">
          <AccordionTrigger className="px-6 hover:no-underline hover:bg-muted/50 transition-colors">
            <span className="text-lg font-semibold text-[#476680]">A. Geometry Inputs</span>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="slabId">Slab ID</Label>
                <Input id="slabId" value={inputs.slabId} onChange={(e) => handleChange('slabId', e.target.value)} />
              </div>
              
              <div className="space-y-2">
                <Label>Slab Condition / Case</Label>
                {inputs.slabType === 'one-way' ? (
                  <Select value={inputs.condition} onValueChange={(v) => handleChange('condition', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="simply-supported">Simply Supported</SelectItem>
                      <SelectItem value="continuous">Continuous</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Select value={inputs.twoWayCondition.toString()} onValueChange={(v) => handleChange('twoWayCondition', parseInt(v))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TWO_WAY_CASES.map(c => (
                        <SelectItem key={c.id} value={c.id.toString()}>{c.id}. {c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="lx">Short Span (Lx)</Label>
                <div className="relative">
                  <Input 
                    id="lx" type="number" step="0.1" 
                    value={inputs.lx} 
                    onChange={(e) => handleNumChange('lx', e.target.value)} 
                    className="pr-8"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">m</span>
                </div>
              </div>

              {inputs.slabType === 'two-way' && (
                <div className="space-y-2">
                  <Label htmlFor="ly">Long Span (Ly)</Label>
                  <div className="relative">
                    <Input 
                      id="ly" type="number" step="0.1" 
                      value={inputs.ly} 
                      onChange={(e) => handleNumChange('ly', e.target.value)} 
                      className="pr-8"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">m</span>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="depth">Overall Depth (D)</Label>
                <div className="relative">
                  <Input 
                    id="depth" type="number" 
                    value={inputs.totalDepth} 
                    onChange={(e) => handleNumChange('totalDepth', e.target.value)} 
                    className="pr-10"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">mm</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="clearCover">Clear Cover</Label>
                <div className="relative">
                  <Input 
                    id="clearCover" type="number" 
                    value={inputs.clearCover} 
                    onChange={(e) => handleNumChange('clearCover', e.target.value)} 
                    className="pr-10"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">mm</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="barDia">Main Bar Dia (for depth calc)</Label>
                <div className="relative">
                  <Input 
                    id="barDia" type="number" 
                    value={inputs.barDia} 
                    onChange={(e) => handleNumChange('barDia', e.target.value)} 
                    className="pr-10"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">mm</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="effDepthDisplay">Effective Depth (d)</Label>
                <div className="relative">
                  <Input 
                    id="effDepthDisplay" 
                    readOnly 
                    value={calculatedEffectiveDepth} 
                    className="bg-muted pr-10 font-bold text-primary"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">mm</span>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="materials" className="border rounded-lg bg-card shadow-sm overflow-hidden">
          <AccordionTrigger className="px-6 hover:no-underline hover:bg-muted/50 transition-colors">
            <span className="text-lg font-semibold text-[#476680]">B. Material Properties</span>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Grade of Concrete</Label>
                <Select value={inputs.concreteGrade.toString()} onValueChange={(v) => handleNumChange('concreteGrade', v)}>
                  <SelectTrigger><SelectValue placeholder="Select Grade" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="20">M20</SelectItem>
                    <SelectItem value="25">M25</SelectItem>
                    <SelectItem value="30">M30</SelectItem>
                    <SelectItem value="35">M35</SelectItem>
                    <SelectItem value="40">M40</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Grade of Steel</Label>
                <Select value={inputs.steelGrade} onValueChange={(v) => handleChange('steelGrade', v)}>
                  <SelectTrigger><SelectValue placeholder="Select Grade" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="415">Fe415</SelectItem>
                    <SelectItem value="500">Fe500</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="loads" className="border rounded-lg bg-card shadow-sm overflow-hidden">
          <AccordionTrigger className="px-6 hover:no-underline hover:bg-muted/50 transition-colors">
            <span className="text-lg font-semibold text-[#476680]">C. Load Inputs</span>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Self Weight (Auto)</Label>
                <div className="relative">
                  <Input readOnly value={((inputs.totalDepth / 1000) * 25).toFixed(3)} className="bg-muted pr-16" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">kN/m²</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="floorFinish">Floor Finish</Label>
                <div className="relative">
                  <Input id="floorFinish" type="number" step="0.1" value={inputs.floorFinish} onChange={(e) => handleNumChange('floorFinish', e.target.value)} className="pr-16" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">kN/m²</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="liveLoad">Live Load</Label>
                <div className="relative">
                  <Input id="liveLoad" type="number" step="0.1" value={inputs.liveLoad} onChange={(e) => handleNumChange('liveLoad', e.target.value)} className="pr-16" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">kN/m²</span>
                </div>
              </div>
              <div className="space-y-2 md:col-span-1">
                <Label>Factored Load</Label>
                <div className="relative">
                  <Input readOnly value={result?.loads.factoredLoad.toFixed(3) || "0.000"} className="bg-primary/5 border-primary/30 text-primary font-bold pr-16" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-primary/70 font-bold pointer-events-none">kN/m²</span>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};
