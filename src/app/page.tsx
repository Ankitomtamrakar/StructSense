'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Sidebar, Module } from '@/components/ui/sidebar';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Printer, RotateCcw, ShieldCheck, ShieldAlert, Info } from "lucide-react";
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

// Import calculation engines
import { calculateSlabDesign, SlabInputs, DesignResult } from "@/lib/slab-calculations";
import { calculateStaircase, StaircaseInputs, StaircaseResult } from "@/lib/staircase-calculations";
import { calculateBeam, BeamInputs, BeamResult } from "@/lib/beam-calculations";
import { calculateColumn, ColumnInputs, ColumnResult } from "@/lib/column-calculations";
import { calculateFoundation, FoundationInputs, FoundationResult } from "@/lib/foundation-calculations";
import { calculateWind, WindInputs, WindResult } from "@/lib/wind-calculations";

// Dynamic imports for UI modules
const SlabDesignModule = dynamic(() => import('@/components/slab-design/SlabDesignModule').then(mod => mod.SlabDesignModule), { ssr: false });
const StaircaseDesignModule = dynamic(() => import('@/components/staircase-design/StaircaseDesignModule').then(mod => mod.StaircaseDesignModule), { ssr: false });
const BeamDesignModule = dynamic(() => import('@/components/beam-design/BeamDesignModule').then(mod => mod.BeamDesignModule), { ssr: false });
const ColumnDesignModule = dynamic(() => import('@/components/column-design/ColumnDesignModule').then(mod => mod.ColumnDesignModule), { ssr: false });
const FoundationDesignModule = dynamic(() => import('@/components/foundation-design/FoundationDesignModule').then(mod => mod.FoundationDesignModule), { ssr: false });
const WindDesignModule = dynamic(() => import('@/components/wind-design/WindDesignModule').then(mod => mod.WindDesignModule), { ssr: false });

// Dynamic imports for Reports
const DesignReport = dynamic(() => import('@/components/slab-design/DesignReport').then(mod => mod.DesignReport), { ssr: false });
const StaircaseReport = dynamic(() => import('@/components/staircase-design/StaircaseReport').then(mod => mod.StaircaseReport), { ssr: false });
const BeamReport = dynamic(() => import('@/components/beam-design/BeamReport').then(mod => mod.BeamReport), { ssr: false });
const ColumnReport = dynamic(() => import('@/components/column-design/ColumnReport').then(mod => mod.ColumnReport), { ssr: false });
const FoundationReport = dynamic(() => import('@/components/foundation-design/FoundationReport').then(mod => mod.FoundationReport), { ssr: false });
const WindReport = dynamic(() => import('@/components/wind-design/WindReport').then(mod => mod.WindReport), { ssr: false });

// Default Inputs
const DEFAULT_SLAB_INPUTS: SlabInputs = {
  slabId: "", slabType: 'one-way', condition: 'simply-supported', twoWayCondition: 1, lx: 0, ly: 0, totalDepth: 0, totalDepthEdge: 0, clearCover: 20, concreteGrade: 30, steelGrade: "500", floorFinish: 0, liveLoad: 0, partitionLoad: 0, edgeLoad: 0,
  provided: { oneWaySpan: { dia: 10, spacing: 0 }, oneWaySupport: { dia: 10, spacing: 0 }, twoWaySpanX: { dia: 10, spacing: 0 }, twoWaySupportX: { dia: 10, spacing: 0 }, twoWaySpanY: { dia: 10, spacing: 0 }, twoWaySupportY: { dia: 10, spacing: 0 }, cantileverMain: { dia: 10, spacing: 0 } }
};

const DEFAULT_STAIR_INPUTS: StaircaseInputs = {
  stairId: "", numTreads: 0, riser: 0, tread: 0, width: 1000, waistDepth: 0, landingDepth: 0, landingBottom: 0, landingTop: 0, concreteGrade: 30, steelGrade: "500", clearCover: 20, floorFinish: 0, liveLoad: 0,
  provided: { mainBar: { dia: 12, spacing: 0 }, distBar: { dia: 8, spacing: 0 } }
};

