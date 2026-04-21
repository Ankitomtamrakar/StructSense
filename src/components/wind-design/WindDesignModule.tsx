"use client"

import React from 'react';
import { WindInputs, WindResult } from "@/lib/wind-calculations";
import { WindInputsPanel } from "./WindInputsPanel";
import { WindResultsPanel } from "./WindResultsPanel";
import { WindVisualizer } from "./WindVisualizer";
import { ShieldCheck, Wind, Info } from "lucide-react";

interface Props {
  projectTitle: string;
  inputs: WindInputs;
  setInputs: (i: WindInputs) => void;
  result: WindResult | null;
}

export const WindDesignModule: React.FC<Props> = ({ projectTitle, inputs, setInputs, result }) => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100 shadow-sm">
            <Wind className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-800">Dynamic Wind Calculation</h2>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Per IS 875 (Part 3): 2015</p>
          </div>
        </div>
        {result && (
          <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-sm bg-blue-50 border-blue-200 text-blue-700`}>
            <ShieldCheck className="h-4 w-4" />
            <span className="text-xs font-black uppercase tracking-wider">
              Analysis Mode: Dynamic (Gust Factor)
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 no-print">
          <WindInputsPanel inputs={inputs} setInputs={setInputs} result={result} />
        </div>
        <div className="lg:col-span-8 space-y-10">
          {result ? (
            <>
              <WindVisualizer inputs={inputs} result={result} />
              <WindResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-200 rounded-3xl bg-white/40 backdrop-blur-sm h-[400px]">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-6">
                <Info className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-black text-slate-700 mb-2 uppercase tracking-tight">No Design Data</h3>
              <p className="text-slate-500 text-center max-w-sm font-medium leading-relaxed">
                Please complete the <strong>Wind Parameters</strong> to generate the dynamic structural analysis.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
