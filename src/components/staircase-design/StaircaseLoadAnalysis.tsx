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

  const TotalBox = ({ label, value }: { label: string, value: number }) => (
    <div className="flex flex-col space-y-1.5">
      <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">{label}</Label>
      <div className="h-9 px-3 flex items-center justify-between rounded-md bg-primary/10 border border-primary/20 text-sm font-bold text-primary">
        <span>{value.toFixed(3)}</span>
        <span className="text-[9px] opacity-60 uppercase font-bold">kN/m²</span>
      </div>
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
        
        {/* Section: Going */}
        <SectionHeader title="Loads on going" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Self Weight (Waist Slab)</Label>
            <ValueBox value={result.loadDetails.going.selfWeightWaist} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Self Weight (Each Step)</Label>
            <ValueBox value={result.loadDetails.going.selfWeightSteps} />
          </div>
          <TotalBox label="Total Load on Going" value={result.loadDetails.going.total} />
        </div>

        {/* Section: Bottom Landing */}
        <SectionHeader title="Loads on bottom landing" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Self Weight (Landing)</Label>
            <ValueBox value={result.loadDetails.bottomLanding.selfWeightLanding} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Finishes & Live Load</Label>
            <ValueBox value={(result.loadDetails.bottomLanding.finishes || 0) + (result.loadDetails.bottomLanding.liveLoad || 0)} />
          </div>
          <TotalBox label="Total Bottom Landing Load" value={result.loadDetails.bottomLanding.total} />
        </div>

        {/* Section: Top Landing */}
        <SectionHeader title="Loads on top landing" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Self Weight (Landing)</Label>
            <ValueBox value={result.loadDetails.topLanding.selfWeightLanding} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Finishes & Live Load</Label>
            <ValueBox value={(result.loadDetails.topLanding.finishes || 0) + (result.loadDetails.topLanding.liveLoad || 0)} />
          </div>
          <TotalBox label="Total Top Landing Load" value={result.loadDetails.topLanding.total} />
        </div>

      </CardContent>
    </Card>
  );
};