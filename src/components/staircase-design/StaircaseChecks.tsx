"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { StaircaseResult } from "@/lib/staircase-calculations";
import { ShieldCheck, ShieldAlert, ArrowDownToLine, Scissors } from "lucide-react";

interface Props {
  result: StaircaseResult;
}

export const StaircaseChecks: React.FC<Props> = ({ result }) => {
  const deflectionSafe = result.checks.deflection.status === 'Safe';
  const shearSafe = result.checks.shear.status === 'Safe';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className={`shadow-md border-l-4 ${deflectionSafe ? 'border-l-emerald-500' : 'border-l-destructive'}`}>
        <CardHeader className="pb-3 bg-slate-50/30 border-b">
          <div className="flex justify-between items-center">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-600 flex items-center gap-2">
              <ArrowDownToLine className="h-3.5 w-3.5" /> DEFLECTION CHECK
            </CardTitle>
            {deflectionSafe ? <ShieldCheck className="text-emerald-500 h-5 w-5" /> : <ShieldAlert className="text-destructive h-5 w-5 animate-pulse" />}
          </div>
        </CardHeader>
        <CardContent className="pt-6 grid grid-cols-2 gap-4">
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase">Actual L/d</p>
            <p className="text-xl font-black">{result.checks.deflection.actual_ld.toFixed(2)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">Allowable L/d</p>
            <p className="text-xl font-black text-primary">{result.checks.deflection.allowable_ld.toFixed(2)}</p>
          </div>
        </CardContent>
      </Card>

      <Card className={`shadow-md border-l-4 ${shearSafe ? 'border-l-emerald-500' : 'border-l-destructive'}`}>
        <CardHeader className="pb-3 bg-slate-50/30 border-b">
          <div className="flex justify-between items-center">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-600 flex items-center gap-2">
              <Scissors className="h-3.5 w-3.5" /> SHEAR CHECK
            </CardTitle>
            {shearSafe ? <ShieldCheck className="text-emerald-500 h-5 w-5" /> : <ShieldAlert className="text-destructive h-5 w-5 animate-pulse" />}
          </div>
        </CardHeader>
        <CardContent className="pt-6 grid grid-cols-2 gap-4">
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase">τ<sub>v</sub> (N/mm²)</p>
            <p className="text-xl font-black">{result.checks.shear.tau_v.toFixed(3)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">τ<sub>c</sub> (N/mm²)</p>
            <p className="text-xl font-black text-primary">{result.checks.shear.tau_c.toFixed(3)}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
