"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { WindInputs, WindResult } from "@/lib/wind-calculations";
import { Badge } from "@/components/ui/badge";
import { Info, Table as TableIcon, Activity } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";

interface Props {
  inputs: WindInputs;
  setInputs: (i: WindInputs) => void;
  result: WindResult;
}

export const WindResultsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const handleHeightChange = (index: number, val: string) => {
    const h = parseFloat(val) || 0;
    const newHeights = [...(inputs.customHeights || [])];
    
    if (newHeights.length === 0) {
      for (let j = 0; j < result.levels.length; j++) {
        newHeights[j] = result.levels[j].height;
      }
    }
    
    newHeights[index] = h;
    setInputs({ ...inputs, customHeights: newHeights });
  };

  const CalculationValue = ({ label, value, unit, clause }: { label: string, value: string | number, unit?: string, clause?: string }) => (
    <div className="flex justify-between items-center border-b border-dashed py-3 last:border-0">
      <div className="space-y-0.5">
        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">{label}</p>
        {clause && <p className="text-[8px] font-bold text-primary/60 uppercase">{clause}</p>}
      </div>
      <div className="text-right">
        <span className="text-sm font-black text-slate-800">{value}</span>
        {unit && <span className="text-[10px] ml-1 font-bold text-muted-foreground uppercase">{unit}</span>}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Validation Message */}
      {!result.globalParams.isDynamicRequired && (
        <Alert className="bg-amber-50 border-amber-200">
          <Info className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-xs font-black uppercase text-amber-700">Static Design Sufficient?</AlertTitle>
          <AlertDescription className="text-[10px] text-amber-600 font-medium">
            Building height-to-width ratio is {result.globalParams.heightRatio.toFixed(2)} (&lt; 5.0). Static analysis might suffice per IS 875, but dynamic results are provided here for rigor.
          </AlertDescription>
        </Alert>
      )}

      {/* 1. Integrated Structural Parameters (The consolidated dynamic/structural values) */}
      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6">
          <div className="flex items-center gap-3">
            <Activity className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-tight">Detailed Dynamic Parameters (IS 875)</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-0">
            {/* Structural echo from inputs */}
            <CalculationValue label="Structure Type" value={inputs.structureType} />
            <CalculationValue label="Natural Freq (fa)" value={inputs.naturalFrequency.toFixed(3)} unit="Hz" />
            <CalculationValue label="Damping Coeff (β)" value={inputs.dampingRatio.toFixed(3)} clause="Table 36" />
            
            <CalculationValue label="Avg Breadth (b_avg)" value={result.globalParams.b_avg.toFixed(2)} unit="m" />
            <CalculationValue label="Roughness Height (z0)" value={result.globalParams.z0.toFixed(3)} unit="m" clause="Cl. 6.3.2.1" />
            <CalculationValue label="Roughness Factor (r)" value={result.globalParams.r.toFixed(2)} clause="Cl 10.2" />
            <CalculationValue label="Upwind Peak Factor" value={result.globalParams.gv.toFixed(2)} />
            <CalculationValue label="Turbulence Scale (Lh)" value={result.globalParams.L_h.toFixed(2)} unit="m" />
            <CalculationValue label="Resonant Peak (gR)" value={result.globalParams.gR.toFixed(3)} />
            <CalculationValue label="Mean Speed at h (vzd,h)" value={result.globalParams.vzd_h.toFixed(2)} unit="m/s" />
            <CalculationValue label="Size Reduction (S)" value={result.globalParams.S.toFixed(4)} />
            <CalculationValue label="Reduced Frequency (N)" value={result.globalParams.N.toFixed(4)} />
            <CalculationValue label="Spectrum Density (E)" value={result.globalParams.E.toFixed(4)} />
          </div>
        </CardContent>
      </Card>

      {/* 2. Main Results Table */}
      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <TableIcon className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-tight">Floor-wise Dynamic Calculation</CardTitle>
          </div>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-bold uppercase text-[9px]">
            IS 875:2015 compliant
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow>
                  <TableHead className="text-[10px] font-black uppercase">Level</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-center w-24">Ht (m)</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-center">k2 (Peak)</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-center">k2 (Mean)</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-center">Vz (m/s)</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-center">Iz</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-center">Gust (G)</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-center bg-primary/5 text-primary">Force (kN)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.levels.map((lvl, idx) => (
                  <TableRow key={lvl.level} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="text-xs font-bold py-3">{lvl.level}</TableCell>
                    <TableCell className="p-2">
                      <Input 
                        type="number" 
                        step="0.1" 
                        value={lvl.height} 
                        onChange={(e) => handleHeightChange(idx, e.target.value)} 
                        className="h-8 text-xs text-center font-bold"
                      />
                    </TableCell>
                    <TableCell className="text-center text-xs font-medium text-slate-600">{lvl.k2.toFixed(3)}</TableCell>
                    <TableCell className="text-center text-xs font-medium text-slate-600">{lvl.k2_bar.toFixed(3)}</TableCell>
                    <TableCell className="text-center text-xs font-bold text-blue-600">{lvl.vz.toFixed(2)}</TableCell>
                    <TableCell className="text-center text-xs font-medium">{lvl.iz.toFixed(3)}</TableCell>
                    <TableCell className="text-center text-xs font-black text-amber-600">{lvl.G.toFixed(3)}</TableCell>
                    <TableCell className="text-center text-xs font-black bg-primary/5 text-primary">{lvl.force.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
