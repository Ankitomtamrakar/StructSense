"use client"

import React from 'react';
import { StaircaseInputs, StaircaseResult } from "@/lib/staircase-calculations";
import { StaircaseInputsPanel } from "./StaircaseInputsPanel";
import { StaircaseResultsPanel } from "./StaircaseResultsPanel";
import { StaircaseChecks } from "./StaircaseChecks";
import { StaircaseDiagrams } from "./StaircaseDiagrams";
import { StaircaseLoadAnalysis } from "./StaircaseLoadAnalysis";
import { StaircaseDepthCheck } from "./StaircaseDepthCheck";
import { ShieldCheck, ShieldAlert } from "lucide-react";

export const DEFAULT_STAIR_INPUTS: StaircaseInputs = {
  stairId: "ST-01",
  numTreads: 12,
  riser: 150,
  tread: 300,
  width: 1000,
  waistDepth: 150,
  landingDepth: 150,
  landingBottom: 1200,
  landingTop: 1200,
  concreteGrade: 30,
  steelGrade: "500",
  clearCover: 20,
  floorFinish: 1.0,
  liveLoad: 3.0,
  provided: {
    mainBar: { dia: 12, spacing: 150 },
    distBar: { dia: 8, spacing: 200 }
  }
};

interface Props {
  projectTitle: string;
  inputs: StaircaseInputs;
  setInputs: (i: StaircaseInputs) => void;
  result: StaircaseResult | null;
}

export const StaircaseDesignModule: React.FC<Props> = ({ 
  projectTitle, 
  inputs, 
  setInputs, 
  result 
}) => {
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
    </div>
  );
};