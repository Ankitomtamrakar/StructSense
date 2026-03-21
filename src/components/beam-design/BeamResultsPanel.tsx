"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BeamInputs, BeamResult } from "@/lib/beam-calculations";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, Calculator, TrendingUp, TrendingDown, Layers } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

interface Props {
  inputs: BeamInputs;
  setInputs: (i: BeamInputs) => void;
  result: BeamResult;
}

export const BeamResultsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const isSafe = result.reinforcement.status === 'Safe' && result.checks.depth.status === 'Safe';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
          <CardHeader className="bg-slate-50/80 border-b py-4 px-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <CardTitle className="text-[10px] font-black uppercase text-slate-800 tracking-widest">Moment Analysis</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-end border-b border-dashed pb-3">
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Max Moment (Mu)</p>
                <p className="text-2xl font-black text-primary">{result.analysis.maxMu.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">At Location</p>
                <p className="text-lg font-bold text-slate-600">{result.analysis.maxMuLocation.toFixed(2)} m</p>
              </div>
            </div>
            <div className="flex justify-between items-center text-[10px] font-bold uppercase">
              <span className="text-muted-foreground">Required Depth (d_min)</span>
              <span className="text-amber-600">{result.checks.depth.required.toFixed(1)} mm</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
          <CardHeader className="bg-slate-50/80 border-b py-4 px-6">
            <div className="flex items-center gap-3">
              <TrendingDown className="h-4 w-4 text-purple-600" />
              <CardTitle className="text-[10px] font-black uppercase text-slate-800 tracking-widest">Shear Analysis</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-end border-b border-dashed pb-3">
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Max Shear (Vu)</p>
                <p className="text-2xl font-black text-slate-700">{result.analysis.maxVu.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Stress (tv)</p>
                <p className="text-lg font-bold text-slate-600">{result.checks.shear.tau_v.toFixed(3)}</p>
              </div>
            </div>
            <div className="flex justify-between items-center text-[10px] font-bold uppercase">
              <span className="text-muted-foreground">Concrete Strength (tc)</span>
              <span className="text-emerald-600">{result.checks.shear.tau_c.toFixed(3)} N/mm^2</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <Layers className="h-4 w-4 text-primary" />
            <CardTitle className="text-[10px] font-black uppercase text-slate-800 tracking-widest">Reinforcement Design</CardTitle>
          </div>
          <Badge variant={isSafe ? 'outline' : 'destructive'} className={cn(isSafe ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : '', "font-black")}>
            {result.reinforcement.status}
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="text-[10px] font-black uppercase">Property</TableHead>
                <TableHead className="text-[10px] font-black uppercase text-center">Calculated</TableHead>
                <TableHead className="text-[10px] font-black uppercase text-center">Provided</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="text-xs font-bold">Main Steel (Ast)</TableCell>
                <TableCell className="text-center text-xs">{result.reinforcement.astRequired.toFixed(0)} mm^2</TableCell>
                <TableCell className="text-center text-xs font-black text-primary">{result.reinforcement.astProvided.toFixed(0)} mm^2</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="text-xs font-bold">Effective Depth (d)</TableCell>
                <TableCell className="text-center text-xs">{result.checks.depth.required.toFixed(1)} mm</TableCell>
                <TableCell className="text-center text-xs font-black text-primary">{result.effectiveDepth.toFixed(1)} mm</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};