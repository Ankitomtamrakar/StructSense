"use client"

import React from 'react';
import { FoundationInputs, FoundationResult } from "@/lib/foundation-calculations";
import { FoundationInputsPanel } from "./FoundationInputsPanel";
import { FoundationResultsPanel } from "./FoundationResultsPanel";
import { ShieldCheck, ShieldAlert, Info } from "lucide-react";

interface Props {
  projectTitle: string;
  inputs: FoundationInputs;
  setInputs: (i: FoundationInputs) => void;
  result: FoundationResult | null;
}

export const FoundationDesignModule: React.FC<Props> = ({ projectTitle, inputs, setInputs, result }) => {
  const isSafe = result?.overallStatus === 'Safe';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between no-print">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Foundation Parameters</h2>
        {result && (
          <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-sm ${isSafe ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
            {isSafe ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
            <span className="text-xs font-black uppercase tracking-wider">
              Footing Status: {isSafe ? 'Safe' : 'Unsafe'}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 no-print">
          <FoundationInputsPanel inputs={inputs} setInputs={setInputs} />
        </div>
        <div className="lg:col-span-8 space-y-8">
          {result ? (
            <FoundationResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
          ) : (
            <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-200 rounded-3xl bg-white/40 backdrop-blur-sm h-[400px]">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-6">
                <Info className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-black text-slate-700 mb-2 uppercase tracking-tight">No Design Data</h3>
              <p className="text-slate-500 text-center max-w-sm font-medium leading-relaxed">
                Please complete the <strong>Foundation Parameters</strong> to generate the structural analysis.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
