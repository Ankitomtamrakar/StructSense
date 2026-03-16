"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { DesignResult, SlabInputs, formatNum, ProvidedReinforcement, ReinforcementResult } from "@/lib/slab-calculations";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, AlertCircle, CheckCircle2 } from "lucide-react";

interface Props {
  inputs: SlabInputs;
  setInputs: (i: SlabInputs) => void;
  result: DesignResult;
}

const BAR_DIAMETERS = [8, 10, 12, 16, 20];

export const ResultsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const overallStatus = inputs.slabType === 'one-way' ? result.oneWay?.status : result.twoWay?.status;
  const isSafe = overallStatus === 'Safe';

  const updateProvided = (key: keyof SlabInputs['provided'], field: keyof ProvidedReinforcement, value: number) => {
    setInputs({
      ...inputs,
      provided: {
        ...inputs.provided,
        [key]: {
          ...inputs.provided[key],
          [field]: value
        }
      }
    });
  };

  const renderRow = (label: React.ReactNode, res: ReinforcementResult, providedKey: keyof SlabInputs['provided']) => {
    if (res.status === 'N/A') return null;
    const isUnsafe = res.status === 'Unsafe';

    return (
      <TableRow key={providedKey} className={`${isUnsafe ? 'bg-red-50/50 hover:bg-red-50/80' : 'hover:bg-slate-50'}`}>
        <TableCell className="font-bold text-xs py-4 text-slate-700">{label}</TableCell>
        <TableCell className="text-center font-mono text-xs w-24">{formatNum(res.Mu, 2)}</TableCell>
        <TableCell className="text-center font-mono text-xs font-semibold w-32">{formatNum(res.astRequired, 0)}</TableCell>
        <TableCell className="w-32">
          <Select 
            value={inputs.provided[providedKey].dia.toString()} 
            onValueChange={(v) => updateProvided(providedKey, 'dia', parseInt(v))}
          >
            <SelectTrigger className="h-8 w-24 text-xs mx-auto">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BAR_DIAMETERS.map(d => (
                <SelectItem key={d} value={d.toString()}>{d} mm</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </TableCell>
        <TableCell className="text-center font-mono text-xs w-32">{formatNum(res.spacingRequired, 0)}</TableCell>
        <TableCell className="w-24">
          <Input 
            type="number"
            className={`h-8 w-20 text-xs mx-auto text-center font-bold ${isUnsafe ? 'border-destructive focus-visible:ring-destructive' : ''}`}
            value={inputs.provided[providedKey].spacing}
            onChange={(e) => updateProvided(providedKey, 'spacing', parseFloat(e.target.value) || 0)}
          />
        </TableCell>
        <TableCell className="text-center">
          {isUnsafe ? (
            <Badge variant="destructive" className="text-[10px] uppercase px-2 font-black tracking-wider gap-1">
              <AlertCircle className="h-3 w-3" /> Unsafe
            </Badge>
          ) : (
            <Badge variant="outline" className="text-[10px] uppercase px-2 font-black tracking-wider text-emerald-600 border-emerald-200 bg-emerald-50 gap-1">
              <CheckCircle2 className="h-3 w-3" /> OK
            </Badge>
          )}
        </TableCell>
      </TableRow>
    );
  };

  return (
    <Card className="shadow-lg border-border/60 overflow-hidden">
      <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <ClipboardList className="h-4 w-4" />
          </div>
          <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-wider">Reinforcement Summary</CardTitle>
        </div>
        <Badge variant={isSafe ? 'outline' : 'destructive'} className={isSafe ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-bold' : 'font-bold'}>
          {overallStatus?.toUpperCase()}
        </Badge>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="border-b-0">
                <TableHead className="text-[10px] font-black tracking-widest py-3 uppercase">Location</TableHead>
                <TableHead className="text-[10px] font-black tracking-widest text-center uppercase w-24">M<sub>u</sub> (kNm)</TableHead>
                <TableHead className="text-[10px] font-black tracking-widest text-center uppercase w-32">A<sub>st</sub> Req (mm²)</TableHead>
                <TableHead className="text-[10px] font-black tracking-widest text-center uppercase w-32">Bar (mm)</TableHead>
                <TableHead className="text-[10px] font-black tracking-widest text-center uppercase w-32">S. Req (mm)</TableHead>
                <TableHead className="text-[10px] font-black tracking-widest text-center uppercase w-24">S. Prov (mm)</TableHead>
                <TableHead className="text-[10px] font-black tracking-widest text-center uppercase">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {inputs.slabType === 'one-way' && result.oneWay && (
                <>
                  {renderRow(<>Main Span (L<sub>x</sub>)</>, result.oneWay.span, 'oneWaySpan')}
                  {renderRow(<>Support (L<sub>x</sub>)</>, result.oneWay.support, 'oneWaySupport')}
                </>
              )}
              {inputs.slabType === 'two-way' && result.twoWay && (
                <>
                  {renderRow(<>Span (L<sub>x</sub>)</>, result.twoWay.spanX, 'twoWaySpanX')}
                  {renderRow(<>Support (L<sub>x</sub>)</>, result.twoWay.supportX, 'twoWaySupportX')}
                  {renderRow(<>Span (L<sub>y</sub>)</>, result.twoWay.spanY, 'twoWaySpanY')}
                  {renderRow(<>Support (L<sub>y</sub>)</>, result.twoWay.supportY, 'twoWaySupportY')}
                </>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};