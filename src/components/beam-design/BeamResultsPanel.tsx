"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BeamInputs, BeamResult } from "@/lib/beam-calculations";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Layers } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Props {
  inputs: BeamInputs;
  setInputs: (i: BeamInputs) => void;
  result: BeamResult;
}

const BAR_DIAMETERS = [8, 10, 12, 16, 20, 25];

export const BeamResultsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const isSafe = result.reinforcement.status === 'Safe' && result.checks.depth.status === 'Safe';

  const updateMain = (field: 'dia' | 'count', value: number) => {
    setInputs({
      ...inputs,
      providedMain: { ...inputs.providedMain, [field]: value }
    });
  };

  const updateShear = (field: 'dia' | 'spacing' | 'legs', value: number) => {
    setInputs({
      ...inputs,
      providedShear: { ...inputs.providedShear, [field]: value }
    });
  };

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
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Stress (τv)</p>
                <p className="text-lg font-bold text-slate-600">{result.checks.shear.tau_v.toFixed(3)}</p>
              </div>
            </div>
            <div className="flex justify-between items-center text-[10px] font-bold uppercase">
              <span className="text-muted-foreground">Concrete Strength (τc)</span>
              <span className="text-emerald-600">{result.checks.shear.tau_c.toFixed(3)} N/mm²</span>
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
                <TableHead className="text-[10px] font-black uppercase text-center w-24">Bar Dia</TableHead>
                <TableHead className="text-[10px] font-black uppercase text-center w-24">Spac/Count Req</TableHead>
                <TableHead className="text-[10px] font-black uppercase text-center w-24">Spac/Count Prov</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="text-xs font-bold">Main Tension Steel (Ast)</TableCell>
                <TableCell className="text-center text-xs">{result.reinforcement.astRequired.toFixed(0)} mm²</TableCell>
                <TableCell className="p-2">
                  <Select value={inputs.providedMain.dia.toString()} onValueChange={(v) => updateMain('dia', parseInt(v))}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {BAR_DIAMETERS.map(d => <SelectItem key={d} value={d.toString()}>{d} mm</SelectItem>)}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-center text-xs font-bold">{result.reinforcement.countRequired} Nos</TableCell>
                <TableCell className="p-2">
                  <Input 
                    type="number" 
                    className="h-8 text-xs text-center font-bold" 
                    value={inputs.providedMain.count} 
                    onChange={(e) => updateMain('count', parseInt(e.target.value) || 0)} 
                  />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="text-xs font-bold">Shear Reinforcement (Asv/sv)</TableCell>
                <TableCell className="text-center text-xs">{result.checks.shear.asv_sv_req.toFixed(3)}</TableCell>
                <TableCell className="p-2">
                  <Select value={inputs.providedShear.dia.toString()} onValueChange={(v) => updateShear('dia', parseInt(v))}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {[8, 10, 12].map(d => <SelectItem key={d} value={d.toString()}>{d} mm</SelectItem>)}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-center text-xs font-bold">{result.checks.shear.spacingRequired.toFixed(0)} mm</TableCell>
                <TableCell className="p-2">
                  <Input 
                    type="number" 
                    className="h-8 text-xs text-center font-bold" 
                    value={inputs.providedShear.spacing} 
                    onChange={(e) => updateShear('spacing', parseInt(e.target.value) || 0)} 
                  />
                </TableCell>
              </TableRow>
              <TableRow className="bg-slate-50/30">
                <TableCell className="text-xs font-bold">Effective Depth (d)</TableCell>
                <TableCell className="text-center text-xs">{result.checks.depth.required.toFixed(1)} mm</TableCell>
                <TableCell className="text-center text-xs text-muted-foreground">-</TableCell>
                <TableCell className="text-center text-xs text-muted-foreground">-</TableCell>
                <TableCell className="text-center text-xs font-black text-primary">{result.effectiveDepth.toFixed(1)} mm</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
