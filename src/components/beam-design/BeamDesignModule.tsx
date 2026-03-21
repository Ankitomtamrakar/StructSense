"use client"

import React from 'react';
import { BeamInputs, BeamResult } from "@/lib/beam-calculations";
import { BeamInputsPanel } from "./BeamInputsPanel";
import { BeamResultsPanel } from "./BeamResultsPanel";
import { BeamReport } from "./BeamReport";
import { Button } from "@/components/ui/button";
import { ShieldCheck, ShieldAlert, ArrowLeft } from "lucide-react";

interface Props {
  onBack: () => void;
  projectTitle: string;
  inputs: BeamInputs;
  setInputs: (i: BeamInputs) => void;
  result: BeamResult | null;
}

export const BeamDesignModule: React.FC<Props> = ({ onBack, projectTitle, inputs, setInputs, result }) => {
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
        <div className="lg:col-span-8 space-y-8">
          <BeamResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
        </div>
      </div>

      <div className="mt-16 flex justify-center no-print">
        <Button onClick={onBack} className="bg-primary text-white px-10 py-6 rounded-lg shadow-lg flex items-center gap-3 text-lg font-bold">
          <ArrowLeft className="h-6 w-6" /> Back to Slab Design
        </Button>
      </div>
    </div>
  );
};
