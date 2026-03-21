"use client"

import React, { useState, useEffect } from 'react';
import { StaircaseInputs, calculateStaircase, StaircaseResult } from "@/lib/staircase-calculations";
import { StaircaseInputsPanel } from "./StaircaseInputsPanel";
import { StaircaseResultsPanel } from "./StaircaseResultsPanel";
import { StaircaseChecks } from "./StaircaseChecks";
import { StaircaseDiagrams } from "./StaircaseDiagrams";
import { StaircaseReport } from "./StaircaseReport";
import { StaircaseLoadAnalysis } from "./StaircaseLoadAnalysis";
import { StaircaseDepthCheck } from "./StaircaseDepthCheck";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShieldCheck, ShieldAlert, ArrowLeft } from "lucide-react";

interface Props {
  onSwitchToSlab?: () => void;
  projectTitle: string;
}

const DEFAULT_STAIR_INPUTS: StaircaseInputs = {
  stairId: "ST-01",
  numTreads: 12,
  riser: 150,
  tread: 300,
  width: 1000,
  waistDepth: 150,
  landingDepth: 150,
  landingBottom: 1200,
  landingTop: 1200,
  concreteGrade: 20,
  steelGrade: "415",
  clearCover: 20,
  floorFinish: 1.0,
  liveLoad: 3.0,
  provided: {
    mainBar: { dia: 12, spacing: 150 },
    distBar: { dia: 8, spacing: 200 }
  }
};

export const StaircaseDesignModule: React.FC<Props> = ({ onSwitchToSlab, projectTitle }) => {
  const [inputs, setInputs] = useState<StaircaseInputs>(DEFAULT_STAIR_INPUTS);
  const [result, setResult] = useState<StaircaseResult | null>(null);

  useEffect(() => {
    setResult(calculateStaircase(inputs));
  }, [inputs]);

  if (!result) return null;

  const isSafe = result.overallStatus === 'Safe';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between no-print">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Staircase Parameters</h2>
        <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-sm ${isSafe ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
          {isSafe ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
          <span className="text-xs font-black uppercase tracking-wider">
            Design Status: {result.overallStatus}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 no-print">
          <StaircaseInputsPanel inputs={inputs} setInputs={setInputs} />
        </div>
        <div className="lg:col-span-8 space-y-8">
          <StaircaseLoadAnalysis result={result} />
          <StaircaseDepthCheck result={result} />
          <StaircaseChecks result={result} />
          <StaircaseResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
          <StaircaseDiagrams inputs={inputs} result={result} />
        </div>
      </div>

      <div className="mt-16 flex justify-center no-print">
        {onSwitchToSlab && (
          <Button 
            onClick={onSwitchToSlab}
            className="bg-primary hover:bg-primary/90 text-white px-10 py-6 rounded-lg shadow-lg transition-all hover:scale-105 flex items-center gap-3 text-lg font-bold"
          >
            <ArrowLeft className="h-6 w-6" />
            Slab Design
          </Button>
        )}
      </div>

      <StaircaseReport inputs={inputs} result={result} projectTitle={projectTitle} />
    </div>
  );
};