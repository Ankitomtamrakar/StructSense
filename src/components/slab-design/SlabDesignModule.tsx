"use client"

import React from 'react';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InputSection } from "./InputSection";
import { ResultsPanel } from "./ResultsPanel";
import { DesignChecks } from "./DesignChecks";
import { SlabDepthCheck } from "./SlabDepthCheck";
import { SlabDiagrams } from "./SlabDiagrams";
import { DesignResult, SlabInputs } from "@/lib/slab-calculations";
import { ShieldCheck, ShieldAlert, Info } from "lucide-react";

interface Props {
  inputs: SlabInputs;
  setInputs: (i: SlabInputs) => void;
  result: DesignResult | null;
}

export const SlabDesignModule: React.FC<Props> = ({ inputs, setInputs, result }) => {
  const getOverallSlabStatus = () => {
    if (!result) return 'N/A';
    if (inputs.slabType === 'one-way') return result.oneWay?.status;
    if (inputs.slabType === 'two-way') return result.twoWay?.status;
    if (inputs.slabType === 'cantilever') return result.cantilever?.status;
    return 'N/A';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between no-print">
        <div className="flex items-center gap-4">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Slab Parameters</h2>
          <Tabs 
            value={inputs.slabType} 
            onValueChange={(v) => setInputs({ ...inputs, slabType: v as 'one-way' | 'two-way' | 'cantilever' })}
          >
            <TabsList className="bg-slate-100/80 backdrop-blur-sm rounded-full p-1 h-9 border border-slate-200/50">
              <TabsTrigger value="one-way" className="rounded-full px-4 text-[10px] h-7 data-[state=active]:bg-white data-[state=active]:shadow-sm uppercase font-bold">One Way</TabsTrigger>
              <TabsTrigger value="two-way" className="rounded-full px-4 text-[10px] h-7 data-[state=active]:bg-white data-[state=active]:shadow-sm uppercase font-bold">Two Way</TabsTrigger>
              <TabsTrigger value="cantilever" className="rounded-full px-4 text-[10px] h-7 data-[state=active]:bg-white data-[state=active]:shadow-sm uppercase font-bold">Cantilever</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        {result && (
          <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-[inset_0_1px_4px_rgba(255,255,255,0.8),0_2px_10px_-4px_rgba(0,0,0,0.05)] ${getOverallSlabStatus() === 'Safe' ? 'bg-emerald-50/80 border-emerald-200 text-emerald-700' : 'bg-red-50/80 border-red-200 text-red-700'}`}>
            {getOverallSlabStatus() === 'Safe' ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
            <span className="text-xs font-black uppercase tracking-wider">
              Slab Status: {getOverallSlabStatus()}
            </span>
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 no-print">
          <InputSection inputs={inputs} setInputs={setInputs} result={result} />
        </div>
        <div className="lg:col-span-8 space-y-8">
          {result ? (
            <>
              <ResultsPanel inputs={inputs} setInputs={setInputs} result={result} />
              <SlabDepthCheck result={result} />
              <DesignChecks result={result} />
              <SlabDiagrams inputs={inputs} result={result} />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-200 rounded-3xl bg-white/40 backdrop-blur-sm h-[400px]">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-6">
                <Info className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-black text-slate-700 mb-2 uppercase tracking-tight">No Design Data</h3>
              <p className="text-slate-500 text-center max-w-sm font-medium leading-relaxed">
                Please complete the <strong>Slab Parameters</strong> to generate the structural analysis.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
