"use client"

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { WindInputs, WindResult } from "@/lib/wind-calculations";
import { Badge } from "@/components/ui/badge";
import { Info, Table as TableIcon, Settings2 } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface Props {
  inputs: WindInputs;
  setInputs: (i: WindInputs) => void;
  result: WindResult;
}

type ColumnId = 'k2' | 'k2_bar' | 'hs' | 'bs' | 'phi' | 'G' | 'Mc' | 'forceAlong' | 'forceAcross';

export const WindResultsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const [visibleColumns, setVisibleColumns] = useState<Record<ColumnId, boolean>>({
    k2: true,
    k2_bar: true,
    hs: false,
    bs: false,
    phi: false,
    G: true,
    Mc: true,
    forceAlong: true,
    forceAcross: true,
  });

  const handleHeightChange = (index: number, val: string) => {
    const h = parseFloat(val) || 0;
    const newHeights = (inputs.customHeights && inputs.customHeights.length > 0)
      ? [...inputs.customHeights]
      : result.levels.map(l => l.height);
    
    newHeights[index] = h;
    setInputs({ ...inputs, customHeights: newHeights });
  };

  const toggleColumn = (id: ColumnId) => {
    setVisibleColumns(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {!result.globalParams.isDynamicRequired && (
        <Alert className="bg-amber-50 border-amber-200">
          <Info className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-xs font-black uppercase text-amber-700">Static Design Sufficient?</AlertTitle>
          <AlertDescription className="text-[10px] text-amber-600 font-medium">
            Building height-to-width ratio is {result.globalParams.heightRatio.toFixed(2)} (&lt; 5.0). Static analysis might suffice per IS 875, but dynamic results are provided here for rigor.
          </AlertDescription>
        </Alert>
      )}

      <Card className="shadow-lg border-border/60 overflow-hidden">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <TableIcon className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-tight">Floor-wise Dynamic Calculation</CardTitle>
          </div>
          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-2 rounded-full border-slate-200 text-[10px] font-bold uppercase tracking-wider">
                  <Settings2 className="h-3.5 w-3.5" /> Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Select Visible Data</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem checked={visibleColumns.k2} onCheckedChange={() => toggleColumn('k2')}>Peak Factor (k2)</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={visibleColumns.k2_bar} onCheckedChange={() => toggleColumn('k2_bar')}>Mean Factor (k2_bar)</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={visibleColumns.hs} onCheckedChange={() => toggleColumn('hs')}>Height Factor (Hs)</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={visibleColumns.bs} onCheckedChange={() => toggleColumn('bs')}>Background Factor (Bs)</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={visibleColumns.phi} onCheckedChange={() => toggleColumn('phi')}>Phi (φ)</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={visibleColumns.G} onCheckedChange={() => toggleColumn('G')}>Gust Factor (G)</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={visibleColumns.Mc} onCheckedChange={() => toggleColumn('Mc')}>Base Moment (Mc)</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={visibleColumns.forceAlong} onCheckedChange={() => toggleColumn('forceAlong')}>Force Along (Fx)</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={visibleColumns.forceAcross} onCheckedChange={() => toggleColumn('forceAcross')}>Force Across (Fy)</DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-bold uppercase text-[9px]">
              IS 875:2015 compliant
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow>
                  <TableHead className="text-[10px] font-black uppercase whitespace-nowrap">Level</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-center w-24 whitespace-nowrap">Ht (m)</TableHead>
                  {visibleColumns.k2 && <TableHead className="text-[10px] font-black uppercase text-center whitespace-nowrap">k2</TableHead>}
                  {visibleColumns.k2_bar && <TableHead className="text-[10px] font-black uppercase text-center whitespace-nowrap">k2_bar</TableHead>}
                  {visibleColumns.hs && <TableHead className="text-[10px] font-black uppercase text-center whitespace-nowrap">Hs</TableHead>}
                  {visibleColumns.bs && <TableHead className="text-[10px] font-black uppercase text-center whitespace-nowrap">Bs</TableHead>}
                  {visibleColumns.phi && <TableHead className="text-[10px] font-black uppercase text-center whitespace-nowrap">φ</TableHead>}
                  {visibleColumns.G && <TableHead className="text-[10px] font-black uppercase text-center whitespace-nowrap text-amber-600">G</TableHead>}
                  {visibleColumns.Mc && <TableHead className="text-[10px] font-black uppercase text-center whitespace-nowrap text-indigo-600">Mc (kNm)</TableHead>}
                  {visibleColumns.forceAlong && <TableHead className="text-[10px] font-black uppercase text-center bg-primary/5 text-primary whitespace-nowrap">Fx (Along)</TableHead>}
                  {visibleColumns.forceAcross && <TableHead className="text-[10px] font-black uppercase text-center bg-indigo-50 text-indigo-700 whitespace-nowrap">Fy (Across)</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.levels.map((lvl, idx) => (
                  <TableRow key={lvl.level} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="text-xs font-bold py-3">{lvl.level}</TableCell>
                    <TableCell className="p-2">
                      <Input 
                        type="number" 
                        step="0.1" 
                        value={lvl.height} 
                        onChange={(e) => handleHeightChange(idx, e.target.value)} 
                        className="h-8 text-xs text-center font-bold"
                      />
                    </TableCell>
                    {visibleColumns.k2 && <TableCell className="text-center text-xs font-medium text-slate-600">{lvl.k2.toFixed(3)}</TableCell>}
                    {visibleColumns.k2_bar && <TableCell className="text-center text-xs font-medium text-slate-600">{lvl.k2_bar.toFixed(3)}</TableCell>}
                    {visibleColumns.hs && <TableCell className="text-center text-xs font-medium text-slate-600">{lvl.hs.toFixed(3)}</TableCell>}
                    {visibleColumns.bs && <TableCell className="text-center text-xs font-medium text-slate-600">{lvl.bs.toFixed(3)}</TableCell>}
                    {visibleColumns.phi && <TableCell className="text-center text-xs font-medium text-slate-600">{lvl.phi.toFixed(3)}</TableCell>}
                    {visibleColumns.G && <TableCell className="text-center text-xs font-black text-amber-600">{lvl.G.toFixed(3)}</TableCell>}
                    {visibleColumns.Mc && <TableCell className="text-center text-xs font-bold text-indigo-600">{lvl.Mc.toFixed(2)}</TableCell>}
                    {visibleColumns.forceAlong && <TableCell className="text-center text-xs font-black bg-primary/5 text-primary">{lvl.forceAlong.toFixed(2)} kN</TableCell>}
                    {visibleColumns.forceAcross && <TableCell className="text-center text-xs font-black bg-indigo-50/30 text-indigo-700">{lvl.forceAcross.toFixed(2)} kN</TableCell>}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
