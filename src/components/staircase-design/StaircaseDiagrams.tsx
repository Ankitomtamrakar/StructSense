"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { StaircaseInputs, StaircaseResult } from "@/lib/staircase-calculations";
import { ChartArea, Layout } from "lucide-react";

interface Props {
  inputs: StaircaseInputs;
  result: StaircaseResult;
}

export const StaircaseDiagrams: React.FC<Props> = ({ inputs, result }) => {
  const L = result.geometry.effectiveSpan;
  const wu = result.loads.factoredLoad;
  const points = 20;

  const data = Array.from({ length: points + 1 }, (_, i) => {
    const x = (i / points) * L;
    const bmd = (wu * x / 2) * (L - x);
    const sfd = (wu * L / 2) - (wu * x);
    return { x: x.toFixed(2), bmd: parseFloat(bmd.toFixed(2)), sfd: parseFloat(sfd.toFixed(2)) };
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 no-print">
      <Card className="shadow-lg border-border/60 overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b py-3">
          <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <ChartArea className="h-3.5 w-3.5 text-blue-600" /> Bending Moment (kNm)
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[250px] pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="x" tick={{fontSize: 9}} />
              <YAxis tick={{fontSize: 9}} />
              <Area type="monotone" dataKey="bmd" stroke="#2563eb" fill="#2563eb" fillOpacity={0.1} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-border/60 overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b py-3">
          <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <Layout className="h-3.5 w-3.5 text-emerald-600" /> Geometry Schematic
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[250px] p-4 bg-slate-50/20">
          <svg width="200" height="150" viewBox="0 0 200 150">
            {/* Simple stair stairs */}
            <path d="M20,130 L60,130 L60,110 L100,110 L100,90 L140,90 L140,70 L180,70" fill="none" stroke="#64748b" strokeWidth="2" />
            <text x="20" y="145" fontSize="10" fill="#94a3b8">Going: {result.geometry.going.toFixed(2)}m</text>
            <text x="145" y="60" fontSize="10" fill="#94a3b8">Rise: {inputs.floorHeight}m</text>
          </svg>
        </CardContent>
      </Card>
    </div>
  );
};
