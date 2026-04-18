"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { WindInputs, WindResult } from "@/lib/wind-calculations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Info, Table as TableIcon, Plus, Trash2 } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";

interface Props {
  inputs: WindInputs;
  setInputs: (i: WindInputs) => void;
  result: WindResult;
}

export const WindResultsPanel: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const handleHeightChange = (index: number, val: string) => {
    const h = parseFloat(val) || 0;
    const newHeights = (inputs.customHeights && inputs.customHeights.length > 0)
      ? [...inputs.customHeights]
      : result.levels.map(l => l.height);
    
    newHeights[index] = h;
    setInputs({ ...inputs, customHeights: newHeights });
  };

  const handleAddLevel = () => {
    const currentHeights = (inputs.customHeights && inputs.customHeights.length > 0)
      ? [...inputs.customHeights]
      : result.levels.map(l => l.height);
    
    const lastH = currentHeights.length > 0 ? currentHeights[currentHeights.length - 1] : 0;
    const newH = lastH + (inputs.floorHeight || 3.0);
    setInputs({ ...inputs, customHeights: [...currentHeights, newH] });
  };

  const handleDeleteLevel = (index: number) => {
    const currentHeights = (inputs.customHeights && inputs.customHeights.length > 0)
      ? [...inputs.customHeights]
      : result.levels.map(l => l.height);
    
    if (currentHeights.length <= 1) return; // Maintain at least one level

    const newHeights = currentHeights.filter((_, i) => i !== index);
    setInputs({ ...inputs, customHeights: newHeights });
  };

  return (
    <div className="space-y-6">
      {/* Validation Message */}
      {!result.globalParams.isDynamicRequired && (
        <Alert className="bg-amber-50 border-amber-200">
          <Info className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-xs font-black uppercase text-amber-700">Static Design Sufficient?</AlertTitle>
          <AlertDescription className="text-[10px] text-amber-600 font-medium">
            Building height-to-width ratio is {result.globalParams.heightRatio.toFixed(2)} (&lt; 5.0). Static analysis might suffice per IS 875, but dynamic results are provided here for rigor.
          </AlertDescription>
        </Alert>
      )}

      {/* Main Results Table */}
      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <TableIcon className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-tight">Floor-wise Dynamic Calculation</CardTitle>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-bold uppercase text-[9px]">
              IS 875:2015 compliant
            </Badge>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={handleAddLevel}
              className="h-7 px-2 text-[9px] font-black uppercase gap-1.5 border-primary/30 text-primary hover:bg-primary/5"
            >
              <Plus className="h-3 w-3" /> Add Storey
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <div className="min-w-[1100px]">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow>
                    <TableHead className="text-[10px] font-black uppercase">Level</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-center w-24">Ht (m)</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-center">k2 (Peak)</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-center">k2 (Mean)</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-center">Vz (m/s)</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-center">Iz</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-center">Bs (Background)</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-center">phi (2nd Order)</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-center">Gust (G)</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-center bg-primary/5 text-primary">Force (kN)</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-center w-12">Action</TableHead>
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
                      <TableCell className="text-center text-xs font-medium text-slate-600">{lvl.k2.toFixed(3)}</TableCell>
                      <TableCell className="text-center text-xs font-medium text-slate-600">{lvl.k2_bar.toFixed(3)}</TableCell>
                      <TableCell className="text-center text-xs font-bold text-blue-600">{lvl.vz.toFixed(2)}</TableCell>
                      <TableCell className="text-center text-xs font-medium">{lvl.iz.toFixed(3)}</TableCell>
                      <TableCell className="text-center text-xs font-medium text-slate-500">{lvl.bs.toFixed(3)}</TableCell>
                      <TableCell className="text-center text-xs font-medium text-slate-600">{lvl.phi.toFixed(3)}</TableCell>
                      <TableCell className="text-center text-xs font-black text-amber-600">{lvl.G.toFixed(3)}</TableCell>
                      <TableCell className="text-center text-xs font-black bg-primary/5 text-primary">{lvl.force.toFixed(2)}</TableCell>
                      <TableCell className="text-center">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-7 w-7 text-destructive hover:bg-destructive/10" 
                          onClick={() => handleDeleteLevel(idx)}
                          disabled={result.levels.length <= 1}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