const DEFAULT_BEAM_INPUTS: BeamInputs = {
  beamId: "", span: 0, width: 0, depth: 0, clearCover: 25, concreteGrade: 30, steelGrade: "500", type: 'simply-supported', pointLoads: [], moments: [], uvls: [], providedMain: { dia: 16, count: 0 }, providedShear: { dia: 8, legs: 2, spacing: 0 }
};

const DEFAULT_COLUMN_INPUTS: ColumnInputs = {
  columnId: "", width: 0, depth: 0, length: 0, concreteGrade: 30, steelGrade: "500", axialLoad: 0, momentMajor: 0, momentMinor: 0, providedMain: { dia: 16, count: 0 }, providedTie: { dia: 8, pitch: 0 }
};

const DEFAULT_FOUNDATION_INPUTS: FoundationInputs = {
  foundationId: "", columnWidth: 0, columnDepth: 0, axialLoad: 0, sbc: 0, footingLength: 0, footingWidth: 0, overallDepth: 0, clearCover: 50, concreteGrade: 30, steelGrade: "500", providedMainL: { dia: 12, spacing: 0 }, providedMainB: { dia: 12, spacing: 0 }
};

const DEFAULT_WIND_INPUTS: WindInputs = {
  windId: "", buildingHeight: 0, buildingBreadth: 0, buildingDepth: 0, floorHeight: 0, basicWindSpeed: 0, terrainCategory: 2, k1: 1.0, k3: 1.0, k4: 1.0, ka: 1.0, kd: 1.0, kc: 1.0, cf: 1.3, dampingRatio: 0.02, naturalFrequencyX: 0, naturalFrequencyY: 0, structureType: 'Bolted Steel Structures / RCC Structures'
};

