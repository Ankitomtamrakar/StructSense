"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DesignResult, formatNum } from "@/lib/slab-calculations";
import { ShieldCheck, ShieldAlert, ArrowDownToLine, Scissors, AlertTriangle } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

interface Props {
  result: DesignResult;
}

export const DesignChecks: React.FC<Props> = ({ result }) => {
  const deflectionSafe = result.checks.deflection.status === 'Safe';
  const shearSafe = result.checks.shear.status === 'Safe';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Deflection Check */}
      <Card className={`shadow-md card-hover-effect border-l-4 ${deflectionSafe ? 'border-l-emerald-500' : 'border-l-destructive'}`}>
        <CardHeader className="pb-3 border-b border-slate-50 bg-slate-50/30">
          <div className="flex justify-between items-center">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-600 flex items-center gap-2">
              <ArrowDownToLine className="h-3.5 w-3.5" /> DEFLECTION CHECK
            </CardTitle>
            {deflectionSafe ? (
              <ShieldCheck className="text-emerald-500 h-5 w-5" />
            ) : (
              <ShieldAlert className="text-destructive h-5 w-5 animate-pulse" />
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-2 gap-y-4">
            <div>
              <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Actual L/d</p>
              <p className="text-xl font-black text-slate-800 leading-none">{formatNum(result.checks.deflection.actual_ld, 2)}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Allowable L/d</p>
              <p className="text-xl font-black text-primary leading-none">{formatNum(result.checks.deflection.allowable_ld, 2)}</p>
            </div>
            <div className="col-span-2 pt-3 border-t border-dashed mt-2 flex justify-between items-center">
              <span className="text-[10px] uppercase font-black text-muted-foreground">Result</span>
              <span className={`text-xs font-black uppercase px-2 py-0.5 rounded ${deflectionSafe ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {deflectionSafe ? 'Safe' : 'Unsafe'}
              </span>
            </div>
          </div>

          {!deflectionSafe && (
            <Alert variant="destructive" className="bg-destructive/5 border-destructive/20 py-3">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle className="text-xs font-bold uppercase tracking-tight">
                ⚠ Deflection exceeds limit.
              </AlertTitle>
              <AlertDescription className="text-[10px] mt-1.5 leading-relaxed">
                <span className="font-bold block mb-1">Suggestions:</span>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li>Increase slab depth</li>
                  <li>Increase grade of reinforcement or concrete</li>
                  <li>Increase provided reinforcement</li>
                  <li>Reduce Span</li>
                </ul>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Shear Check */}
      <Card className={`shadow-md card-hover-effect border-l-4 ${shearSafe ? 'border-l-emerald-500' : 'border-l-destructive'}`}>
        <CardHeader className="pb-3 border-b border-slate-50 bg-slate-50/30">
          <div className="flex justify-between items-center">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-600 flex items-center gap-2">
              <Scissors className="h-3.5 w-3.5" /> SHEAR CHECK
            </CardTitle>
            {shearSafe ? (
              <ShieldCheck className="text-emerald-500 h-5 w-5" />
            ) : (
              <ShieldAlert className="text-destructive h-5 w-5 animate-pulse" />
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-2 gap-y-4">
            <div>
              <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">τ<sub>v</sub> (Stress)</p>
              <p className="text-xl font-black text-slate-800 leading-none">{formatNum(result.checks.shear.tau_v, 3)}</p>
              <p className="text-[8px] font-bold text-muted-foreground mt-1">N/mm²</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">τ<sub>c</sub> (Strength)</p>
              <p className="text-xl font-black text-primary leading-none">{formatNum(result.checks.shear.tau_c, 3)}</p>
              <p className="text-[8px] font-bold text-muted-foreground mt-1">N/mm²</p>
            </div>
            <div className="col-span-2 pt-3 border-t border-dashed mt-2 flex justify-between items-center">
              <span className="text-[10px] uppercase font-black text-muted-foreground">Shear Stress</span>
              <span className={`text-xs font-black uppercase px-2 py-0.5 rounded ${shearSafe ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {shearSafe ? 'Safe' : 'Unsafe'}
              </span>
            </div>
          </div>

          {!shearSafe && (
            <Alert variant="destructive" className="bg-destructive/5 border-destructive/20 py-3">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle className="text-xs font-bold uppercase tracking-tight">
                ⚠ Shear Stress exceeds allowable.
              </AlertTitle>
              <AlertDescription className="text-[10px] mt-1.5 leading-relaxed">
                <span className="font-bold block mb-1">Suggestions:</span>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li>Increase slab depth</li>
                  <li>Increase Provided reinforcement</li>
                  <li>Increase grade of reinforcement or concrete</li>
                </ul>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
};