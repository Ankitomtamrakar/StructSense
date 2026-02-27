"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { DesignResult, SlabInputs, formatNum, ProvidedReinforcement } from "@/lib/slab-calculations";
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
  const spanMomentFormula = inputs.condition === 'simply-supported' 
    ? "Mu = (wu * L²) / 8" 
    : "Mu = (wu * L²) / 12";

  const supportMomentFormula = inputs.condition === 'simply-supported'
    ? "Mu = 0"
    : "Mu = (wu * L²) / 10";

  const astFormula = "Ast = (0.5 * fck / fy) * [1 - sqrt(1 - 4.6*Mu / (fck*b*d²))] * b * d";
  const spacingFormula = "Spacing = (1000 * Area_of_Bar) / Ast_Required";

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

  return (
    <Card className="shadow-sm border">
      <CardHeader className="bg-[#476680] text-white rounded-t-lg">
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
                  <TableHead className="align-top py-3 min-w-[140px]">Location</TableHead>
                  <TableHead className="whitespace-nowrap align-top py-3 min-w-[100px]">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-1">
                        Moment
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-xs">
                            <div className="space-y-1 p-1">
                              <p className="font-bold border-b pb-1 mb-1">Calculation Method:</p>
                              <p className="font-mono text-[10px] leading-tight">Span: {spanMomentFormula}</p>
                              <p className="font-mono text-[10px] leading-tight">Support: {supportMomentFormula}</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <span className="text-[10px] font-normal text-muted-foreground lowercase">kNm</span>
                    </div>
                  </TableHead>
                  <TableHead className="whitespace-nowrap align-top py-3 min-w-[100px]">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-1">
                        Ast Req
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-xs">
                            <p className="font-mono text-[10px] leading-tight text-foreground p-1">
                              {astFormula}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <span className="text-[10px] font-normal text-muted-foreground lowercase">mm²</span>
                    </div>
                  </TableHead>
                  <TableHead className="whitespace-nowrap align-top py-3 min-w-[90px]">
                    <div className="flex flex-col gap-0.5">
                      <span>Bar Dia</span>
                      <span className="text-[10px] font-normal text-muted-foreground lowercase">mm</span>
                    </div>
                  </TableHead>
                  <TableHead className="whitespace-nowrap align-top py-3 min-w-[100px]">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-1">
                        Spacing Req
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-xs">
                            <p className="font-mono text-[10px] leading-tight text-foreground p-1">
                              {spacingFormula}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <span className="text-[10px] font-normal text-muted-foreground lowercase">mm</span>
                    </div>
                  </TableHead>
                  <TableHead className="whitespace-nowrap align-top py-3 min-w-[110px]">
                    <div className="flex flex-col gap-0.5">
                      <span>Spacing Prov</span>
                      <span className="text-[10px] font-normal text-muted-foreground lowercase">mm</span>
                    </div>
                  </TableHead>
                  <TableHead className="align-top py-3 min-w-[80px]">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inputs.slabType === 'one-way' && result.oneWay && (
                  <>
                    <TableRow>
                      <TableCell className="font-medium align-middle">Main Span (Lx)</TableCell>
                      <TableCell className="align-middle">{formatNum(result.oneWay.span.Mu)}</TableCell>
                      <TableCell className="align-middle">{formatNum(result.oneWay.span.astRequired, 0)}</TableCell>
                      <TableCell className="align-middle">
                        <Select 
                          value={inputs.provided.oneWaySpan.dia.toString()} 
                          onValueChange={(v) => updateProvided('oneWaySpan', 'dia', parseInt(v))}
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
                      <TableCell className="align-middle">{formatNum(result.oneWay.span.spacingRequired, 0)}</TableCell>
                      <TableCell className="align-middle">
                        <Input 
                          type="number"
                          className="h-8 w-full min-w-[80px]"
                          value={inputs.provided.oneWaySpan.spacing}
                          onChange={(e) => updateProvided('oneWaySpan', 'spacing', parseFloat(e.target.value) || 0)}
                        />
                      </TableCell>
                      <TableCell className={`align-middle ${result.oneWay.span.status === 'Safe' ? 'status-ok' : 'status-unsafe'}`}>
                        {result.oneWay.span.status}
                      </TableCell>
                    </TableRow>
                    <TableRow className="bg-muted/30">
                      <TableCell className="font-medium align-middle">Support</TableCell>
                      <TableCell className="align-middle">{formatNum(result.oneWay.support.Mu)}</TableCell>
                      <TableCell className="align-middle">{formatNum(result.oneWay.support.astRequired, 0)}</TableCell>
                      <TableCell className="align-middle">
                        <Select 
                          value={inputs.provided.oneWaySupport.dia.toString()} 
                          onValueChange={(v) => updateProvided('oneWaySupport', 'dia', parseInt(v))}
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
                      <TableCell className="align-middle">{formatNum(result.oneWay.support.spacingRequired, 0)}</TableCell>
                      <TableCell className="align-middle">
                        <Input 
                          type="number"
                          className="h-8 w-full min-w-[80px]"
                          value={inputs.provided.oneWaySupport.spacing}
                          onChange={(e) => updateProvided('oneWaySupport', 'spacing', parseFloat(e.target.value) || 0)}
                        />
                      </TableCell>
                      <TableCell className={`align-middle ${result.oneWay.support.status === 'Safe' ? 'status-ok' : 'status-unsafe'}`}>
                        {result.oneWay.support.status}
                      </TableCell>
                    </TableRow>
                  </>
                )}
                {inputs.slabType === 'two-way' && result.twoWay && (
                  <>
                    <TableRow>
                      <TableCell className="font-medium align-middle">Span (Lx)</TableCell>
                      <TableCell className="align-middle">{formatNum(result.twoWay.spanX.Mu)}</TableCell>
                      <TableCell className="align-middle">{formatNum(result.twoWay.spanX.astRequired, 0)}</TableCell>
                      <TableCell className="align-middle">
                        <Select 
                          value={inputs.provided.twoWaySpanX.dia.toString()} 
                          onValueChange={(v) => updateProvided('twoWaySpanX', 'dia', parseInt(v))}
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
                      <TableCell className="align-middle">{formatNum(result.twoWay.spanX.spacingRequired, 0)}</TableCell>
                      <TableCell className="align-middle">
                        <Input 
                          type="number"
                          className="h-8 w-full min-w-[80px]"
                          value={inputs.provided.twoWaySpanX.spacing}
                          onChange={(e) => updateProvided('twoWaySpanX', 'spacing', parseFloat(e.target.value) || 0)}
                        />
                      </TableCell>
                      <TableCell className={`align-middle ${result.twoWay.spanX.status === 'Safe' ? 'status-ok' : 'status-unsafe'}`}>
                        {result.twoWay.spanX.status}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium align-middle">Span (Ly)</TableCell>
                      <TableCell className="align-middle">{formatNum(result.twoWay.spanY.Mu)}</TableCell>
                      <TableCell className="align-middle">{formatNum(result.twoWay.spanY.astRequired, 0)}</TableCell>
                      <TableCell className="align-middle">
                        <Select 
                          value={inputs.provided.twoWaySpanY.dia.toString()} 
                          onValueChange={(v) => updateProvided('twoWaySpanY', 'dia', parseInt(v))}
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
                      <TableCell className="align-middle">{formatNum(result.twoWay.spanY.spacingRequired, 0)}</TableCell>
                      <TableCell className="align-middle">
                        <Input 
                          type="number"
                          className="h-8 w-full min-w-[80px]"
                          value={inputs.provided.twoWaySpanY.spacing}
                          onChange={(e) => updateProvided('twoWaySpanY', 'spacing', parseFloat(e.target.value) || 0)}
                        />
                      </TableCell>
                      <TableCell className={`align-middle ${result.twoWay.spanY.status === 'Safe' ? 'status-ok' : 'status-unsafe'}`}>
                        {result.twoWay.spanY.status}
                      </TableCell>
                    </TableRow>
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
