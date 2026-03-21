"use client"

import React, { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputSection } from "./InputSection";
import { ResultsPanel } from "./ResultsPanel";
import { DesignChecks } from "./DesignChecks";
import { SlabDepthCheck } from "./SlabDepthCheck";
import { SlabDiagrams } from "./SlabDiagrams";
import { DesignReport } from "./DesignReport";
import { StaircaseDesignModule, DEFAULT_STAIR_INPUTS } from "@/components/staircase-design/StaircaseDesignModule";
import { StaircaseReport } from "@/components/staircase-design/StaircaseReport";
import { BeamDesignModule } from "@/components/beam-design/BeamDesignModule";
import { ColumnDesignModule } from "@/components/column-design/ColumnDesignModule";
import { SlabInputs, calculateSlabDesign, DesignResult } from "@/lib/slab-calculations";
import { StaircaseInputs, calculateStaircase, StaircaseResult } from "@/lib/staircase-calculations";
import { BeamInputs, calculateBeam, BeamResult } from "@/lib/beam-calculations";
import { ColumnInputs, calculateColumn, ColumnResult } from "@/lib/column-calculations";
import { RotateCcw, Printer, ShieldCheck, ShieldAlert, Cpu, ArrowRight, Box, Columns } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const DEFAULT_SLAB_INPUTS: SlabInputs = {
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

const DEFAULT_BEAM_INPUTS: BeamInputs = {
  beamId: "B-01",
  span: 5.0,
  width: 230,
  depth: 450,
  clearCover: 25,
  concreteGrade: 20,
  steelGrade: "415",
  udl: 20,
  pointLoads: [],
  providedMain: { dia: 16, count: 3 },
  providedShear: { dia: 8, legs: 2, spacing: 150 }
};

const DEFAULT_COLUMN_INPUTS: ColumnInputs = {
  columnId: "C-01",
  width: 300,
  depth: 300,
  length: 3.0,
  concreteGrade: 20,
  steelGrade: "415",
  axialLoad: 1000,
  providedMain: { dia: 16, count: 4 },
  providedTie: { dia: 8, pitch: 150 }
};

type ActiveModule = 'slab' | 'staircase' | 'beam' | 'column';

export const SlabDesignApp: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [activeModule, setActiveModule] = useState<ActiveModule>('slab');
  const [projectTitle, setProjectTitle] = useState("");
  
  // Slab state
  const [slabInputs, setSlabInputs] = useState<SlabInputs>(DEFAULT_SLAB_INPUTS);
  const [slabResult, setSlabResult] = useState<DesignResult | null>(null);

  // Staircase state
  const [stairInputs, setStairInputs] = useState<StaircaseInputs>(DEFAULT_STAIR_INPUTS);
  const [stairResult, setStairResult] = useState<StaircaseResult | null>(null);

  // Beam state
  const [beamInputs, setBeamInputs] = useState<BeamInputs>(DEFAULT_BEAM_INPUTS);
  const [beamResult, setBeamResult] = useState<BeamResult | null>(null);

  // Column state
  const [columnInputs, setColumnInputs] = useState<ColumnInputs>(DEFAULT_COLUMN_INPUTS);
  const [columnResult, setColumnResult] = useState<ColumnResult | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      setSlabResult(calculateSlabDesign(slabInputs));
      setStairResult(calculateStaircase(stairInputs));
      setBeamResult(calculateBeam(beamInputs));
      setColumnResult(calculateColumn(columnInputs));
    }
  }, [slabInputs, stairInputs, beamInputs, columnInputs, mounted]);

  const handleReset = () => {
    setSlabInputs(DEFAULT_SLAB_INPUTS);
    setStairInputs(DEFAULT_STAIR_INPUTS);
    setBeamInputs(DEFAULT_BEAM_INPUTS);
    setColumnInputs(DEFAULT_COLUMN_INPUTS);
    setProjectTitle("");
  };

  const handlePrint = () => {
    window.print();
  };

  if (!mounted) return <div className="min-h-screen bg-background" />;

  const isSlabSafe = slabInputs.slabType === 'one-way' ? slabResult?.oneWay?.status === 'Safe' : slabResult?.twoWay?.status === 'Safe';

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
                value={slabInputs.slabType} 
                onValueChange={(v) => setSlabInputs({ ...slabInputs, slabType: v as 'one-way' | 'two-way' })}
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
        {activeModule === 'slab' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between no-print">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Slab Parameters</h2>
              {slabResult && (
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
                <InputSection inputs={slabInputs} setInputs={setSlabInputs} result={slabResult} />
              </div>
              <div className="lg:col-span-8 space-y-8">
                {slabResult && (
                  <>
                    <ResultsPanel inputs={slabInputs} setInputs={setSlabInputs} result={slabResult} />
                    <SlabDepthCheck result={slabResult} />
                    <DesignChecks result={slabResult} />
                    <SlabDiagrams inputs={slabInputs} result={slabResult} />
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {activeModule === 'staircase' && (
          <StaircaseDesignModule 
            onSwitchToSlab={() => setActiveModule('slab')} 
            projectTitle={projectTitle}
            inputs={stairInputs}
            setInputs={setStairInputs}
            result={stairResult}
          />
        )}

        {activeModule === 'beam' && (
          <BeamDesignModule 
            onBack={() => setActiveModule('slab')}
            projectTitle={projectTitle}
            inputs={beamInputs}
            setInputs={setBeamInputs}
            result={beamResult}
          />
        )}

        {activeModule === 'column' && (
          <ColumnDesignModule 
            onBack={() => setActiveModule('slab')}
            projectTitle={projectTitle}
            inputs={columnInputs}
            setInputs={setColumnInputs}
            result={columnResult}
          />
        )}

        {/* Navigation Grid */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto no-print">
          <Button 
            onClick={() => setActiveModule('staircase')}
            className="h-auto py-6 bg-white border border-slate-200 hover:border-primary/40 hover:bg-primary/5 text-slate-800 shadow-sm transition-all flex flex-col items-center gap-3 rounded-2xl group"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <path d="M3 21h18" />
                <path d="M3 21v-4h4v-4h4v-4h4v-4h4" />
              </svg>
            </div>
            <span className="text-sm font-bold uppercase tracking-widest">Staircase Design</span>
          </Button>

          <Button 
            onClick={() => setActiveModule('beam')}
            className="h-auto py-6 bg-white border border-slate-200 hover:border-primary/40 hover:bg-primary/5 text-slate-800 shadow-sm transition-all flex flex-col items-center gap-3 rounded-2xl group"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Box className="h-6 w-6" />
            </div>
            <span className="text-sm font-bold uppercase tracking-widest">Beam Design</span>
          </Button>

          <Button 
            onClick={() => setActiveModule('column')}
            className="h-auto py-6 bg-white border border-slate-200 hover:border-primary/40 hover:bg-primary/5 text-slate-800 shadow-sm transition-all flex flex-col items-center gap-3 rounded-2xl group"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Columns className="h-6 w-6" />
            </div>
            <span className="text-sm font-bold uppercase tracking-widest">Column Design</span>
          </Button>
        </div>
      </main>

      {/* Global Reports */}
      {activeModule === 'slab' && slabResult && (
        <DesignReport inputs={slabInputs} result={slabResult} projectTitle={projectTitle} />
      )}
      {activeModule === 'staircase' && stairResult && (
        <StaircaseReport inputs={stairInputs} result={stairResult} projectTitle={projectTitle} />
      )}
      {/* Beam and Column reports can be expanded similarly */}
    </div>
  );
};