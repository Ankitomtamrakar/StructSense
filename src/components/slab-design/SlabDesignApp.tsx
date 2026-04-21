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
import { BeamReport } from "@/components/beam-design/BeamReport";
import { ColumnDesignModule } from "@/components/column-design/ColumnDesignModule";
import { ColumnReport } from "@/components/column-design/ColumnReport";
import { FoundationDesignModule } from "@/components/foundation-design/FoundationDesignModule";
import { FoundationReport } from "@/components/foundation-design/FoundationReport";
import { WindDesignModule } from "@/components/wind-design/WindDesignModule";
import { WindReport } from "@/components/wind-design/WindReport";
import { SlabInputs, calculateSlabDesign, DesignResult } from "@/lib/slab-calculations";
import { StaircaseInputs, calculateStaircase, StaircaseResult } from "@/lib/staircase-calculations";
import { BeamInputs, calculateBeam, BeamResult } from "@/lib/beam-calculations";
import { ColumnInputs, calculateColumn, ColumnResult } from "@/lib/column-calculations";
import { FoundationInputs, calculateFoundation, FoundationResult } from "@/lib/foundation-calculations";
import { WindInputs, calculateWind, WindResult } from "@/lib/wind-calculations";
import { RotateCcw, Printer, ShieldCheck, ShieldAlert, Cpu, Wind, Info } from "lucide-react";
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

const DEFAULT_SLAB_INPUTS: SlabInputs = {
  slabId: "",
  slabType: 'one-way',
  condition: 'simply-supported',
  twoWayCondition: 1,
  lx: 0,
  ly: 0,
  totalDepth: 0,
  totalDepthEdge: 0,
  clearCover: 20,
  concreteGrade: 30,
  steelGrade: "500",
  floorFinish: 0,
  liveLoad: 0,
  partitionLoad: 0,
  edgeLoad: 0,
  provided: {
    oneWaySpan: { dia: 10, spacing: 0 },
    oneWaySupport: { dia: 10, spacing: 0 },
    twoWaySpanX: { dia: 10, spacing: 0 },
    twoWaySupportX: { dia: 10, spacing: 0 },
    twoWaySpanY: { dia: 10, spacing: 0 },
    twoWaySupportY: { dia: 10, spacing: 0 },
    cantileverMain: { dia: 10, spacing: 0 },
  }
};

const INITIAL_STAIR_INPUTS: StaircaseInputs = {
  ...DEFAULT_STAIR_INPUTS,
  numTreads: 0,
  riser: 0,
  tread: 0,
  waistDepth: 0,
  landingDepth: 0,
  landingBottom: 0,
  landingTop: 0,
  floorFinish: 0,
  liveLoad: 0,
};

const DEFAULT_BEAM_INPUTS: BeamInputs = {
  beamId: "",
  span: 0,
  width: 0,
  depth: 0,
  clearCover: 25,
  concreteGrade: 30,
  steelGrade: "500",
  type: 'simply-supported',
  pointLoads: [],
  moments: [],
  uvls: [],
  providedMain: { dia: 16, count: 0 },
  providedShear: { dia: 8, legs: 2, spacing: 0 }
};

const DEFAULT_COLUMN_INPUTS: ColumnInputs = {
  columnId: "",
  width: 0,
  depth: 0,
  length: 0,
  concreteGrade: 30,
  steelGrade: "500",
  axialLoad: 0,
  momentMajor: 0,
  momentMinor: 0,
  providedMain: { dia: 16, count: 0 },
  providedTie: { dia: 8, pitch: 0 }
};

const DEFAULT_FOUNDATION_INPUTS: FoundationInputs = {
  foundationId: "",
  columnWidth: 0,
  columnDepth: 0,
  axialLoad: 0,
  sbc: 0,
  footingLength: 0,
  footingWidth: 0,
  overallDepth: 0,
  clearCover: 50,
  concreteGrade: 30,
  steelGrade: "500",
  providedMainL: { dia: 12, spacing: 0 },
  providedMainB: { dia: 12, spacing: 0 },
};

const DEFAULT_WIND_INPUTS: WindInputs = {
  windId: "",
  buildingHeight: 0,
  buildingBreadth: 0,
  buildingDepth: 0,
  floorHeight: 0,
  basicWindSpeed: 0,
  terrainCategory: 2,
  k1: 1.0,
  k3: 1.0,
  k4: 1.0,
  ka: 1.0,
  kd: 1.0,
  kc: 1.0,
  cf: 1.3,
  dampingRatio: 0.02,
  naturalFrequencyX: 0,
  naturalFrequencyY: 0,
  structureType: 'Bolted Steel Structures / RCC Structures',
};

