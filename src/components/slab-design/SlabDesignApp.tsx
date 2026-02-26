"use client"

import React, { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InputSection } from "./InputSection";
import { ResultsPanel } from "./ResultsPanel";
import { DesignChecks } from "./DesignChecks";
import { SlabDiagrams } from "./SlabDiagrams";
import { AIExplainer } from "./AIExplainer";
import { SlabInputs, calculateSlabDesign, DesignResult } from "@/lib/slab-calculations";
import { Save, FileText, RotateCcw, Download, Printer, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const DEFAULT_INPUTS: SlabInputs = {
  slabId: "S-01",
  slabType: 'one-way',
  condition: 'simply-supported',
  lx: 4.0,
  ly: 6.0,
  totalDepth: 150,
  effectiveCover: 20,
  barDia: 10,
  concreteGrade: 20,
  steelGrade: 415,
  floorFinish: 1.0,
  liveLoad: 3.0,
  partitionLoad: 0,
};

export const SlabDesignApp: React.FC = () => {
  const [inputs, setInputs] = useState<SlabInputs>(DEFAULT_INPUTS);
  const [result, setResult] = useState<DesignResult | null>(null);

  // Auto-calculate on input change
  useEffect(() => {
    setResult(calculateSlabDesign(inputs));
  }, [inputs]);

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS);
  };

  const handleSave = () => {
    localStorage.setItem('slab-design-project', JSON.stringify(inputs));
    alert('Project saved locally.');
  };

  const handleLoad = () => {
    const saved = localStorage.getItem('slab-design-project');
    if (saved) {
      setInputs(JSON.parse(saved));
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-50 no-print">
        <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#476680] rounded-lg flex items-center justify-center text-white font-bold text-xl">S</div>
            <div>
              <h1 className="text-2xl font-bold text-[#476680] tracking-tight">SlabDesign Pro</h1>
              <p className="text-xs text-muted-foreground uppercase font-semibold tracking-widest">IS 456:2000 Compliance Tool</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon" onClick={handleSave}><Save className="h-4 w-4" /></Button>
                </TooltipTrigger>
                <TooltipContent>Save Locally</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon" onClick={handleLoad}><FileText className="h-4 w-4" /></Button>
                </TooltipTrigger>
                <TooltipContent>Load Previous</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon" onClick={handlePrint}><Printer className="h-4 w-4" /></Button>
                </TooltipTrigger>
                <TooltipContent>Print / Export PDF</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon" onClick={handleReset} className="text-destructive"><RotateCcw className="h-4 w-4" /></Button>
                </TooltipTrigger>
                <TooltipContent>Reset All</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Panel: Inputs */}
          <div className="lg:col-span-5 space-y-6 no-print">
            <div className="flex justify-between items-end mb-4">
              <h2 className="engineering-header mb-0 flex-1">Design Parameters</h2>
              <Tabs value={inputs.slabType} onValueChange={(v) => setInputs({...inputs, slabType: v as any})} className="ml-4">
                <TabsList className="grid w-[240px] grid-cols-2 bg-[#476680]/10">
                  <TabsTrigger value="one-way" className="data-[state=active]:bg-[#476680] data-[state=active]:text-white">One-Way</TabsTrigger>
                  <TabsTrigger value="two-way" className="data-[state=active]:bg-[#476680] data-[state=active]:text-white">Two-Way</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            
            <InputSection inputs={inputs} setInputs={setInputs} />
            
            {/* Real-time Load Summary */}
            <Card className="border-2 border-primary/20 bg-primary/5 shadow-sm">
              <CardContent className="p-6">
                <h3 className="text-sm font-semibold text-primary uppercase mb-4 tracking-wider flex items-center gap-2">
                  <Info className="h-4 w-4" /> Real-Time Load Summary
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Total Dead</p>
                    <p className="text-xl font-bold text-[#476680]">{result?.loads.deadLoad.toFixed(2)} <span className="text-[10px]">kN/m²</span></p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Total Live</p>
                    <p className="text-xl font-bold text-[#476680]">{result?.loads.liveLoad.toFixed(2)} <span className="text-[10px]">kN/m²</span></p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Unfactored</p>
                    <p className="text-xl font-bold text-[#476680]">{result?.loads.totalLoad.toFixed(2)} <span className="text-[10px]">kN/m²</span></p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-primary uppercase font-bold">Factored (Wu)</p>
                    <p className="text-xl font-bold text-primary">{result?.loads.factoredLoad.toFixed(2)} <span className="text-[10px]">kN/m²</span></p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel: Results & Diagrams */}
          <div className="lg:col-span-7 space-y-8">
            <h2 className="engineering-header">Calculation Summary & Design Checks</h2>
            
            {result && (
              <>
                <ResultsPanel inputs={inputs} result={result} />
                <DesignChecks result={result} />
                <div className="no-print">
                  <SlabDiagrams inputs={inputs} result={result} />
                </div>
                <div className="no-print">
                  <AIExplainer inputs={inputs} result={result} />
                </div>
              </>
            )}

            {/* Print Only Header Info */}
            <div className="hidden print:block space-y-6 mt-10">
              <div className="border-2 p-6 rounded-lg bg-white">
                <h1 className="text-3xl font-bold text-center border-b pb-4 mb-4">Structural Design Report</h1>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><strong>Project ID:</strong> {inputs.slabId}</div>
                  <div><strong>Slab Type:</strong> {inputs.slabType.toUpperCase()}</div>
                  <div><strong>Concrete Grade:</strong> M{inputs.concreteGrade}</div>
                  <div><strong>Steel Grade:</strong> Fe{inputs.steelGrade}</div>
                  <div><strong>Span (Lx):</strong> {inputs.lx} m</div>
                  <div><strong>Overall Depth (D):</strong> {inputs.totalDepth} mm</div>
                </div>
              </div>
              <p className="text-center text-[10px] text-muted-foreground mt-20">Designed using SlabDesign Pro Web Tool | compliant with IS 456:2000</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
