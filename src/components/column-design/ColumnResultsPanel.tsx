"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ColumnInputs, ColumnResult } from "@/lib/column-calculations";
import { Badge } from "@/components/ui/badge";
import { Calculator, ShieldCheck, Zap, AlertTriangle, Layers } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Props {
  inputs: ColumnInputs;
  setInputs: (i: ColumnInputs) => void;
  result: ColumnResult;
}

const BAR_DIAMETERS = [12, 16, 20, 25, 32];

export const ColumnResultsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const isSafe = result.overallStatus === 'Safe';

  const updateMain = (field: 'dia' | 'count', value: number) => {
    setInputs({
      ...inputs,
      providedMain: { ...inputs.providedMain, [field]: value }
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. Factored Loads */}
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

      {/* 2. Eccentricity Check */}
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

      {/* 3. Reinforcement & Capacity (Enhanced) */}
      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-tight">Reinforcement & Capacity</CardTitle>
          </div>
          <Badge variant={isSafe ? 'outline' : 'destructive'} className={cn(isSafe ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : '', "font-black")}>
            {isSafe ? 'SAFE' : 'UNSAFE'}
          </Badge>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Axial Capacity Pu</p>
                <p className="text-3xl font-black text-primary">{result.axialCapacity.toFixed(2)} <span className="text-sm">kN</span></p>
                <p className="text-[9px] text-muted-foreground italic mt-1">Factored capacity based on provided longitudinal steel.</p>
              </div>
              
              <div className="pt-4 border-t border-dashed">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2 flex justify-between">
                  <span>Demand/Capacity Ratio</span>
                  <span className="text-xs font-black">{(result.factoredLoad / result.axialCapacity).toFixed(2)}</span>
                </p>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={cn("h-full transition-all duration-500", (result.factoredLoad / result.axialCapacity) > 1 ? "bg-destructive" : "bg-emerald-500")}
                    style={{ width: `${Math.min(100, (result.factoredLoad / result.axialCapacity) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 bg-slate-50/50 p-5 rounded-xl border border-dashed border-slate-200">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 mb-2">
                <Layers className="h-3 w-3" /> Reinforcement Config
              </h4>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-[9px] font-bold text-muted-foreground uppercase">Ast Req. (Min)</p>
                  <p className="text-sm font-bold text-slate-700">{result.reinforcement.astMin.toFixed(0)} <span className="text-[10px] opacity-60">mm²</span></p>
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] font-bold text-muted-foreground uppercase">Ast Provided</p>
                  <p className={cn("text-sm font-black", result.reinforcement.astProvided >= result.reinforcement.astMin ? "text-emerald-600" : "text-destructive")}>
                    {result.reinforcement.astProvided.toFixed(0)} <span className="text-[10px] opacity-60">mm²</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">Bar Diameter</label>
                  <Select value={inputs.providedMain.dia.toString()} onValueChange={(v) => updateMain('dia', parseInt(v))}>
                    <SelectTrigger className="h-8 text-xs font-bold bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BAR_DIAMETERS.map(d => (
                        <SelectItem key={d} value={d.toString()}>{d} mm</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">Nos. of Bars</label>
                  <Input 
                    type="number" 
                    value={inputs.providedMain.count} 
                    onChange={(e) => updateMain('count', parseInt(e.target.value) || 0)}
                    className="h-8 text-xs font-bold text-center bg-white"
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};