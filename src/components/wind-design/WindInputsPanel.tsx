"use client"

import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { WindInputs, WindResult, WindStructureType } from "@/lib/wind-calculations";
import { Wind, Activity, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  inputs: WindInputs;
  setInputs: (i: WindInputs) => void;
  result: WindResult | null;
}

const dampingMap: Record<WindStructureType, number> = {
  'Welded Steel Structures': 0.01,
  'Bolted Steel Structures / RCC Structures': 0.02,
  'Prestressed Concrete Structures': 0.016,
};

const DisplayField = ({ label, value, unit, clause }: { label: string, value: string | number, unit?: string, clause?: string }) => (
  <div className="space-y-1.5 opacity-90">
    <div className="flex justify-between items-center h-4">
      <Label className="text-[10px] font-bold text-muted-foreground uppercase">{label}</Label>
      {clause && <span className="text-[8px] font-black text-primary/50 uppercase tracking-tighter">{clause}</span>}
    </div>
    <div className="relative">
      <Input 
        value={value} 
        readOnly 
        className="h-9 bg-primary/5 border-dashed border-primary/20 font-bold text-slate-700 text-xs cursor-default pointer-events-none" 
      />
      {unit && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground uppercase">{unit}</span>}
    </div>
  </div>
);

export const WindInputsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const handleNumChange = (field: keyof WindInputs, value: string) => {
    const n = parseFloat(value);
    setInputs({ ...inputs, [field]: isNaN(n) ? 0 : n });
  };

  const handleStructureTypeChange = (value: WindStructureType) => {
    setInputs({
      ...inputs,
      structureType: value,
      dampingRatio: dampingMap[value] || inputs.dampingRatio
    });
  };

  return (
    <div className="space-y-6">
      <Accordion type="multiple" defaultValue={["geometry", "wind"]} className="w-full space-y-4">
        {/* 1. GEOMETRY */}
        <AccordionItem value="geometry" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
          <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
            <div className="flex items-center gap-3">
              <Building2 className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-bold text-slate-800 uppercase tracking-tight">Geometry & Profile</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-5 pt-2 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Height (h)</Label>
                <div className="relative">
                  <Input type="number" value={inputs.buildingHeight} onChange={(e) => handleNumChange('buildingHeight', e.target.value)} className="h-9 pr-8 bg-white" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Floor Ht</Label>
                <div className="relative">
                  <Input type="number" step="0.1" value={inputs.floorHeight} onChange={(e) => handleNumChange('floorHeight', e.target.value)} className="h-9 pr-8 bg-white" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase">X Dimension</Label>
                <div className="relative">
                  <Input type="number" value={inputs.buildingBreadth} onChange={(e) => handleNumChange('buildingBreadth', e.target.value)} className="h-9 pr-8 bg-white" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Y Dimension</Label>
                <div className="relative">
                  <Input type="number" value={inputs.buildingDepth} onChange={(e) => handleNumChange('buildingDepth', e.target.value)} className="h-9 pr-8 bg-white" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* 2. WIND DATA */}
        <AccordionItem value="wind" className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
          <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
            <div className="flex items-center gap-3">
              <Wind className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-bold text-slate-800 uppercase tracking-tight">Wind Parameters</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-5 pt-2 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Basic Speed (Vb)</Label>
                <div className="relative">
                  <Input type="number" value={inputs.basicWindSpeed} onChange={(e) => handleNumChange('basicWindSpeed', e.target.value)} className="h-9 pr-12 bg-white" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m/s</span>
                </div>
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Terrain Cat.</Label>
                <Select value={inputs.terrainCategory.toString()} onValueChange={(v) => handleNumChange('terrainCategory', v)}>
                  <SelectTrigger className="h-9 bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Category 1</SelectItem>
                    <SelectItem value="2">Category 2</SelectItem>
                    <SelectItem value="3">Category 3</SelectItem>
                    <SelectItem value="4">Category 4</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Prob. Factor (k1)</Label>
                <Input type="number" step="0.01" value={inputs.k1} onChange={(e) => handleNumChange('k1', e.target.value)} className="h-9 bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Topo Factor (k3)</Label>
                <Input type="number" step="0.01" value={inputs.k3} onChange={(e) => handleNumChange('k3', e.target.value)} className="h-9 bg-white" />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Import. Factor (k4)</Label>
                <Input type="number" step="0.01" value={inputs.k4} onChange={(e) => handleNumChange('k4', e.target.value)} className="h-9 bg-white" />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* DETAILED DYNAMIC PARAMETERS CARD */}
      {result && (
        <Card className="border rounded-xl bg-white shadow-sm overflow-hidden border-border/60">
          <CardHeader className="px-5 py-4 border-b bg-slate-50/50">
            <div className="flex items-center gap-3">
              <Activity className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-tight">Dynamic Analysis Inputs</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="px-5 py-6 space-y-6">
            <div className="grid grid-cols-1 gap-5">
              {/* EDITABLE INPUTS GROUP */}
              <div className="space-y-4">
                <h4 className="text-[9px] font-black text-primary/60 uppercase tracking-widest border-b pb-1">Structural Inputs (Editable)</h4>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-muted-foreground uppercase">Structure Type</Label>
                  <Select 
                    value={inputs.structureType} 
                    onValueChange={(v) => handleStructureTypeChange(v as WindStructureType)}
                  >
                    <SelectTrigger className="h-9 font-bold text-xs bg-white border-primary/30 shadow-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Welded Steel Structures">Welded Steel Structures</SelectItem>
                      <SelectItem value="Bolted Steel Structures / RCC Structures">Bolted Steel Structures / RCC Structures</SelectItem>
                      <SelectItem value="Prestressed Concrete Structures">Prestressed Concrete Structures</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Nat. Freq in X (Along)</Label>
                    <div className="relative">
                      <Input type="number" step="0.01" value={inputs.naturalFrequencyX} onChange={(e) => handleNumChange('naturalFrequencyX', e.target.value)} className="h-9 font-bold text-xs pr-8 bg-white border-primary/30 shadow-sm" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground uppercase">Hz</span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Nat. Freq in Y (Across)</Label>
                    <div className="relative">
                      <Input type="number" step="0.01" value={inputs.naturalFrequencyY} onChange={(e) => handleNumChange('naturalFrequencyY', e.target.value)} className="h-9 font-bold text-xs pr-8 bg-white border-primary/30 shadow-sm" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground uppercase">Hz</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-muted-foreground uppercase">Force Coefficient (Cf)</Label>
                  <Input 
                    type="number" 
                    step="0.1" 
                    value={inputs.cf} 
                    onChange={(e) => handleNumChange('cf', e.target.value)} 
                    className="h-9 font-bold text-xs bg-white border-primary/30 shadow-sm" 
                  />
                  <p className="text-[8px] text-muted-foreground italic">Dependent on aspect ratio and plan shape.</p>
                </div>
              </div>

              {/* CALCULATED RESULTS GROUP */}
              <div className="space-y-4 pt-2">
                <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b pb-1">Aerodynamic Factors (Calculated)</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <DisplayField label="Damping (β)" value={inputs.dampingRatio} clause="Table 36" />
                  <DisplayField label="Avg Breadth (b_avg)" value={result.globalParams.b_avg.toFixed(2)} unit="m" />
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <DisplayField label="AERODYNAMIC ROUGHNESS HEIGHT (Zo)" value={result.globalParams.z0.toFixed(3)} unit="m" clause="Cl. 6.3.2.1" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <DisplayField label="Turbulence Intensity (Iz,h)" value={result.globalParams.iz_h.toFixed(4)} clause="Cl. 6.5" />
                  <DisplayField label="Roughness Factor (r)" value={result.globalParams.r.toFixed(2)} clause="Cl. 6.5" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <DisplayField label="Upwind Peak factor" value={result.globalParams.gv.toFixed(2)} />
                  <DisplayField label="Turbulence Scale (Lh)" value={result.globalParams.L_h.toFixed(2)} unit="m" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <DisplayField label="Resonant Peak (gR)" value={result.globalParams.gR.toFixed(3)} />
                  <DisplayField label="Mean Speed at h (vzd,h)" value={result.globalParams.vzd_h.toFixed(2)} unit="m/s" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <DisplayField label="Size Red. (S)" value={result.globalParams.S.toFixed(4)} />
                  <DisplayField label="Reduced Freq (N)" value={result.globalParams.N.toFixed(4)} />
                  <DisplayField label="Spectrum (E)" value={result.globalParams.E.toFixed(4)} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
