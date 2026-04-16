"use client"

import React from 'react';
import { WindInputs, WindResult } from "@/lib/wind-calculations";
import { WindInputsPanel } from "./WindInputsPanel";
import { WindResultsPanel } from "./WindResultsPanel";
import { WindVisualizer } from "./WindVisualizer";
import { ShieldCheck, Wind } from "lucide-react";

interface Props {
  projectTitle: string;
  inputs: WindInputs;
  setInputs: (i: WindInputs) => void;
  result: WindResult | null;
}

export const WindDesignModule: React.FC<Props> = ({ projectTitle, inputs, setInputs, result }) => {
  if (!result) return null;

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
        <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-sm bg-blue-50 border-blue-200 text-blue-700`}>
          <ShieldCheck className="h-4 w-4" />
          <span className="text-xs font-black uppercase tracking-wider">
            Analysis Mode: Dynamic (Gust Factor)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 no-print">
          <WindInputsPanel inputs={inputs} setInputs={setInputs} result={result} />
        </div>
        <div className="lg:col-span-8 space-y-10">
          <WindVisualizer inputs={inputs} result={result} />
          <WindResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
        </div>
      </div>
    </div>
  );
};