type ActiveModule = 'slab' | 'staircase' | 'beam' | 'column' | 'foundation' | 'wind';

export const SlabDesignApp: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [activeModule, setActiveModule] = useState<ActiveModule>('slab');
  const [projectTitle, setProjectTitle] = useState("");
  
  // States
  const [slabInputs, setSlabInputs] = useState<SlabInputs>(DEFAULT_SLAB_INPUTS);
  const [slabResult, setSlabResult] = useState<DesignResult | null>(null);

  const [stairInputs, setStairInputs] = useState<StaircaseInputs>(INITIAL_STAIR_INPUTS);
  const [stairResult, setStairResult] = useState<StaircaseResult | null>(null);

  const [beamInputs, setBeamInputs] = useState<BeamInputs>(DEFAULT_BEAM_INPUTS);
  const [beamResult, setBeamResult] = useState<BeamResult | null>(null);

  const [columnInputs, setColumnInputs] = useState<ColumnInputs>(DEFAULT_COLUMN_INPUTS);
  const [columnResult, setColumnResult] = useState<ColumnResult | null>(null);

  const [foundationInputs, setFoundationInputs] = useState<FoundationInputs>(DEFAULT_FOUNDATION_INPUTS);
  const [foundationResult, setFoundationResult] = useState<FoundationResult | null>(null);

  const [windInputs, setWindInputs] = useState<WindInputs>(DEFAULT_WIND_INPUTS);
  const [windResult, setWindResult] = useState<WindResult | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      if (slabInputs.lx > 0 && slabInputs.totalDepth > 0) {
        setSlabResult(calculateSlabDesign(slabInputs));
      } else {
        setSlabResult(null);
      }

      if (stairInputs.numTreads > 0 && stairInputs.waistDepth > 0) {
        setStairResult(calculateStaircase(stairInputs));
      } else {
        setStairResult(null);
      }

      if (beamInputs.span > 0 && beamInputs.width > 0 && beamInputs.depth > 0) {
        setBeamResult(calculateBeam(beamInputs));
      } else {
        setBeamResult(null);
      }

      if (columnInputs.width > 0 && columnInputs.depth > 0 && columnInputs.axialLoad > 0) {
        setColumnResult(calculateColumn(columnInputs));
      } else {
        setColumnResult(null);
      }

      if (foundationInputs.footingLength > 0 && foundationInputs.sbc > 0) {
        setFoundationResult(calculateFoundation(foundationInputs));
      } else {
        setFoundationResult(null);
      }

      if (windInputs.buildingHeight > 0 && windInputs.basicWindSpeed > 0) {
        setWindResult(calculateWind(windInputs));
      } else {
        setWindResult(null);
      }
    }
  }, [slabInputs, stairInputs, beamInputs, columnInputs, foundationInputs, windInputs, mounted]);

  const handleReset = () => {
    setSlabInputs(DEFAULT_SLAB_INPUTS);
    setStairInputs(INITIAL_STAIR_INPUTS);
    setBeamInputs(DEFAULT_BEAM_INPUTS);
    setColumnInputs(DEFAULT_COLUMN_INPUTS);
    setFoundationInputs(DEFAULT_FOUNDATION_INPUTS);
    setWindInputs(DEFAULT_WIND_INPUTS);
    setProjectTitle("");
  };

  const handlePrint = () => {
    window.print();
  };

  if (!mounted) return <div className="min-h-screen bg-background" />;

  const allModules = [
    { 
      id: 'slab' as ActiveModule, 
      name: 'Slab Design', 
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
          <path d="M2 12l10-5 10 5-10 5-10-5z" />
          <path d="M2 16l10 5 10-5" />
          <path d="M6 10l6 3 6-3" />
        </svg>
      ), 
      bg: 'bg-indigo-50', 
      text: 'text-indigo-600' 
    },
    { 
      id: 'staircase' as ActiveModule, 
      name: 'Staircase Design', 
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
          <path d="M3 21h18" />
          <path d="M3 21v-4h4v-4h4v-4h4v-4h4" />
        </svg>
      ), 
      bg: 'bg-amber-50', 
      text: 'text-amber-600' 
    },
    { 
      id: 'beam' as ActiveModule, 
      name: 'Beam Design', 
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
          <rect x="3" y="8" width="18" height="8" rx="1" />
          <path d="M3 6v12" />
          <path d="M21 6v12" />
          <path d="M8 8v8" />
          <path d="M16 8v8" />
        </svg>
      ), 
      bg: 'bg-blue-50', 
      text: 'text-blue-600' 
    },
    { 
      id: 'column' as ActiveModule, 
      name: 'Column Design', 
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
          <rect x="8" y="3" width="8" height="18" rx="1" />
          <path d="M6 3h12" />
          <path d="M6 21h12" />
          <path d="M12 3v18" />
        </svg>
      ), 
      bg: 'bg-emerald-50', 
      text: 'text-emerald-600' 
    },
    { 
      id: 'foundation' as ActiveModule, 
      name: 'Foundation Design', 
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
          <path d="M10 3h4v8h-4z" />
          <rect x="4" y="11" width="16" height="6" rx="1" />
          <path d="M2 17h20" />
          <path d="M6 14h12" />
        </svg>
      ), 
      bg: 'bg-orange-50', 
      text: 'text-orange-600' 
    },
    { 
      id: 'wind' as ActiveModule, 
      name: 'Wind Calc', 
      icon: <Wind className="h-6 w-6" />, 
      bg: 'bg-blue-50', 
      text: 'text-blue-600' 
    },
  ];

  const getOverallSlabStatus = () => {
    if (!slabResult) return 'N/A';
    if (slabInputs.slabType === 'one-way') return slabResult.oneWay?.status;
    if (slabInputs.slabType === 'two-way') return slabResult.twoWay?.status;
    if (slabInputs.slabType === 'cantilever') return slabResult.cantilever?.status;
    return 'N/A';
  };

  const NoResultPlaceholder = ({ title }: { title: string }) => (
    <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-200 rounded-3xl bg-white/40 backdrop-blur-sm h-[400px]">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-6">
        <Info className="h-8 w-8" />
      </div>
      <h3 className="text-xl font-black text-slate-700 mb-2 uppercase tracking-tight">No Design Data</h3>
      <p className="text-slate-500 text-center max-w-sm font-medium leading-relaxed">
        Please complete the <strong>{title} Parameters</strong> on the left to generate the structural analysis and design report.
      </p>
    </div>
  );

  return (
    <div className="min-h-screen engineering-pattern pb-20">
      <header className="bg-white/80 backdrop-blur-[10px] border-b border-slate-400/20 sticky top-0 z-50 no-print shadow-sm">
        <div className="container mx-auto px-6 py-3 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center">
              <h1 className="text-3xl font-brand font-bold text-primary leading-none">Struct<span className="text-slate-400">Sense</span></h1>
            </div>
          </div>

          <div className="flex-1 max-sm:w-full max-w-sm">
            <Input 
              value={projectTitle} 
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="Project Title (e.g. Ground Floor)..."
              className="h-10 bg-white/50 border-slate-200 focus:bg-white transition-all text-sm rounded-full px-5"
            />
          </div>

          <div className="flex items-center gap-4">
            {activeModule === 'slab' && (
              <Tabs 
                value={slabInputs.slabType} 
                onValueChange={(v) => setSlabInputs({ ...slabInputs, slabType: v as 'one-way' | 'two-way' | 'cantilever' })}
              >
                <TabsList className="bg-slate-100/80 backdrop-blur-sm rounded-full p-1 h-10 border border-slate-200/50">
                  <TabsTrigger value="one-way" className="rounded-full px-5 text-xs h-8 data-[state=active]:bg-white data-[state=active]:shadow-sm">One Way</TabsTrigger>
                  <TabsTrigger value="two-way" className="rounded-full px-5 text-xs h-8 data-[state=active]:bg-white data-[state=active]:shadow-sm">Two Way</TabsTrigger>
                  <TabsTrigger value="cantilever" className="rounded-full px-5 text-xs h-8 data-[state=active]:bg-white data-[state=active]:shadow-sm">Cantilever</TabsTrigger>
                </TabsList>
              </Tabs>
            )}

            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handlePrint} className="rounded-full h-10 w-10 hover:bg-slate-100">
                      <Printer className="h-5 w-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Print Report</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handleReset} className="rounded-full text-destructive h-10 w-10 hover:bg-red-50">
                      <RotateCcw className="h-5 w-5" />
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
        {activeModule === 'slab' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between no-print">
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Slab Parameters</h2>
              {slabResult && (
                <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-[inset_0_1px_4px_rgba(255,255,255,0.8),0_2px_10px_-4px_rgba(0,0,0,0.05)] ${getOverallSlabStatus() === 'Safe' ? 'bg-emerald-50/80 border-emerald-200 text-emerald-700' : 'bg-red-50/80 border-red-200 text-red-700'}`}>
                  {getOverallSlabStatus() === 'Safe' ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                  <span className="text-xs font-black uppercase tracking-wider">
                    Slab Status: {getOverallSlabStatus()}
                  </span>
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4 no-print">
                <InputSection inputs={slabInputs} setInputs={setSlabInputs} result={slabResult} />
              </div>
              <div className="lg:col-span-8 space-y-8">
                {slabResult ? (
                  <>
                    <ResultsPanel inputs={slabInputs} setInputs={setSlabInputs} result={slabResult} />
                    <SlabDepthCheck result={slabResult} />
                    <DesignChecks result={slabResult} />
                    <SlabDiagrams inputs={slabInputs} result={slabResult} />
                  </>
                ) : (
                  <NoResultPlaceholder title="Slab" />
                )}
              </div>
            </div>
          </div>
        )}

        {activeModule === 'staircase' && (
          <StaircaseDesignModule 
            projectTitle={projectTitle}
            inputs={stairInputs}
            setInputs={setStairInputs}
            result={stairResult}
          />
        )}

        {activeModule === 'beam' && (
          <BeamDesignModule 
            projectTitle={projectTitle}
            inputs={beamInputs}
            setInputs={setBeamInputs}
            result={beamResult}
          />
        )}

        {activeModule === 'column' && (
          <ColumnDesignModule 
            projectTitle={projectTitle}
            inputs={columnInputs}
            setInputs={setColumnInputs}
            result={columnResult}
          />
        )}

        {activeModule === 'foundation' && (
          <FoundationDesignModule 
            projectTitle={projectTitle}
            inputs={foundationInputs}
            setInputs={setFoundationInputs}
            result={foundationResult}
          />
        )}

        {activeModule === 'wind' && (
          <WindDesignModule 
            projectTitle={projectTitle}
            inputs={windInputs}
            setInputs={setWindInputs}
            result={windResult}
          />
        )}

        {/* Module Not Found Case / Initial Placeholder */}
        {!slabResult && !stairResult && !beamResult && !columnResult && !foundationResult && !windResult && activeModule !== 'slab' && (
          <div className="lg:ml-[33.33%] lg:pl-10">
             <NoResultPlaceholder title={activeModule.charAt(0).toUpperCase() + activeModule.slice(1)} />
          </div>
        )}

        {/* Dynamic Navigation Grid */}
        <div className="mt-16 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 max-w-7xl mx-auto no-print">
          {allModules.map((mod) => (
            <Button 
              key={mod.id}
              onClick={() => {
                setActiveModule(mod.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`h-auto py-6 border transition-all flex flex-col items-center gap-3 rounded-2xl group relative overflow-hidden ${activeModule === mod.id ? 'bg-white shadow-xl border-primary/40 scale-105 ring-1 ring-primary/20' : 'bg-white/60 backdrop-blur-sm border-slate-200/50 hover:border-primary/40 hover:bg-white shadow-sm'}`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform ${activeModule === mod.id ? 'bg-primary text-white shadow-lg shadow-primary/30' : `${mod.bg} ${mod.text}`}`}>
                {mod.icon}
              </div>
              <span className={`text-[10px] font-black uppercase tracking-[0.1em] ${activeModule === mod.id ? 'text-primary' : 'text-slate-600'}`}>{mod.name}</span>
            </Button>
          ))}
        </div>
      </main>

      {/* Global Reports */}
      {activeModule === 'slab' && slabResult && (
        <DesignReport inputs={slabInputs} result={slabResult} projectTitle={projectTitle} />
      )}
      {activeModule === 'staircase' && stairResult && (
        <StaircaseReport inputs={stairInputs} result={stairResult} projectTitle={projectTitle} />
      )}
      {activeModule === 'beam' && beamResult && (
        <BeamReport inputs={beamInputs} result={beamResult} projectTitle={projectTitle} />
      )}
      {activeModule === 'column' && columnResult && (
        <ColumnReport inputs={columnInputs} result={columnResult} projectTitle={projectTitle} />
      )}
      {activeModule === 'foundation' && foundationResult && (
        <FoundationReport inputs={foundationInputs} result={foundationResult} projectTitle={projectTitle} />
      )}
      {activeModule === 'wind' && windResult && (
        <WindReport inputs={windInputs} result={windResult} projectTitle={projectTitle} />
      )}
    </div>
  );
};
