"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DesignResult, formatNum } from "@/lib/slab-calculations";
import { Badge } from "@/components/ui/badge";
import { Ruler, ShieldCheck, ShieldAlert, Zap } from "lucide-react";

interface Props {
  result: DesignResult;
}

export const SlabDepthCheck: React.FC<Props> = ({ result }) => {
  const { depth } = result.checks;
  const isSafe = depth.status === 'Safe';

  return (
    <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
      <CardHeader className="bg-slate-50/80 border-b py-4 px-6 flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
            <Ruler className="h-4 w-4" />
          </div>
          <CardTitle className="text-sm font-bold text-slate-800 tracking-tight">Depth Adequacy Check</CardTitle>
        </div>
        <Badge 
          variant={isSafe ? "outline" : "destructive"}
          className={isSafe ? "bg-emerald-50 text-emerald-700 border-emerald-200 font-bold" : "font-bold"}
        >
          {isSafe ? "ADEQUATE" : "INADEQUATE"}
        </Badge>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Moments Portion */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 border-b pb-1 flex items-center gap-2">
              <Zap className="h-3 w-3" /> Critical Analysis
            </h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Max Design Moment (M<sub>u</sub>)</p>
                <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-primary/30 bg-primary/5 text-sm font-bold text-primary">
                  {formatNum(depth.criticalMoment, 2)} 
                  <span className="text-[9px] ml-1 font-medium opacity-60 uppercase">kNm</span>
                </div>
              </div>
            </div>
            <p className="text-[9px] text-muted-foreground italic">
              Critical moment identifies the peak intensity for section sizing.
            </p>
          </div>

          {/* Depth Comparison Portion */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 border-b pb-1 flex items-center gap-2">
              <ShieldCheck className="h-3 w-3" /> Section Adequacy
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Required d (min)</p>
                <div className="h-9 px-3 flex items-center rounded-md border border-dashed border-amber-200 bg-amber-50/50 text-sm font-bold text-amber-700">
                  {formatNum(depth.requiredDepth, 1)} 
                  <span className="text-[9px] ml-1 font-medium opacity-60 uppercase">mm</span>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Provided d (eff)</p>
                <div className={`h-9 px-3 flex items-center rounded-md border border-dashed text-sm font-bold ${isSafe ? 'border-emerald-200 bg-emerald-50/50 text-emerald-700' : 'border-destructive bg-red-50 text-destructive'}`}>
                  {formatNum(depth.providedDepth, 1)} 
                  <span className="text-[9px] ml-1 font-medium opacity-60 uppercase">mm</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              {isSafe ? (
                <ShieldCheck className="h-3 w-3 text-emerald-500" />
              ) : (
                <ShieldAlert className="h-3 w-3 text-destructive" />
              )}
              <p className={`text-[10px] font-bold uppercase ${isSafe ? 'text-emerald-600' : 'text-destructive'}`}>
                {isSafe ? "Section is safe in bending compression" : "Increase slab thickness"}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
