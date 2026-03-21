"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ColumnInputs, ColumnResult } from "@/lib/column-calculations";
import { Badge } from "@/components/ui/badge";
import { Calculator, ShieldCheck, Zap } from "lucide-react";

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
            <CardTitle className="text-sm font-bold text-slate-800">Capacity Check</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-6 grid grid-cols-2 gap-6">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">Factored Load Pu_req (kN)</p>
            <p className="text-xl font-black text-slate-700">{result.factoredLoad.toFixed(2)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">Axial Capacity Pu (kN)</p>
            <p className="text-xl font-black text-primary">{result.axialCapacity.toFixed(2)}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-bold text-slate-800">Minimum Eccentricity</CardTitle>
          </div>
          <Badge variant={result.minEccentricity.status === 'Safe' ? 'outline' : 'destructive'}>
            {result.minEccentricity.status}
          </Badge>
        </CardHeader>
        <CardContent className="p-6 grid grid-cols-2 gap-6">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">ex (mm)</p>
            <p className="text-lg font-black">{result.minEccentricity.ex.toFixed(1)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">ey (mm)</p>
            <p className="text-lg font-black">{result.minEccentricity.ey.toFixed(1)}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-bold text-slate-800">Reinforcement Summary</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Ast Min (mm²)</p>
              <p className="text-lg font-black">{result.reinforcement.astMin.toFixed(0)}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Ast Provided (mm²)</p>
              <p className="text-lg font-black text-primary">{result.reinforcement.astProvided.toFixed(0)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
