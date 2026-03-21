"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ColumnInputs, ColumnResult } from "@/lib/column-calculations";
import { Badge } from "@/components/ui/badge";
import { Calculator, ShieldCheck, Zap, AlertTriangle } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

interface Props {
  inputs: ColumnInputs;
  setInputs: (i: ColumnInputs) => void;
  result: ColumnResult;
}

export const ColumnResultsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const isSafe = result.overallStatus === 'Safe';

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6">
          <div className="flex items-center gap-3">
            <Calculator className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-tight">Factored Design Loads</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-6 grid grid-cols-3 gap-6">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">Load Pu (kN)</p>
            <p className="text-xl font-black text-slate-700">{result.factoredLoad.toFixed(2)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">Moment Mux (kNm)</p>
            <p className="text-xl font-black text-slate-700">{result.factoredMomentMajor.toFixed(2)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">Moment Muy (kNm)</p>
            <p className="text-xl font-black text-slate-700">{result.factoredMomentMinor.toFixed(2)}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-bold text-slate-800">Design Eccentricity & Model Check</CardTitle>
          </div>
          <Badge variant={result.minEccentricity.status === 'Safe' ? 'outline' : 'destructive'} className={result.minEccentricity.status === 'Safe' ? 'bg-emerald-50 text-emerald-700' : ''}>
            {result.minEccentricity.status === 'Safe' ? 'VALID' : 'UNSAFE / INVALID'}
          </Badge>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex justify-between border-b border-dashed pb-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">ex (Minor Axis)</span>
                <span className="text-xs font-black">{result.minEccentricity.ex.toFixed(1)} mm</span>
              </div>
              <div className="flex justify-between border-b border-dashed pb-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Limit (0.05b)</span>
                <span className="text-xs font-bold text-primary">{result.minEccentricity.limit_x.toFixed(1)} mm</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between border-b border-dashed pb-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">ey (Major Axis)</span>
                <span className="text-xs font-black">{result.minEccentricity.ey.toFixed(1)} mm</span>
              </div>
              <div className="flex justify-between border-b border-dashed pb-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Limit (0.05D)</span>
                <span className="text-xs font-bold text-primary">{result.minEccentricity.limit_y.toFixed(1)} mm</span>
              </div>
            </div>
          </div>

          {!result.minEccentricity.isWithinLimitState && (
            <Alert variant="destructive" className="bg-destructive/5 py-3">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle className="text-xs font-bold uppercase">Eccentricity Exceeds Limits</AlertTitle>
              <AlertDescription className="text-[10px] mt-1 leading-relaxed">
                Applied moments cause eccentricity &gt; 0.05D. Axially loaded column formula (Cl 39.3) is no longer applicable. Column must be designed for combined bending and axial load.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-bold text-slate-800">Reinforcement & Capacity</CardTitle>
          </div>
          <Badge variant={isSafe ? 'outline' : 'destructive'} className={isSafe ? 'bg-emerald-50 text-emerald-700' : ''}>
            {isSafe ? 'SAFE' : 'UNSAFE'}
          </Badge>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Axial Capacity Pu</p>
                <p className="text-2xl font-black text-primary">{result.axialCapacity.toFixed(2)} <span className="text-xs">kN</span></p>
              </div>
              <p className="text-[10px] text-muted-foreground italic">Factored capacity based on provided steel and section size.</p>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Ast Min (0.8%)</span>
                <span className="font-bold">{result.reinforcement.astMin.toFixed(0)} mm²</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Ast Provided</span>
                <span className="font-bold text-primary">{result.reinforcement.astProvided.toFixed(0)} mm²</span>
              </div>
              <div className="pt-2 border-t flex justify-between items-center">
                <span className="text-[10px] font-bold uppercase text-muted-foreground">Load Ratio</span>
                <span className="text-sm font-black">{(result.factoredLoad / result.axialCapacity).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
