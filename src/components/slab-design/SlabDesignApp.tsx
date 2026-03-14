"use client"

import React, { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputSection } from "./InputSection";
import { ResultsPanel } from "./ResultsPanel";
import { DesignChecks } from "./DesignChecks";
import { SlabDiagrams } from "./SlabDiagrams";
import { DesignReport } from "./DesignReport";
import { SlabInputs, calculateSlabDesign, DesignResult } from "@/lib/slab-calculations";
import { RotateCcw, Printer } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const DEFAULT_INPUTS: SlabInputs = {
  slabId: "S-01",
  slabType: 'one-way',
  condition: 'simply-supported',
  twoWayCondition: 1,
  lx: 4.0,
  ly: 6.0,
  totalDepth: 150,
  clearCover: 20,
  concreteGrade: 20,
  steelGrade: "415",
  floorFinish: 1.0,
  liveLoad: 3.0,
  partitionLoad: 0,
  provided: {
    oneWaySpan: { dia: 10, spacing: 150 },
    oneWaySupport: { dia: 10, spacing: 150 },
    twoWaySpanX: { dia: 10, spacing: 150 },
    twoWaySupportX: { dia: 10, spacing: 150 },
    twoWaySpanY: { dia: 10, spacing: 150 },
    twoWaySupportY: { dia: 10, spacing: 150 },
  }
};

export const SlabDesignApp: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [inputs, setInputs] = useState<SlabInputs>(DEFAULT_INPUTS);
  const [projectTitle, setProjectTitle] = useState("");
  const [result, setResult] = useState<DesignResult | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      setResult(calculateSlabDesign(inputs));
    }
  }, [inputs, mounted]);

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS);
    setProjectTitle("");
  };

  const handlePrint = () => {
    window.print();
  };

  if (!mounted) {
    return <div className="min-h-screen bg-background" />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <header className="bg-white border-b shadow-sm sticky top-0 z-50 no-print">
        <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#3b5166] to-[#24374a] rounded-xl flex items-center justify-center text-white font-black text-xl shadow-inner">S</div>
            <div>
              <h1 
                className="text-2xl font-black text-[#3b5166] tracking-tighter whitespace-nowrap italic"
                style={{ fontFamily: "'Copperplate', 'Copperplate Gothic Light', serif" }}
              >
                SlabSense
              </h1>
              <p 
                className="text-[9px] text-muted-foreground uppercase font-bold tracking-[0.2em] whitespace-nowrap"
                style={{ fontFamily: "'Copperplate', 'Copperplate Gothic Light', serif" }}
              >
                Developed by Ankit Tamrakar
              </p>
            </div>
          </div>

          <div className="w-full md:w-auto md:flex-1 md:max-w-md no-print px-2">
            <Input 
              value={projectTitle} 
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="Enter Project Title..."
              className="h-9 bg-accent/30 border-muted focus-visible:ring-primary/20 text-sm font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon" onClick={handlePrint}><Printer className="h-4 w-4" /></Button>
                </TooltipTrigger>
                <TooltipContent>Print / Export PDF Report</TooltipContent>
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

      <main className="container mx-auto px-4 py-8 no-print">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="mb-4">
              <Tabs value={inputs.slabType} onValueChange={(v) => setInputs({...inputs, slabType: v as any})} className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-[#3b5166]/10 h-10">
                  <TabsTrigger value="one-way" className="data-[state=active]:bg-[#3b5166] data-[state=active]:text-white w-full">One-Way</TabsTrigger>
                  <TabsTrigger value="two-way" className="data-[state=active]:bg-[#3b5166] data-[state=active]:text-white w-full">Two-Way</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            
            <InputSection inputs={inputs} setInputs={setInputs} result={result} />
          </div>

          <div className="lg:col-span-7 space-y-8">
            <h2 className="engineering-header">Calculation Summary & Design Checks</h2>
            
            {result && (
              <>
                <ResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
                <DesignChecks result={result} />
                <SlabDiagrams inputs={inputs} result={result} />
              </>
            )}
          </div>
        </div>
      </main>

      {/* Professional Print Report (Visible only during printing) */}
      {result && <DesignReport inputs={inputs} result={result} projectTitle={projectTitle} />}
    </div>
  );
};