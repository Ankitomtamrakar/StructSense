"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { StaircaseResult } from "@/lib/staircase-calculations";
import { Label } from "@/components/ui/label";
import { Calculator } from "lucide-react";

interface Props {
  result: StaircaseResult;
}

export const StaircaseLoadAnalysis: React.FC<Props> = ({ result }) => {
  const ValueBox = ({ value, unit = "kN/m²" }: { value: number | undefined, unit?: string }) => (
    <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
      {value?.toFixed(3) || "0.000"} 
      <span className="text-[9px] ml-1 font-medium opacity-60 uppercase">{unit}</span>
    </div>
  );

  const SectionHeader = ({ title }: { title: string }) => (
    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 mt-8 first:mt-0 border-b pb-1">
      {title}
    </h3>
  );

  return (
    <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
      <CardHeader className="bg-slate-50/50 border-b py-4 px-6">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Calculator className="h-4 w-4 text-primary" /> Load Analysis Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        
        {/* Section 1: Going */}
        <SectionHeader title="Loads on going" />
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Self Weight (Waist Slab)</Label>
            <ValueBox value={result.loadDetails.going.selfWeightWaist} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Self Weight (Each Step)</Label>
            <ValueBox value={result.loadDetails.going.selfWeightSteps} />
          </div>
          <div className="col-span-2 bg-primary/5 p-3 rounded-lg border border-primary/20 flex justify-between items-center mt-1">
            <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Total Load on Going</span>
            <span className="text-lg font-black text-primary">
              {result.loadDetails.going.total.toFixed(3)}
              <span className="text-[10px] ml-1 font-bold">kN/m²</span>
            </span>
          </div>
        </div>

        {/* Section 2: Bottom Landing */}
        <SectionHeader title="Loads on bottom landing" />
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Self Weight (Landing)</Label>
            <ValueBox value={result.loadDetails.bottomLanding.selfWeightLanding} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Finishes & Live Load</Label>
            <ValueBox value={(result.loadDetails.bottomLanding.finishes || 0) + (result.loadDetails.bottomLanding.liveLoad || 0)} />
          </div>
          <div className="col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-200 flex justify-between items-center mt-1">
            <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Total Bottom Landing Load</span>
            <span className="text-lg font-black text-slate-700">
              {result.loadDetails.bottomLanding.total.toFixed(3)}
              <span className="text-[10px] ml-1 font-bold">kN/m²</span>
            </span>
          </div>
        </div>

        {/* Section 3: Top Landing */}
        <SectionHeader title="Loads on top landing" />
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Self Weight (Landing)</Label>
            <ValueBox value={result.loadDetails.topLanding.selfWeightLanding} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Finishes & Live Load</Label>
            <ValueBox value={(result.loadDetails.topLanding.finishes || 0) + (result.loadDetails.topLanding.liveLoad || 0)} />
          </div>
          <div className="col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-200 flex justify-between items-center mt-1">
            <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Total Top Landing Load</span>
            <span className="text-lg font-black text-slate-700">
              {result.loadDetails.topLanding.total.toFixed(3)}
              <span className="text-[10px] ml-1 font-bold">kN/m²</span>
            </span>
          </div>
        </div>

      </CardContent>
    </Card>
  );
};
