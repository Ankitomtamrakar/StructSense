"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { FoundationInputs, FoundationResult } from "@/lib/foundation-calculations";
import { Badge } from "@/components/ui/badge";
import { Calculator, ShieldCheck, Zap, Activity, Layers } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Props {
  inputs: FoundationInputs;
  setInputs: (i: FoundationInputs) => void;
  result: FoundationResult;
}

export const FoundationResultsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const updateReinf = (axis: 'L' | 'B', field: 'dia' | 'spacing', value: number) => {
    const key = axis === 'L' ? 'providedMainL' : 'providedMainB';
    setInputs({
      ...inputs,
      [key]: { ...inputs[key], [field]: value }
    });
  };

  const CheckItem = ({ label, actual, limit, unit, status }: { label: string, actual: number, limit: number, unit: string, status: 'Safe' | 'Unsafe' }) => (
    <div className="flex justify-between items-center border-b border-dashed py-3 last:border-0">
      <div className="space-y-0.5">
        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className="text-xs font-bold text-slate-700">Actual: {actual.toFixed(3)} {unit} vs Limit: {limit.toFixed(3)} {unit}</p>
      </div>
      <Badge variant={status === 'Safe' ? 'outline' : 'destructive'} className={status === 'Safe' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : ''}>
        {status}
      </Badge>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
          <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="h-4 w-4 text-primary" />
              <CardTitle className="text-[10px] font-black uppercase text-slate-800 tracking-widest">Pressure & Stability</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-1">
            <CheckItem 
              label="Soil Pressure (Service)" 
              actual={result.checks.bearing.actual} 
              limit={result.checks.bearing.allowed} 
              unit="kN/m²" 
              status={result.checks.bearing.status} 
            />
            <div className="pt-4 mt-2 border-t space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Net Factored Pressure (qu)</p>
              <p className="text-2xl font-black text-primary">{result.netPressure.toFixed(2)} <span className="text-xs">kN/m²</span></p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
          <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <CardTitle className="text-[10px] font-black uppercase text-slate-800 tracking-widest">Concrete Shear Checks</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-1">
            <CheckItem 
              label="One-Way Shear (τv)" 
              actual={result.checks.oneWayShear.tau_v} 
              limit={result.checks.oneWayShear.tau_c} 
              unit="N/mm²" 
              status={result.checks.oneWayShear.status} 
            />
            <CheckItem 
              label="Punching Shear (τv)" 
              actual={result.checks.punchingShear.tau_v} 
              limit={result.checks.punchingShear.tau_c} 
              unit="N/mm²" 
              status={result.checks.punchingShear.status} 
            />
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <Layers className="h-4 w-4 text-primary" />
            <CardTitle className="text-[10px] font-black uppercase text-slate-800 tracking-widest">Reinforcement Summary</CardTitle>
          </div>
          <Badge variant={result.reinforcement.status === 'Safe' ? 'outline' : 'destructive'} className={result.reinforcement.status === 'Safe' ? 'bg-emerald-50 text-emerald-700 font-black' : 'font-black'}>
            {result.reinforcement.status}
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="text-[10px] font-black uppercase">Direction</TableHead>
                <TableHead className="text-[10px] font-black uppercase text-center">Moment (kNm)</TableHead>
                <TableHead className="text-[10px] font-black uppercase text-center">Ast Req (mm²)</TableHead>
                <TableHead className="text-[10px] font-black uppercase text-center w-24">Bar Dia</TableHead>
                <TableHead className="text-[10px] font-black uppercase text-center w-24">Spacing Prov</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="text-xs font-bold">Long Direction (L)</TableCell>
                <TableCell className="text-center text-xs">{result.analysis.criticalMomentL.toFixed(2)}</TableCell>
                <TableCell className="text-center text-xs font-bold">{result.reinforcement.astRequiredL.toFixed(0)}</TableCell>
                <TableCell className="p-2">
                  <Select value={inputs.providedMainL.dia.toString()} onValueChange={(v) => updateReinf('L', 'dia', parseInt(v))}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {[10, 12, 16, 20].map(d => <SelectItem key={d} value={d.toString()}>{d} mm</SelectItem>)}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="p-2">
                  <Input type="number" className="h-8 text-xs text-center font-bold" value={inputs.providedMainL.spacing} onChange={(e) => updateReinf('L', 'spacing', parseInt(e.target.value) || 0)} />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="text-xs font-bold">Short Direction (B)</TableCell>
                <TableCell className="text-center text-xs">{result.analysis.criticalMomentB.toFixed(2)}</TableCell>
                <TableCell className="text-center text-xs font-bold">{result.reinforcement.astRequiredB.toFixed(0)}</TableCell>
                <TableCell className="p-2">
                  <Select value={inputs.providedMainB.dia.toString()} onValueChange={(v) => updateReinf('B', 'dia', parseInt(v))}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {[10, 12, 16, 20].map(d => <SelectItem key={d} value={d.toString()}>{d} mm</SelectItem>)}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="p-2">
                  <Input type="number" className="h-8 text-xs text-center font-bold" value={inputs.providedMainB.spacing} onChange={(e) => updateReinf('B', 'spacing', parseInt(e.target.value) || 0)} />
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
