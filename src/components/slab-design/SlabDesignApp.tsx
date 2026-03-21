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
import { StaircaseDesignModule } from "@/components/staircase-design/StaircaseDesignModule";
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

type ActiveModule = 'slab' | 'staircase';

export const SlabDesignApp: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [activeModule, setActiveModule] = useState<ActiveModule>('slab');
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

  if (!mounted) return <div className="min-h-screen bg-background" />;

  const isSlabSafe = inputs.slabType === 'one-way' ? result?.oneWay?.status === 'Safe' : result?.twoWay?.status === 'Safe';

  return (
    <div className="min-h-screen engineering-pattern pb-20">
      <header className="bg-white border-b sticky top-0 z-50 no-print shadow-sm">
        <div className="container mx-auto px-6 py-3 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary tracking-tight leading-tight">StructSense</h1>
              <p className="text-[8px] text-muted-foreground uppercase font-bold tracking-widest">Ankit Tamrakar</p>
            </div>
          </div>

          <div className="flex-1 max-w-sm">
            <Input 
              value={projectTitle} 
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="Project Title (e.g. Ground Floor)..."
              className="h-9 bg-muted/50 border-transparent focus:bg-white transition-all text-sm rounded-full px-4"
            />
          </div>

          <div className="flex items-center gap-4">
            {activeModule === 'slab' && (
              <Tabs 
                value={inputs.slabType} 
                onValueChange={(v) => setInputs({ ...inputs, slabType: v as 'one-way' | 'two-way' })}
              >
                <TabsList className="bg-muted rounded-full p-1 h-9">
                  <TabsTrigger value="one-way" className="rounded-full px-4 text-xs h-7">One Way</TabsTrigger>
                  <TabsTrigger value="two-way" className="rounded-full px-4 text-xs h-7">Two Way</TabsTrigger>
                </TabsList>
              </Tabs>
            )}

            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handlePrint} className="rounded-full h-9 w-9">
                      <Printer className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Print Report</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handleReset} className="rounded-full text-destructive h-9 w-9">
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Reset</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10 no-print">
        {activeModule === 'slab' ? (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between no-print">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Slab Parameters</h2>
              {result && (
                <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-sm ${isSlabSafe ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                  {isSlabSafe ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                  <span className="text-xs font-black uppercase tracking-wider">
                    Slab Status: {isSlabSafe ? 'Safe' : 'Unsafe'}
                  </span>
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4 no-print">
                <InputSection inputs={inputs} setInputs={setInputs} result={result} />
              </div>
              <div className="lg:col-span-8 space-y-8">
                {result && (
                  <>
                    <ResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
                    <DesignChecks result={result} />
                    <SlabDiagrams inputs={inputs} result={result} />
                  </>
                )}
              </div>
            </div>

            <div className="mt-16 flex justify-center no-print">
              <Button 
                onClick={() => setActiveModule('staircase')}
                className="bg-primary hover:bg-primary/90 text-white px-10 py-6 rounded-lg shadow-lg transition-all hover:scale-105 flex items-center gap-3 text-lg font-bold"
              >
                <ArrowRight className="h-6 w-6" />
                Proceed to Staircase Design
              </Button>
            </div>
          </div>
        ) : (
          <StaircaseDesignModule onSwitchToSlab={() => setActiveModule('slab')} projectTitle={projectTitle} />
        )}
      </main>

      {/* Global Reports (Hidden unless printing) */}
      {activeModule === 'slab' && result && <DesignReport inputs={inputs} result={result} projectTitle={projectTitle} />}
    </div>
  );
};