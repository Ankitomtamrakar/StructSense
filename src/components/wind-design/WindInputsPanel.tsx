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
  <div className="space-y-1">
    <div className="flex justify-between items-center h-4">
      <Label className="text-[10px] font-bold text-muted-foreground uppercase">{label}</Label>
      {clause && <span className="text-[8px] font-black text-primary/50 uppercase tracking-tighter">{clause}</span>}
    </div>
    <div className="relative">
      <Input 
        value={value} 
        readOnly 
        className="h-8 bg-primary/5 border-dashed border-primary/20 font-bold text-slate-700 text-[11px] cursor-default pointer-events-none" 
      />
      {unit && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] font-bold text-muted-foreground">{unit}</span>}
    </div>
  </div>
);

export const GeometryCard = ({ inputs, setInputs }: { inputs: WindInputs, setInputs: (i: WindInputs) => void }) => {
  const handleNumChange = (field: keyof WindInputs, value: string) => {
    const n = parseFloat(value);
    setInputs({ ...inputs, [field]: isNaN(n) ? 0 : n });
  };

  return (
    <Card className="border rounded-xl bg-white/60 backdrop-blur-[10px] shadow-sm overflow-hidden border-border/60">
      <CardHeader className="px-5 py-3 border-b bg-slate-50/50">
        <div className="flex items-center gap-3">
          <Building2 className="h-3.5 w-3.5 text-blue-600" />
          <CardTitle className="text-xs font-bold text-slate-800 uppercase tracking-tight">Geometry & Profile</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5 pt-4 space-y-4">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Height (h)</Label>
            <div className="relative">
              <Input type="number" value={inputs.buildingHeight || ""} onChange={(e) => handleNumChange('buildingHeight', e.target.value)} className="h-9 pr-8 bg-white" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Floor Ht</Label>
            <div className="relative">
              <Input type="number" step="0.1" value={inputs.floorHeight || ""} onChange={(e) => handleNumChange('floorHeight', e.target.value)} className="h-9 pr-8 bg-white" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">No. of Storeys</Label>
            <Input 
              type="number" 
              value={inputs.numberOfStoreys || ""} 
              onChange={(e) => setInputs({ ...inputs, numberOfStoreys: parseInt(e.target.value) || 0, customHeights: [] })} 
              className="h-9 bg-white" 
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">X Dimension (b)</Label>
            <div className="relative">
              <Input type="number" value={inputs.buildingBreadth || ""} onChange={(e) => handleNumChange('buildingBreadth', e.target.value)} className="h-9 pr-8 bg-white" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m</span>
            </div>
          </div>
          <div className="space-y-1 col-span-2">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Y Dimension (d)</Label>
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
    <Card className="border rounded-xl bg-white/60 backdrop-blur-[10px] shadow-sm overflow-hidden border-border/60">
      <CardHeader className="px-5 py-3 border-b bg-slate-50/50">
        <div className="flex items-center gap-3">
          <Wind className="h-3.5 w-3.5 text-emerald-600" />
          <CardTitle className="text-xs font-bold text-slate-800 uppercase tracking-tight">Wind Parameters</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5 pt-4 space-y-4">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          {/* Row 1: Basic Wind Speed and Probability */}
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Basic Speed (Vb)</Label>
            <div className="relative">
              <Input type="number" value={inputs.basicWindSpeed || ""} onChange={(e) => handleNumChange('basicWindSpeed', e.target.value)} className="h-9 pr-12 bg-white" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">m/s</span>
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Probability (k1)</Label>
            <Input type="number" step="0.01" value={inputs.k1 || ""} onChange={(e) => handleNumChange('k1', e.target.value)} className="h-9 bg-white" />
          </div>

          {/* Row 2: Topography and Importance */}
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Topography (k3)</Label>
            <Input type="number" step="0.01" value={inputs.k3 || ""} onChange={(e) => handleNumChange('k3', e.target.value)} className="h-9 bg-white" />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Importance (k4)</Label>
            <Input type="number" step="0.01" value={inputs.k4 || ""} onChange={(e) => handleNumChange('k4', e.target.value)} className="h-9 bg-white" />
          </div>

          {/* Row 3: Terrain Category */}
          <div className="space-y-1 col-span-2">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Terrain Cat.</Label>
            <Select value={inputs.terrainCategory.toString()} onValueChange={(v) => handleNumChange('terrainCategory', v)}>
              <SelectTrigger className="h-9 bg-white shadow-none rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Cat 1</SelectItem>
                <SelectItem value="2">Cat 2</SelectItem>
                <SelectItem value="3">Cat 3</SelectItem>
                <SelectItem value="4">Cat 4</SelectItem>
              </SelectContent>
            </Select>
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
      <CardHeader className="px-5 py-3 border-b bg-slate-50/50">
        <div className="flex items-center gap-3">
          <Activity className="h-3.5 w-3.5 text-primary" />
          <CardTitle className="text-xs font-bold text-slate-800 uppercase tracking-tight">Detailed Parameters</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="px-5 py-5 space-y-6 flex-1 overflow-y-auto">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Structure Type & Damping</Label>
            <div className="py-2 px-1">
              <Slider
                value={[currentIdx === -1 ? 1 : currentIdx]}
                min={0} max={2} step={1}
                onValueChange={handleSliderChange}
                className="cursor-pointer"
              />
              <div className="flex justify-between mt-3 text-[10px] font-black uppercase text-slate-400 tracking-tight leading-tight gap-2">
                <div className={cn("w-1/3 transition-colors", currentIdx === 0 ? "text-primary" : "")}>Welded Steel</div>
                <div className={cn("w-1/3 transition-colors text-center", currentIdx === 1 ? "text-primary" : "")}>Bolted Steel/RCC</div>
                <div className={cn("w-1/3 transition-colors text-right", currentIdx === 2 ? "text-primary" : "")}>Prestressed Concrete</div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Freq (fa_x)</Label>
              <div className="relative">
                <Input 
                  type="number" step="0.01" 
                  value={inputs.naturalFrequencyX || ""} 
                  onChange={(e) => setInputs({ ...inputs, naturalFrequencyX: parseFloat(e.target.value) || 0.1 })}
                  className="h-8 font-bold text-[11px] pr-6 bg-white border-primary/30" 
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] font-bold text-muted-foreground">Hz</span>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Freq (fa_y)</Label>
              <div className="relative">
                <Input 
                  type="number" step="0.01" 
                  value={inputs.naturalFrequencyY || ""} 
                  onChange={(e) => setInputs({ ...inputs, naturalFrequencyY: parseFloat(e.target.value) || 0.1 })}
                  className="h-8 font-bold text-[11px] pr-6 bg-white border-primary/30" 
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] font-bold text-muted-foreground">Hz</span>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Force Coefficient (Cf)</Label>
            <Input 
              type="number" step="0.1" 
              value={inputs.cf || ""} 
              onChange={(e) => setInputs({ ...inputs, cf: parseFloat(e.target.value) || 1.0})}
              className="h-8 bg-white border-primary/30 font-bold text-[11px]" 
            />
          </div>
        </div>

        {result && (
          <div className="space-y-4 pt-2">
            <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-widest border-b pb-1">Aerodynamic Factors</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-4">
              <DisplayField label="Damping (β)" value={inputs.dampingRatio} clause="Table 36" />
              <DisplayField label="Avg Breadth (bavg)" value={result.globalParams.b_avg.toFixed(2)} unit="m" />
              <DisplayField label="Roughness (Zo)" value={result.globalParams.z0} unit="m" clause="Cl. 6.3.2" />
              <DisplayField label="Roughness Factor (r)" value={result.globalParams.r.toFixed(3)} />
              <DisplayField label="Size Red. Factor (S)" value={result.globalParams.S.toFixed(4)} clause="Cl. 10.2" />
              <DisplayField label="Iz,h" value={result.globalParams.iz_h.toFixed(4)} clause="Cl. 6.5" />
              <DisplayField label="Lh" value={result.globalParams.L_h.toFixed(2)} unit="m" />
              <DisplayField label="vzd,h" value={result.globalParams.vzd_h.toFixed(2)} unit="m/s" />
              <DisplayField label="gv" value={result.globalParams.gv.toFixed(2)} />
              <DisplayField label="gR" value={result.globalParams.gR.toFixed(3)} />
              <DisplayField label="Reduced Freq" value={result.globalParams.N.toFixed(4)} />
              <DisplayField label="Spectrum (E)" value={result.globalParams.E.toFixed(4)} />
            </div>
          </div>
        )}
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