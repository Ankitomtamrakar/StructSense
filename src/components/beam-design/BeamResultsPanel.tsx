"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BeamInputs, BeamResult } from "@/lib/beam-calculations";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, Calculator } from "lucide-react";

interface Props {
  inputs: BeamInputs;
  setInputs: (i: BeamInputs) => void;
  result: BeamResult;
}

export const BeamResultsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const isSafe = result.reinforcement.status === 'Safe';

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <Calculator className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-bold text-slate-800">Analysis Summary</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-6 grid grid-cols-2 md:grid-cols-3 gap-6">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">Max Mu (kNm)</p>
            <p className="text-xl font-black text-primary">{result.analysis.maxMu.toFixed(2)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">Max Vu (kN)</p>
            <p className="text-xl font-black text-slate-700">{result.analysis.maxVu.toFixed(2)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">Eff. Depth (mm)</p>
            <p className="text-xl font-black text-slate-700">{result.effectiveDepth.toFixed(1)}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <ClipboardList className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-bold text-slate-800">Reinforcement Details</CardTitle>
          </div>
          <Badge variant={isSafe ? 'outline' : 'destructive'} className={isSafe ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : ''}>
            {result.reinforcement.status}
          </Badge>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Ast Required (mm²)</p>
              <p className="text-lg font-black">{result.reinforcement.astRequired.toFixed(0)}</p>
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
