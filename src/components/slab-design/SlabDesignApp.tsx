"use client"

import React, { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputSection } from "./InputSection";
import { ResultsPanel } from "./ResultsPanel";
import { DesignChecks } from "./DesignChecks";
import { SlabDiagrams } from "./SlabDiagrams";
import { AIExplainer } from "./AIExplainer";
import { SlabInputs, calculateSlabDesign, DesignResult } from "@/lib/slab-calculations";
import { FileText, RotateCcw, Printer } from "lucide-react";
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
  steelGrade: "415",
  floorFinish: 1.0,
  liveLoad: 3.0,
  partitionLoad: 0,
  provided: {
    oneWaySpan: { dia: 10, spacing: 150 },
    oneWaySupport: { dia: 10, spacing: 150 },
    twoWaySpanX: { dia: 10, spacing: 150 },
    twoWaySpanY: { dia: 10, spacing: 150 },
  }
};

export const SlabDesignApp: React.FC = () => {
  const [inputs, setInputs] = useState<SlabInputs>(DEFAULT_INPUTS);
  const [projectTitle, setProjectTitle] = useState("Project Title");
  const [result, setResult] = useState<DesignResult | null>(null);

  useEffect(() => {
    setResult(calculateSlabDesign(inputs));
  }, [inputs]);

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS);
    setProjectTitle("Project Title");
  };

  const handlePrint = () => {
    window.print();
  };

  const handleTitleFocus = () => {
    if (projectTitle === "Project Title") {
      setProjectTitle("");
    }
  };

  const handleTitleBlur = () => {
    if (projectTitle.trim() === "") {
      setProjectTitle("Project Title");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-50 no-print">
        <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#476680] rounded-lg flex items-center justify-center text-white font-bold text-xl">S</div>
            <div>
              <h1 className="text-xl font-bold text-[#476680] tracking-tight whitespace-nowrap">Slab Design</h1>
              <p className="text-[10px] text-muted-foreground uppercase font-semibold tracking-widest whitespace-nowrap">Developed by Ankit Tamrakar</p>
            </div>
          </div>

          <div className="w-full md:w-auto md:flex-1 md:max-w-md no-print px-2">
            <Input 
              value={projectTitle} 
              onFocus={handleTitleFocus}
              onBlur={handleTitleBlur}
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
            <div className="mb-4">
              <Tabs value={inputs.slabType} onValueChange={(v) => setInputs({...inputs, slabType: v as any})} className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-[#476680]/10 h-10">
                  <TabsTrigger value="one-way" className="data-[state=active]:bg-[#476680] data-[state=active]:text-white w-full">One-Way</TabsTrigger>
                  <TabsTrigger value="two-way" className="data-[state=active]:bg-[#476680] data-[state=active]:text-white w-full">Two-Way</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            
            <InputSection inputs={inputs} setInputs={setInputs} result={result} />
          </div>

          {/* Right Panel: Results & Diagrams */}
          <div className="lg:col-span-7 space-y-8">
            <h2 className="engineering-header">Calculation Summary & Design Checks</h2>
            
            {result && (
              <>
                <ResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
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
                <h1 className="text-3xl font-bold text-center border-b pb-4 mb-4">{projectTitle === "Project Title" ? "Structural Design Report" : projectTitle}</h1>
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