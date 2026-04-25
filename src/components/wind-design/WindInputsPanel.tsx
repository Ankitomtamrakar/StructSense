"use client"

import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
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
      {unit && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground">{unit}</span>}
    </div>
  </div>
);

export const GeometryCard = ({ inputs, setInputs }: { inputs: WindInputs, setInputs: (i: WindInputs) => void }) => {
  const handleNumChange = (field: keyof WindInputs, value: string) => {
    const n = parseFloat(value);
    setInputs({ ...inputs, [field]: isNaN(n) ? 0 : n });
  };

  return (
    <Card className="border rounded-xl bg-white/60 backdrop-blur-[10px] shadow-sm overflow-hidden border-border/60 h-full">
      <CardHeader className="px-5 py-4 border-b bg-slate-50/50">
        <div className="flex items-center gap-3">
          <Building2 className="h-4 w-4 text-blue-600" />
          <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-tight">Geometry & Profile</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5 pt-4 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Height (h)</Label>
            <div className="relative">
              <Input type="number" value={inputs.buildingHeight || ""} onChange={(e) => handleNumChange('buildingHeight', e.target.value)} className="h-9 pr-8 bg-white" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Floor Ht</Label>
            <div className="relative">
              <Input type="number" step="0.1" value={inputs.floorHeight || ""} onChange={(e) => handleNumChange('floorHeight', e.target.value)} className="h-9 pr-8 bg-white" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">No. of Storeys</Label>
            <div className="relative">
              <Input 
                type="number" 
                value={inputs.numberOfStoreys || ""} 
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 0;
                  setInputs({ ...inputs, numberOfStoreys: val, customHeights: [] });
                }} 
                className="h-9 bg-white" 
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">X Dimension</Label>
            <div className="relative">
              <Input type="number" value={inputs.buildingBreadth || ""} onChange={(e) => handleNumChange('buildingBreadth', e.target.value)} className="h-9 pr-8 bg-white" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Y Dimension</Label>
            <div className="relative">
              <Input type="number" value={inputs.buildingDepth || ""} onChange={(e) => handleNumChange('buildingDepth', e.target.value)} className="h-9 pr-8 bg-white" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export const WindParametersCard = ({ inputs, setInputs }: { inputs: WindInputs, setInputs: (i: WindInputs) => void }) => {
  const handleNumChange = (field: keyof WindInputs, value: string) => {
    const n = parseFloat(value);
    setInputs({ ...inputs, [field]: isNaN(n) ? 0 : n });
  };

  return (
    <Card className="border rounded-xl bg-white/60 backdrop-blur-[10px] shadow-sm overflow-hidden border-border/60 h-full">
      <CardHeader className="px-5 py-4 border-b bg-slate-50/50">
        <div className="flex items-center gap-3">
          <Wind className="h-4 w-4 text-emerald-600" />
          <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-tight">Wind Parameters</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5 pt-4 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5 col-span-2">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Basic Speed (Vb)</Label>
            <div className="relative">
              <Input type="number" value={inputs.basicWindSpeed || ""} onChange={(e) => handleNumChange('basicWindSpeed', e.target.value)} className="h-9 pr-12 bg-white" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m/s</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Terrain Cat.</Label>
            <Select value={inputs.terrainCategory.toString()} onValueChange={(v) => handleNumChange('terrainCategory', v)}>
              <SelectTrigger className="h-9 bg-white shadow-none rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Category 1</SelectItem>
                <SelectItem value="2">Category 2</SelectItem>
                <SelectItem value="3">Category 3</SelectItem>
                <SelectItem value="4">Category 4</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">k4 Factor</Label>
            <Input type="number" step="0.01" value={inputs.k4 || ""} onChange={(e) => handleNumChange('k4', e.target.value)} className="h-9 bg-white" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">k1 Factor</Label>
            <Input type="number" step="0.01" value={inputs.k1 || ""} onChange={(e) => handleNumChange('k1', e.target.value)} className="h-9 bg-white" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">k3 Factor</Label>
            <Input type="number" step="0.01" value={inputs.k3 || ""} onChange={(e) => handleNumChange('k3', e.target.value)} className="h-9 bg-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export const DetailedParametersCard = ({ inputs, setInputs, result }: { inputs: WindInputs, setInputs: (i: WindInputs) => void, result: WindResult | null }) => {
  const structureTypes: WindStructureType[] = [
    'Welded Steel Structures',
    'Bolted Steel Structures / RCC Structures',
    'Prestressed Concrete Structures'
  ];

  const handleSliderChange = (vals: number[]) => {
    const index = vals[0];
    const type = structureTypes[index];
    const damping = dampingMap[type] || 0.02;
    setInputs({
      ...inputs,
      structureType: type,
      dampingRatio: damping
    });
  };

  const currentIdx = structureTypes.indexOf(inputs.structureType);

  return (
    <Card className="border rounded-xl shadow-sm overflow-hidden border-border/60 h-full flex flex-col bg-white/60 backdrop-blur-[10px]">
      <CardHeader className="px-5 py-4 border-b bg-slate-50/50">
        <div className="flex items-center gap-3">
          <Activity className="h-4 w-4 text-primary" />
          <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-tight">Detailed Dynamic Parameters</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="px-5 py-6 space-y-6 flex-1 overflow-y-auto">
        <div className="grid grid-cols-1 gap-5">
          <div className="space-y-4">
            <h4 className="text-[11px] font-black text-primary/70 uppercase tracking-widest border-b pb-1">Structural Inputs</h4>
            
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Structure Type</Label>
              <div className="py-4 px-2">
                <Slider
                  value={[currentIdx === -1 ? 1 : currentIdx]}
                  min={0}
                  max={2}
                  step={1}
                  onValueChange={handleSliderChange}
                  className="cursor-pointer"
                />
                <div className="flex justify-between mt-3 text-[7px] font-black uppercase text-slate-400 tracking-tighter">
                  <div className={cn("flex flex-col items-start w-1/3 transition-colors", currentIdx === 0 ? "text-primary" : "")}>
                    <span>Welded</span>
                    <span>Steel</span>
                  </div>
                  <div className={cn("flex flex-col items-center w-1/3 transition-colors text-center", currentIdx === 1 ? "text-primary" : "")}>
                    <span>Bolted /</span>
                    <span>RCC</span>
                  </div>
                  <div className={cn("flex flex-col items-end w-1/3 transition-colors text-right", currentIdx === 2 ? "text-primary" : "")}>
                    <span>Prestressed</span>
                    <span>Concrete</span>
                  </div>
                </div>
              </div>
              <div className="h-9 flex items-center justify-center rounded-lg border border-dashed border-primary/30 bg-primary/5 text-[9px] font-black text-primary px-3 text-center leading-tight uppercase">
                {inputs.structureType}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Along Freq (fa_x)</Label>
                <div className="relative">
                  <Input 
                    type="number" 
                    step="0.01" 
                    value={inputs.naturalFrequencyX || ""} 
                    onChange={(e) => setInputs({ ...inputs, naturalFrequencyX: parseFloat(e.target.value) || 0 })}
                    className="h-9 font-bold text-xs pr-8 bg-white border-primary/30 shadow-sm" 
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground">Hz</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Across Freq (fa_y)</Label>
                <div className="relative">
                  <Input 
                    type="number" 
                    step="0.01" 
                    value={inputs.naturalFrequencyY || ""} 
                    onChange={(e) => setInputs({ ...inputs, naturalFrequencyY: parseFloat(e.target.value) || 0 })}
                    className="h-9 font-bold text-xs pr-8 bg-white border-primary/30 shadow-sm" 
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground">Hz</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Force Coefficient (Cf)</Label>
              <Input 
                type="number" 
                step="0.1" 
                value={inputs.cf || ""} 
                onChange={(e) => setInputs({ ...inputs, cf: parseFloat(e.target.value) || 0 })}
                className="h-9 font-bold text-xs bg-white border-primary/30 shadow-sm" 
              />
            </div>
          </div>

          {result && (
            <div className="space-y-4 pt-2">
              <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-widest border-b pb-1">Aerodynamic Factors</h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-5">
                <DisplayField label="Damping (β)" value={inputs.dampingRatio} clause="Table 36" />
                <DisplayField label="Avg Breadth (b_avg)" value={result.globalParams.b_avg.toFixed(2)} unit="m" />
                <DisplayField label="Zo" value={result.globalParams.z0.toFixed(3)} unit="m" clause="Cl. 6.3.2.1" />
                <DisplayField label="Iz,h" value={result.globalParams.iz_h.toFixed(4)} clause="Cl. 6.5" />
                <DisplayField label="r" value={result.globalParams.r.toFixed(2)} clause="Cl. 6.5" />
                <DisplayField label="gv" value={result.globalParams.gv.toFixed(2)} />
                <DisplayField label="Lh" value={result.globalParams.L_h.toFixed(2)} unit="m" />
                <DisplayField label="gR" value={result.globalParams.gR.toFixed(3)} />
                <DisplayField label="vzd,h" value={result.globalParams.vzd_h.toFixed(2)} unit="m/s" />
                <DisplayField label="Size Red. (S)" value={result.globalParams.S.toFixed(4)} />
                <DisplayField label="Reduced Freq (N)" value={result.globalParams.N.toFixed(4)} />
                <DisplayField label="Spectrum (E)" value={result.globalParams.E.toFixed(4)} />
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export const WindInputsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  return (
    <div className="space-y-6">
      <GeometryCard inputs={inputs} setInputs={setInputs} />
      <WindParametersCard inputs={inputs} setInputs={setInputs} />
      <DetailedParametersCard inputs={inputs} setInputs={setInputs} result={result} />
    </div>
  );
};
