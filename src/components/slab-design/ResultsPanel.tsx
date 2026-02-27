"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { DesignResult, SlabInputs, formatNum, ProvidedReinforcement, ReinforcementResult } from "@/lib/slab-calculations";
import { Badge } from "@/components/ui/badge";
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface Props {
  inputs: SlabInputs;
  setInputs: (i: SlabInputs) => void;
  result: DesignResult;
}

const BAR_DIAMETERS = [8, 10, 12, 16, 20, 25, 32];

export const ResultsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const status = inputs.slabType === 'one-way' ? result.oneWay?.status : result.twoWay?.status;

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

  const renderRow = (label: string, res: ReinforcementResult, providedKey: keyof SlabInputs['provided']) => {
    if (res.status === 'N/A') return null;

    return (
      <TableRow key={providedKey}>
        <TableCell className="font-medium align-middle">{label}</TableCell>
        <TableCell className="align-middle">{formatNum(res.Mu)}</TableCell>
        <TableCell className="align-middle">{formatNum(res.astRequired, 0)}</TableCell>
        <TableCell className="align-middle">
          <Select 
            value={inputs.provided[providedKey].dia.toString()} 
            onValueChange={(v) => updateProvided(providedKey, 'dia', parseInt(v))}
          >
            <SelectTrigger className="h-8 w-full min-w-[80px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BAR_DIAMETERS.map(d => (
                <SelectItem key={d} value={d.toString()}>{d} mm</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </TableCell>
        <TableCell className="align-middle">{formatNum(res.spacingRequired, 0)}</TableCell>
        <TableCell className="align-middle">
          <Input 
            type="number"
            className="h-8 w-full min-w-[80px]"
            value={inputs.provided[providedKey].spacing}
            onChange={(e) => updateProvided(providedKey, 'spacing', parseFloat(e.target.value) || 0)}
          />
        </TableCell>
        <TableCell className={`align-middle ${res.status === 'Safe' ? 'status-ok' : 'status-unsafe'}`}>
          {res.status === 'Safe' ? 'OK' : 'UNSAFE'}
        </TableCell>
      </TableRow>
    );
  };

  return (
    <Card className="shadow-sm border">
      <CardHeader className="bg-[#476680] text-white rounded-t-lg py-3 px-6">
        <CardTitle className="text-lg flex justify-between items-center">
          Final Reinforcement Table
          <Badge variant={status === 'Unsafe' ? 'destructive' : 'default'} className="bg-white text-[#476680] hover:bg-white/90">
            {status}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <TooltipProvider>
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="py-3 min-w-[140px]">Location</TableHead>
                  <TableHead className="py-3 min-w-[100px]">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1">Moment <Info className="h-3 w-3" /></div>
                      <span className="text-[10px] text-muted-foreground font-normal">kNm</span>
                    </div>
                  </TableHead>
                  <TableHead className="py-3 min-w-[100px]">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1">Ast Req <Info className="h-3 w-3" /></div>
                      <span className="text-[10px] text-muted-foreground font-normal">mm²</span>
                    </div>
                  </TableHead>
                  <TableHead className="py-3 min-w-[90px]">
                    <div className="flex flex-col">
                      <span>Bar Dia</span>
                      <span className="text-[10px] text-muted-foreground font-normal">mm</span>
                    </div>
                  </TableHead>
                  <TableHead className="py-3 min-w-[100px]">
                    <div className="flex flex-col">
                      <span>Spacing Req</span>
                      <span className="text-[10px] text-muted-foreground font-normal">mm</span>
                    </div>
                  </TableHead>
                  <TableHead className="py-3 min-w-[110px]">
                    <div className="flex flex-col">
                      <span>Spacing Prov</span>
                      <span className="text-[10px] text-muted-foreground font-normal">mm</span>
                    </div>
                  </TableHead>
                  <TableHead className="py-3 min-w-[80px]">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inputs.slabType === 'one-way' && result.oneWay && (
                  <>
                    {renderRow("Main Span (Lx)", result.oneWay.span, 'oneWaySpan')}
                    {renderRow("Support", result.oneWay.support, 'oneWaySupport')}
                  </>
                )}
                {inputs.slabType === 'two-way' && result.twoWay && (
                  <>
                    {renderRow("Span (Lx)", result.twoWay.spanX, 'twoWaySpanX')}
                    {renderRow("Support (Lx)", result.twoWay.supportX, 'twoWaySupportX')}
                    {renderRow("Span (Ly)", result.twoWay.spanY, 'twoWaySpanY')}
                    {renderRow("Support (Ly)", result.twoWay.supportY, 'twoWaySupportY')}
                  </>
                )}
              </TableBody>
            </Table>
          </TooltipProvider>
        </div>
      </CardContent>
    </Card>
  );
};
