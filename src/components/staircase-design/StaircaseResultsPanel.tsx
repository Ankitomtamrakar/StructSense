"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { StaircaseInputs, StaircaseResult } from "@/lib/staircase-calculations";
import { ClipboardList } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Props {
  inputs: StaircaseInputs;
  setInputs: (i: StaircaseInputs) => void;
  result: StaircaseResult;
}

export const StaircaseResultsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const updateProvided = (field: 'mainBar' | 'distBar', subField: 'dia' | 'spacing', value: number) => {
    setInputs({
      ...inputs,
      provided: {
        ...inputs.provided,
        [field]: { ...inputs.provided[field], [subField]: value }
      }
    });
  };

  const isReinforcementSafe = result.reinforcement.main.status === 'Safe' && result.reinforcement.dist.status === 'Safe';

  return (
    <Card className="shadow-lg border-border/60 overflow-hidden">
      <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <ClipboardList className="h-4 w-4 text-primary" />
          <CardTitle className="text-sm font-bold text-slate-800">Reinforcement Summary</CardTitle>
        </div>
        <Badge 
          variant={isReinforcementSafe ? "outline" : "destructive"}
          className={isReinforcementSafe ? "bg-emerald-50 text-emerald-700 border-emerald-200 font-bold" : "font-bold"}
        >
          {isReinforcementSafe ? "SAFE" : "UNSAFE"}
        </Badge>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow>
              <TableHead className="w-[34%] text-[10px] font-bold">Location</TableHead>
              <TableHead className="w-[15%] text-[10px] font-bold text-center">M<sub>u</sub> (kNm)</TableHead>
              <TableHead className="w-[15%] text-[10px] font-bold text-center">A<sub>st,req</sub> (mm²)</TableHead>
              <TableHead className="w-[12%] text-[10px] font-bold text-center">Bar Dia.</TableHead>
              <TableHead className="w-[12%] text-[10px] font-bold text-center">Spac. Req</TableHead>
              <TableHead className="w-[12%] text-[10px] font-bold text-center">Spac. Prov</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* Main Reinforcement Row */}
            <TableRow className={result.reinforcement.main.status === 'Unsafe' ? 'bg-red-50/50' : ''}>
              <TableCell className="font-bold text-xs">Midspan (Main)</TableCell>
              <TableCell className="text-center text-xs">{result.reinforcement.main.Mu.toFixed(2)}</TableCell>
              <TableCell className="text-center text-xs font-bold">{result.reinforcement.main.astRequired.toFixed(0)}</TableCell>
              <TableCell className="w-24">
                <Select value={inputs.provided.mainBar.dia.toString()} onValueChange={(v) => updateProvided('mainBar', 'dia', parseInt(v))}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[8, 10, 12, 16, 20].map(d => <SelectItem key={d} value={d.toString()}>{d} mm</SelectItem>)}
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="text-center text-xs">{result.reinforcement.main.spacingRequired.toFixed(0)}</TableCell>
              <TableCell className="w-24">
                <Input 
                  type="number" 
                  className={`h-8 text-xs text-center font-bold ${result.reinforcement.main.status === 'Unsafe' ? 'border-destructive' : ''}`} 
                  value={inputs.provided.mainBar.spacing} 
                  onChange={(e) => updateProvided('mainBar', 'spacing', parseInt(e.target.value) || 0)} 
                />
              </TableCell>
            </TableRow>

            {/* Distribution Reinforcement Row */}
            <TableRow className={result.reinforcement.dist.status === 'Unsafe' ? 'bg-red-50/50' : ''}>
              <TableCell className="font-bold text-xs">Distribution</TableCell>
              <TableCell className="text-center text-xs text-muted-foreground">-</TableCell>
              <TableCell className="text-center text-xs font-bold">
                {result.reinforcement.dist.astRequired.toFixed(0)}
              </TableCell>
              <TableCell className="w-24">
                <Select value={inputs.provided.distBar.dia.toString()} onValueChange={(v) => updateProvided('distBar', 'dia', parseInt(v))}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[8, 10, 12].map(d => <SelectItem key={d} value={d.toString()}>{d} mm</SelectItem>)}
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="text-center text-xs">
                {result.reinforcement.dist.spacingRequired.toFixed(0)}
              </TableCell>
              <TableCell className="w-24">
                <Input 
                  type="number" 
                  className={`h-8 text-xs text-center font-bold ${result.reinforcement.dist.status === 'Unsafe' ? 'border-destructive' : ''}`} 
                  value={inputs.provided.distBar.spacing} 
                  onChange={(e) => updateProvided('distBar', 'spacing', parseInt(e.target.value) || 0)} 
                />
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
