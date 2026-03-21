"use client"

import React from 'react';
import { BeamInputs, BeamResult } from "@/lib/beam-calculations";
import { BeamInputsPanel } from "./BeamInputsPanel";
import { BeamResultsPanel } from "./BeamResultsPanel";
import { BeamLoadsPanel } from "./BeamLoadsPanel";
import { BeamDiagrams } from "./BeamDiagrams";
import { ShieldCheck, ShieldAlert } from "lucide-react";

interface Props {
  projectTitle: string;
  inputs: BeamInputs;
  setInputs: (i: BeamInputs) => void;
  result: BeamResult | null;
}

export const BeamDesignModule: React.FC<Props> = ({ projectTitle, inputs, setInputs, result }) => {
  if (!result) return null;

  const isSafe = result.reinforcement.status === 'Safe' && result.checks.depth.status === 'Safe' && result.checks.shear.status === 'Safe';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between no-print">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Beam Design Parameters</h2>
        <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-sm ${isSafe ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
          {isSafe ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
          <span className="text-xs font-black uppercase tracking-wider">
            Beam Status: {isSafe ? 'Safe' : 'Unsafe'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 no-print">
          <BeamInputsPanel inputs={inputs} setInputs={setInputs} />
        </div>
        <div className="lg:col-span-8 space-y-10">
          <BeamLoadsPanel inputs={inputs} setInputs={setInputs} />
          <BeamDiagrams inputs={inputs} result={result} />
          <BeamResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
        </div>
      </div>
    </div>
  );
};
