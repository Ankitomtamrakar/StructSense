"use client"

import React, { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { InputSection } from "./InputSection";
import { ResultsPanel } from "./ResultsPanel";
import { DesignChecks } from "./DesignChecks";
import { SlabDiagrams } from "./SlabDiagrams";
import { DesignReport } from "./DesignReport";
import { SlabInputs, calculateSlabDesign, DesignResult } from "@/lib/slab-calculations";
import { RotateCcw, Printer, ShieldCheck, ShieldAlert, Cpu, ArrowRight } from "lucide-react";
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

  const handleOpenStaircase = () => {
    window.open('staircase.html', '_blank');
  };

  if (!mounted) {
    return <div className="min-h-screen bg-background" />;
  }

  const overallStatus = inputs.slabType === 'one-way' ? result?.oneWay?.status : result?.twoWay?.status;
  const isSafe = overallStatus === 'Safe';

  return (
    <div className="min-h-screen engineering-pattern pb-20">
      <header className="bg-white border-b sticky top-0 z-50 no-print shadow-sm">
        <div className="container mx-auto px-6 py-3 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h1 
                className="text-xl font-bold text-primary tracking-tight leading-tight"
                style={{ fontFamily: "'Copperplate', 'Copperplate Gothic Light', serif" }}
              >
                SlabSense
              </h1>
              <p 
                className="text-[8px] text-muted-foreground uppercase font-bold tracking-widest"
                style={{ fontFamily: "'Copperplate', 'Copperplate Gothic Light', serif" }}
              >
                Developed by Ankit Tamrakar
              </p>
            </div>
          </div>

          <div className="flex-1 max-w-sm">
            <Input 
              value={projectTitle} 
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="Project Title (e.g. Ground Floor Slab)..."
              className="h-9 bg-muted/50 border-transparent focus:bg-white focus:border-primary/30 transition-all text-sm font-medium rounded-full px-4"
            />
          </div>

          <div className="flex items-center gap-4">
            <Tabs 
              value={inputs.slabType} 
              onValueChange={(v) => setInputs({...inputs, slabType: v as any})}
            >
              <TabsList className="bg-muted rounded-full p-1 h-9">
                <TabsTrigger value="one-way" className="rounded-full px-4 text-xs h-7">One-Way</TabsTrigger>
                <TabsTrigger value="two-way" className="rounded-full px-4 text-xs h-7">Two-Way</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="h-6 w-px bg-border hidden md:block" />

            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handlePrint} className="rounded-full h-9 w-9">
                      <Printer className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Print/Export PDF Report</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handleReset} className="rounded-full text-destructive hover:bg-destructive/10 h-9 w-9">
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Reset All Inputs</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10 no-print">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Side: Inputs */}
          <div className="lg:col-span-4 space-y-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Input Parameters</h2>
              <Badge variant="outline" className="text-[10px] uppercase font-bold px-2 bg-white">IS 456:2000</Badge>
            </div>
            <InputSection inputs={inputs} setInputs={setInputs} result={result} />
          </div>

          {/* Right Side: Results Dashboard */}
          <div className="lg:col-span-8 space-y-8">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Calculation Summary</h2>
              {result && (
                <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-sm ${isSafe ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                  {isSafe ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                  <span className="text-xs font-black uppercase tracking-wider">
                    Design Status: {isSafe ? 'Safe' : 'Unsafe'}
                  </span>
                </div>
              )}
            </div>
            
            {result && (
              <div className="space-y-8">
                <ResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
                <DesignChecks result={result} />
                <SlabDiagrams inputs={inputs} result={result} />
              </div>
            )}
          </div>
        </div>

        {/* Staircase Design Navigation Button */}
        <div className="mt-16 flex justify-center no-print">
          <Button 
            onClick={handleOpenStaircase}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-10 py-8 rounded-[8px] shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl active:scale-95 flex items-center gap-3 text-lg font-bold border-none group"
          >
            <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-1" />
            Open Staircase Design
          </Button>
        </div>
      </main>

      {/* Professional Print Report */}
      {result && <DesignReport inputs={inputs} result={result} projectTitle={projectTitle} />}
    </div>
  );
};