export default function Home() {
  const [activeModule, setActiveModule] = useState<Module>('Slab');
  const [projectTitle, setProjectTitle] = useState("");
  const [mounted, setMounted] = useState(false);

  // States for all modules
  const [slabInputs, setSlabInputs] = useState<SlabInputs>(DEFAULT_SLAB_INPUTS);
  const [slabResult, setSlabResult] = useState<DesignResult | null>(null);

  const [stairInputs, setStairInputs] = useState<StaircaseInputs>(DEFAULT_STAIR_INPUTS);
  const [stairResult, setStairResult] = useState<StaircaseResult | null>(null);

  const [beamInputs, setBeamInputs] = useState<BeamInputs>(DEFAULT_BEAM_INPUTS);
  const [beamResult, setBeamResult] = useState<BeamResult | null>(null);

  const [columnInputs, setColumnInputs] = useState<ColumnInputs>(DEFAULT_COLUMN_INPUTS);
  const [columnResult, setColumnResult] = useState<ColumnResult | null>(null);

  const [foundationInputs, setFoundationInputs] = useState<FoundationInputs>(DEFAULT_FOUNDATION_INPUTS);
  const [foundationResult, setFoundationResult] = useState<FoundationResult | null>(null);

  const [windInputs, setWindInputs] = useState<WindInputs>(DEFAULT_WIND_INPUTS);
  const [windResult, setWindResult] = useState<WindResult | null>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;
    if (slabInputs.lx > 0 && slabInputs.totalDepth > 0) setSlabResult(calculateSlabDesign(slabInputs)); else setSlabResult(null);
    if (stairInputs.numTreads > 0 && stairInputs.waistDepth > 0) setStairResult(calculateStaircase(stairInputs)); else setStairResult(null);
    if (beamInputs.span > 0 && beamInputs.width > 0) setBeamResult(calculateBeam(beamInputs)); else setBeamResult(null);
    if (columnInputs.width > 0 && columnInputs.axialLoad > 0) setColumnResult(calculateColumn(columnInputs)); else setColumnResult(null);
    if (foundationInputs.footingLength > 0 && foundationInputs.sbc > 0) setFoundationResult(calculateFoundation(foundationInputs)); else setFoundationResult(null);
    if (windInputs.buildingHeight > 0 && windInputs.basicWindSpeed > 0) setWindResult(calculateWind(windInputs)); else setWindResult(null);
  }, [slabInputs, stairInputs, beamInputs, columnInputs, foundationInputs, windInputs, mounted]);

  const handleReset = () => {
    setSlabInputs(DEFAULT_SLAB_INPUTS); setStairInputs(DEFAULT_STAIR_INPUTS); setBeamInputs(DEFAULT_BEAM_INPUTS); setColumnInputs(DEFAULT_COLUMN_INPUTS); setFoundationInputs(DEFAULT_FOUNDATION_INPUTS); setWindInputs(DEFAULT_WIND_INPUTS); setProjectTitle("");
  };

  const renderModule = () => {
    switch (activeModule) {
      case 'Slab': return <SlabDesignModule inputs={slabInputs} setInputs={setSlabInputs} result={slabResult} />;
      case 'Staircase': return <StaircaseDesignModule projectTitle={projectTitle} inputs={stairInputs} setInputs={setStairInputs} result={stairResult} />;
      case 'Beam': return <BeamDesignModule projectTitle={projectTitle} inputs={beamInputs} setInputs={setBeamInputs} result={beamResult} />;
      case 'Column': return <ColumnDesignModule projectTitle={projectTitle} inputs={columnInputs} setInputs={setColumnInputs} result={columnResult} />;
      case 'Foundation': return <FoundationDesignModule projectTitle={projectTitle} inputs={foundationInputs} setInputs={setFoundationInputs} result={foundationResult} />;
      case 'Wind': return <WindDesignModule projectTitle={projectTitle} inputs={windInputs} setInputs={setWindInputs} result={windResult} />;
      default: return null;
    }
  };

  if (!mounted) return null;

  return (
    <main className="min-h-screen engineering-pattern pb-20">
      <header className="bg-white/80 backdrop-blur-[10px] border-b border-slate-400/20 sticky top-0 z-[60] no-print shadow-sm h-16 flex items-center">
        <div className="container mx-auto px-6 flex justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <img src="/logo.png" className="h-10 w-auto object-contain" alt="logo" />
            <span className="text-xl font-black text-slate-800 tracking-tight">Struct<span className="text-primary">Sense</span></span>
          </div>
          <div className="flex-1 max-w-md">
            <Input value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder="Project Title..." className="h-9 rounded-full px-4 text-xs font-medium" />
          </div>
          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={() => window.print()} className="rounded-full h-9 w-9"><Printer className="h-4 w-4" /></Button></TooltipTrigger>
                <TooltipContent>Print Report</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={handleReset} className="rounded-full text-destructive h-9 w-9"><RotateCcw className="h-4 w-4" /></Button></TooltipTrigger>
                <TooltipContent>Reset All Inputs</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </header>

      <Sidebar activeModule={activeModule} setActiveModule={setActiveModule} />

      <div className="container mx-auto px-6 pt-10 no-print lg:pl-32">
        {renderModule()}
      </div>

      <div className="print-only">
        {activeModule === 'Slab' && slabResult && <DesignReport inputs={slabInputs} result={slabResult} projectTitle={projectTitle} />}
        {activeModule === 'Staircase' && stairResult && <StaircaseReport inputs={stairInputs} result={stairResult} projectTitle={projectTitle} />}
        {activeModule === 'Beam' && beamResult && <BeamReport inputs={beamInputs} result={beamResult} projectTitle={projectTitle} />}
        {activeModule === 'Column' && columnResult && <ColumnReport inputs={columnInputs} result={columnResult} projectTitle={projectTitle} />}
        {activeModule === 'Foundation' && foundationResult && <FoundationReport inputs={foundationInputs} result={foundationResult} projectTitle={projectTitle} />}
        {activeModule === 'Wind' && windResult && <WindReport inputs={windInputs} result={windResult} projectTitle={projectTitle} />}
      </div>
    </main>
  );
}
