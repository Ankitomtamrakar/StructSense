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
  const FieldWrapper = ({ label, children, className = "" }: { label: string, children: React.ReactNode, className?: string }) => (
    <div className={`flex flex-col space-y-1.5 ${className}`}>
      <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-tight h-4 flex items-center">
        {label}
      </Label>
      {children}
    </div>
  );

  const ValueBox = ({ value, unit = "kN/m²" }: { value: number | undefined, unit?: string }) => (
    <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
      {value?.toFixed(3) || "0.000"} 
      <span className="text-[9px] ml-1 font-medium opacity-60 uppercase">{unit}</span>
    </div>
  );

  const TotalBox = ({ value }: { value: number }) => (
    <div className="h-9 px-3 flex items-center justify-between rounded-md bg-primary/10 border border-primary/20 text-sm font-bold text-primary">
      <span>{value.toFixed(3)}</span>
      <span className="text-[9px] opacity-60 uppercase font-bold">kN/m²</span>
    </div>
  );

  const SectionLabel = ({ title }: { title: string }) => (
    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 border-b pb-1">
      {title}
    </h3>
  );

  return (
    <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
      <CardHeader className="bg-slate-50/80 border-b py-4 px-6">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Calculator className="h-4 w-4 text-primary" /> Load Analysis & Calculation
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-10">
        
        {/* Row 1: Going */}
        <div className="space-y-4">
          <SectionLabel title="Loads on going" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            {/* Column 1: Split for Going (Occupies 2 columns) */}
            <div className="md:col-span-2 grid grid-cols-2 gap-3">
              <FieldWrapper label="Self Wt (Waist Slab)">
                <ValueBox value={result.loadDetails.going.selfWeightWaist} />
              </FieldWrapper>
              <FieldWrapper label="Self Wt (Steps)">
                <ValueBox value={result.loadDetails.going.selfWeightSteps} />
              </FieldWrapper>
            </div>
            {/* Column 2 (Occupies 1 column) */}
            <FieldWrapper label="Finishes & Live Load" className="md:col-span-1">
              <ValueBox value={(result.loadDetails.going.finishes || 0) + (result.loadDetails.going.liveLoad || 0)} />
            </FieldWrapper>
            {/* Column 3 (Occupies 1 column) */}
            <FieldWrapper label="Total Load on Going" className="md:col-span-1">
              <TotalBox value={result.loadDetails.going.total} />
            </FieldWrapper>
          </div>
        </div>

        {/* Row 2: Bottom Landing */}
        <div className="space-y-4">
          <SectionLabel title="Loads on bottom landing" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            {/* Column 1 (Occupies 2 columns) */}
            <FieldWrapper label="Self Wt (Landing)" className="md:col-span-2">
              <ValueBox value={result.loadDetails.bottomLanding.selfWeightLanding} />
            </FieldWrapper>
            {/* Column 2 (Occupies 1 column) */}
            <FieldWrapper label="Finishes & Live Load" className="md:col-span-1">
              <ValueBox value={(result.loadDetails.bottomLanding.finishes || 0) + (result.loadDetails.bottomLanding.liveLoad || 0)} />
            </FieldWrapper>
            {/* Column 3 (Occupies 1 column) */}
            <FieldWrapper label="Total Bottom Landing Load" className="md:col-span-1">
              <TotalBox value={result.loadDetails.bottomLanding.total} />
            </FieldWrapper>
          </div>
        </div>

        {/* Row 3: Top Landing */}
        <div className="space-y-4">
          <SectionLabel title="Loads on top landing" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            {/* Column 1 (Occupies 2 columns) */}
            <FieldWrapper label="Self Wt (Landing)" className="md:col-span-2">
              <ValueBox value={result.loadDetails.topLanding.selfWeightLanding} />
            </FieldWrapper>
            {/* Column 2 (Occupies 1 column) */}
            <FieldWrapper label="Finishes & Live Load" className="md:col-span-1">
              <ValueBox value={(result.loadDetails.topLanding.finishes || 0) + (result.loadDetails.topLanding.liveLoad || 0)} />
            </FieldWrapper>
            {/* Column 3 (Occupies 1 column) */}
            <FieldWrapper label="Total Top Landing Load" className="md:col-span-1">
              <TotalBox value={result.loadDetails.topLanding.total} />
            </FieldWrapper>
          </div>
        </div>

      </CardContent>
    </Card>
  );
};