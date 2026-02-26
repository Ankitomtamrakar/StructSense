"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DesignResult, SlabInputs, formatNum } from "@/lib/slab-calculations";
import { Badge } from "@/components/ui/badge";
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface Props {
  inputs: SlabInputs;
  result: DesignResult;
}

export const ResultsPanel: React.FC<Props> = ({ inputs, result }) => {
  const momentFormula = inputs.condition === 'simply-supported' 
    ? "Mu = (wu * L²) / 8" 
    : "Mu = (wu * L²) / 12";

  const astFormula = "Ast = (0.5 * fck / fy) * [1 - sqrt(1 - 4.6*Mu / (fck*b*d²))] * b * d";
  const spacingFormula = "Spacing = (1000 * Area_of_Bar) / Ast_Required";

  return (
    <Card className="shadow-sm border">
      <CardHeader className="bg-[#476680] text-white rounded-t-lg">
        <CardTitle className="text-lg flex justify-between items-center">
          Final Reinforcement Table
          <Badge variant={result.oneWay?.status === 'Unsafe' || result.twoWay?.status === 'Unsafe' ? 'destructive' : 'default'} className="bg-white text-[#476680] hover:bg-white/90">
            {result.oneWay?.status || result.twoWay?.status}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <TooltipProvider>
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Location</TableHead>
                  <TableHead className="whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      Moment (kNm)
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-xs">
                          <p className="font-mono text-[10px] leading-tight text-foreground p-1">
                            {momentFormula}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </TableHead>
                  <TableHead className="whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      Ast Req (mm²)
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
                  </TableHead>
                  <TableHead>Bar Dia</TableHead>
                  <TableHead className="whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      Spacing Req (mm)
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
                  </TableHead>
                  <TableHead>Spacing Prov (mm)</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inputs.slabType === 'one-way' && result.oneWay && (
                  <TableRow>
                    <TableCell className="font-medium">Main Span (Lx)</TableCell>
                    <TableCell>{formatNum(result.oneWay.Mu)}</TableCell>
                    <TableCell>{formatNum(result.oneWay.astRequired, 0)}</TableCell>
                    <TableCell>{inputs.barDia} mm</TableCell>
                    <TableCell>{formatNum(result.oneWay.spacingRequired, 0)}</TableCell>
                    <TableCell>{formatNum(result.oneWay.spacingProvided, 0)}</TableCell>
                    <TableCell className={result.oneWay.status === 'Safe' ? 'status-ok' : 'status-unsafe'}>
                      {result.oneWay.status}
                    </TableCell>
                  </TableRow>
                )}
                {inputs.slabType === 'two-way' && result.twoWay && (
                  <>
                    <TableRow>
                      <TableCell className="font-medium">Short Span (Lx)</TableCell>
                      <TableCell>{formatNum(result.twoWay.Mx)}</TableCell>
                      <TableCell>{formatNum(result.twoWay.astX, 0)}</TableCell>
                      <TableCell>{inputs.barDia} mm</TableCell>
                      <TableCell>{formatNum(result.twoWay.spacingX, 0)}</TableCell>
                      <TableCell>{formatNum(result.twoWay.spacingX, 0)}</TableCell>
                      <TableCell className={result.twoWay.status === 'Safe' ? 'status-ok' : 'status-unsafe'}>
                        {result.twoWay.status}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Long Span (Ly)</TableCell>
                      <TableCell>{formatNum(result.twoWay.My)}</TableCell>
                      <TableCell>{formatNum(result.twoWay.astY, 0)}</TableCell>
                      <TableCell>{inputs.barDia} mm</TableCell>
                      <TableCell>{formatNum(result.twoWay.spacingY, 0)}</TableCell>
                      <TableCell>{formatNum(result.twoWay.spacingY, 0)}</TableCell>
                      <TableCell className={result.twoWay.status === 'Safe' ? 'status-ok' : 'status-unsafe'}>
                        {result.twoWay.status}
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