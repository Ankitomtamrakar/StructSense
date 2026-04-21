"use client"

import React from 'react';
import { StaircaseInputs, StaircaseResult } from "@/lib/staircase-calculations";
import { StaircaseInputsPanel } from "./StaircaseInputsPanel";
import { StaircaseResultsPanel } from "./StaircaseResultsPanel";
import { StaircaseChecks } from "./StaircaseChecks";
import { StaircaseDiagrams } from "./StaircaseDiagrams";
import { StaircaseLoadAnalysis } from "./StaircaseLoadAnalysis";
import { StaircaseDepthCheck } from "./StaircaseDepthCheck";
import { ShieldCheck, ShieldAlert, Info } from "lucide-react";

export const DEFAULT_STAIR_INPUTS: StaircaseInputs = {
  stairId: "",
  numTreads: 0,
  riser: 0,
  tread: 0,
  width: 1000,
  waistDepth: 0,
  landingDepth: 0,
  landingBottom: 0,
  landingTop: 0,
  concreteGrade: 30,
  steelGrade: "500",
  clearCover: 20,
  floorFinish: 0,
  liveLoad: 0,
  provided: {
    mainBar: { dia: 12, spacing: 0 },
    distBar: { dia: 8, spacing: 0 }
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
  const isSafe = result?.overallStatus === 'Safe';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between no-print">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Staircase Parameters</h2>
        {result && (
          <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-sm ${isSafe ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
            {isSafe ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
            <span className="text-xs font-black uppercase tracking-wider">
              Design Status: {result.overallStatus}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 no-print">
          <StaircaseInputsPanel inputs={inputs} setInputs={setInputs} />
        </div>
        <div className="lg:col-span-8 space-y-8">
          {result ? (
            <>
              <StaircaseLoadAnalysis result={result} />
              <StaircaseDepthCheck result={result} />
              <StaircaseChecks result={result} />
              <StaircaseResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
              <StaircaseDiagrams inputs={inputs} result={result} />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-200 rounded-3xl bg-white/40 backdrop-blur-sm h-[400px]">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-6">
                <Info className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-black text-slate-700 mb-2 uppercase tracking-tight">No Design Data</h3>
              <p className="text-slate-500 text-center max-w-sm font-medium leading-relaxed">
                Please complete the <strong>Staircase Parameters</strong> to generate the structural analysis.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
