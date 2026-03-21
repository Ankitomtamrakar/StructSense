"use client"

import React from 'react';
import { ColumnInputs, ColumnResult } from "@/lib/column-calculations";
import { ColumnInputsPanel } from "./ColumnInputsPanel";
import { ColumnResultsPanel } from "./ColumnResultsPanel";
import { Button } from "@/components/ui/button";
import { ShieldCheck, ShieldAlert, ArrowLeft } from "lucide-react";

interface Props {
  onBack: () => void;
  projectTitle: string;
  inputs: ColumnInputs;
  setInputs: (i: ColumnInputs) => void;
  result: ColumnResult | null;
}

export const ColumnDesignModule: React.FC<Props> = ({ onBack, projectTitle, inputs, setInputs, result }) => {
  if (!result) return null;

  const isSafe = result.overallStatus === 'Safe';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between no-print">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Column Design Parameters</h2>
        <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-sm ${isSafe ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
          {isSafe ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
          <span className="text-xs font-black uppercase tracking-wider">
            Column Status: {isSafe ? 'Safe' : 'Unsafe'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 no-print">
          <ColumnInputsPanel inputs={inputs} setInputs={setInputs} />
        </div>
        <div className="lg:col-span-8 space-y-8">
          <ColumnResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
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
