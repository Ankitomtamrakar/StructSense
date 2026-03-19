"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { StaircaseResult, DetailedLoad } from "@/lib/staircase-calculations";
import { Weight, ArrowDown, Calculator } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface Props {
  result: StaircaseResult;
}

export const StaircaseLoadAnalysis: React.FC<Props> = ({ result }) => {
  const formatVal = (v: number | undefined) => v?.toFixed(3) || "0.000";

  const LoadRow = ({ label, value }: { label: string; value: number | undefined }) => (
    <div className="flex items-center gap-4 text-xs">
      <div className="flex-1 text-slate-600 font-medium">{label}</div>
      <div className="text-slate-500 font-bold">=</div>
      <div className="w-[180px] flex items-center gap-2">
        <div className="flex-1 bg-slate-50 border border-slate-200 rounded px-3 py-1.5 text-right font-mono text-orange-600 font-black shadow-inner">
          {formatVal(value)}
        </div>
        <div className="text-[10px] font-bold text-slate-400 w-12">kN/m²</div>
      </div>
    </div>
  );

  return (
    <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
      <CardHeader className="bg-slate-50/50 border-b py-4 px-6">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Calculator className="h-4 w-4 text-primary" /> Load Analysis & Calculation
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-10">
        
        {/* 3.1 Loads on going */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-slate-800 flex items-center gap-2 uppercase tracking-wider">
            <span className="bg-primary text-white w-7 h-5 flex items-center justify-center rounded text-[10px]">3.1</span>
            Loads on going
          </h3>
          <div className="space-y-2 pl-9">
            <LoadRow label="Self wt of waist slab" value={result.loadDetails.going.selfWeightWaist} />
            <LoadRow label="Self wt of each step" value={result.loadDetails.going.selfWeightSteps} />
            <Separator className="my-2 border-dashed" />
            <div className="flex items-center gap-4 text-xs font-black">
              <div className="flex-1 text-slate-900 uppercase tracking-tighter">Total</div>
              <div className="text-slate-900">=</div>
              <div className="w-[180px] flex items-center gap-2">
                <div className="flex-1 bg-orange-50 border-2 border-orange-200 rounded px-3 py-1.5 text-right font-mono text-orange-700 shadow-sm">
                  {formatVal(result.loadDetails.going.total)}
                </div>
                <div className="text-[10px] text-slate-500 w-12">kN/m²</div>
              </div>
            </div>
          </div>
        </div>

        {/* 3.2 Loads on bottom landing */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-slate-800 flex items-center gap-2 uppercase tracking-wider">
            <span className="bg-primary text-white w-7 h-5 flex items-center justify-center rounded text-[10px]">3.2</span>
            Loads on bottom landing
          </h3>
          <div className="space-y-2 pl-9">
            <LoadRow label="Self wt of landing slab" value={result.loadDetails.bottomLanding.selfWeightLanding} />
            <LoadRow label="Finishes" value={result.loadDetails.bottomLanding.finishes} />
            <LoadRow label="Live Loads" value={result.loadDetails.bottomLanding.liveLoad} />
            <Separator className="my-2 border-dashed" />
            <div className="flex items-center gap-4 text-xs font-black">
              <div className="flex-1 text-slate-900 uppercase tracking-tighter">Total</div>
              <div className="text-slate-900">=</div>
              <div className="w-[180px] flex items-center gap-2">
                <div className="flex-1 bg-slate-100 border-2 border-slate-200 rounded px-3 py-1.5 text-right font-mono text-slate-700 shadow-sm">
                  {formatVal(result.loadDetails.bottomLanding.total)}
                </div>
                <div className="text-[10px] text-slate-500 w-12">kN/m²</div>
              </div>
            </div>
          </div>
        </div>

        {/* 3.3 Loads on top landing */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-slate-800 flex items-center gap-2 uppercase tracking-wider">
            <span className="bg-primary text-white w-7 h-5 flex items-center justify-center rounded text-[10px]">3.3</span>
            Loads on top landing
          </h3>
          <div className="space-y-2 pl-9">
            <LoadRow label="Self wt of landing slab" value={result.loadDetails.topLanding.selfWeightLanding} />
            <LoadRow label="Finishes" value={result.loadDetails.topLanding.finishes} />
            <LoadRow label="Live Loads" value={result.loadDetails.topLanding.liveLoad} />
            <Separator className="my-2 border-dashed" />
            <div className="flex items-center gap-4 text-xs font-black">
              <div className="flex-1 text-slate-900 uppercase tracking-tighter">Total</div>
              <div className="text-slate-900">=</div>
              <div className="w-[180px] flex items-center gap-2">
                <div className="flex-1 bg-slate-100 border-2 border-slate-200 rounded px-3 py-1.5 text-right font-mono text-slate-700 shadow-sm">
                  {formatVal(result.loadDetails.topLanding.total)}
                </div>
                <div className="text-[10px] text-slate-500 w-12">kN/m²</div>
              </div>
            </div>
          </div>
        </div>

      </CardContent>
    </Card>
  );
};
