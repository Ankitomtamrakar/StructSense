"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Label } from 'recharts';
import { DesignResult, SlabInputs } from "@/lib/slab-calculations";
import { ChartArea, Spline } from "lucide-react";

interface Props {
  inputs: SlabInputs;
  result: DesignResult;
  isPrint?: boolean;
}

export const SlabDiagrams: React.FC<Props> = ({ inputs, result, isPrint = false }) => {
  const points = 50;
  const L = inputs.lx;
  const L_eff = inputs.slabType === 'cantilever' ? (result.effectiveSpan || L) : L;
  const wu = result.loads.factoredLoad;
  const wru = result.loads.factoredEdgeLoad || 0;
  
  const data = Array.from({ length: points + 1 }, (_, i) => {
    const x = (i / points) * L_eff;
    let sfd = 0;
    let bmd = 0;

    if (inputs.slabType === 'cantilever') {
      // For Cantilever: Max at support (x=0), Zero at tip (x=L_eff)
      // V(x) = wu * (L_eff - x) + wru
      sfd = wu * (L_eff - x) + wru;
      // M(x) = - [wu * (L_eff - x)^2 / 2 + wru * (L_eff - x)]
      bmd = - ( (wu * (L_eff - x) ** 2 / 2) + (wru * (L_eff - x)) );
    } else if (inputs.condition === 'simply-supported') {
      sfd = (wu * L / 2) - (wu * x);
      bmd = (wu * x / 2) * (L - x);
    } else {
      // Continuous approximation
      sfd = (wu * L / 2) - (wu * x);
      bmd = (wu * x / 2) * (L - x) - (wu * L ** 2 / 12);
    }

    return {
      x: x.toFixed(2),
      sfd: parseFloat(sfd.toFixed(2)),
      bmd: parseFloat(bmd.toFixed(2)),
    };
  });

  const renderChart = (type: 'sfd' | 'bmd') => {
    const isSfd = type === 'sfd';
    const color = isSfd ? "#9333ea" : "#2563eb";
    const chartData = (
      <AreaChart 
        data={data} 
        margin={{ top: 10, right: 20, left: 15, bottom: 20 }}
        width={isPrint ? 320 : undefined}
        height={isPrint ? 200 : undefined}
      >
        <defs>
          <linearGradient id={isSfd ? "colorSfd" : "colorBmd"} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.2}/>
            <stop offset="95%" stopColor={color} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis 
          dataKey="x" 
          axisLine={false} 
          tickLine={false} 
          tick={{ fontSize: 9, fontWeight: 700 }}
          dy={5}
        >
          <Label 
            value={inputs.slabType === 'cantilever' ? "Effective Length (m)" : "Span (m)"} 
            offset={-10} 
            position="insideBottom" 
            fontSize={10} 
            fontWeight={800} 
            fill="#64748b" 
          />
        </XAxis>
        <YAxis 
          axisLine={false} 
          tickLine={false} 
          tick={{ fontSize: 9, fontWeight: 700 }}
          dx={-5}
        >
          <Label 
            value={isSfd ? "Shear (kN)" : "Moment (kNm)"} 
            angle={-90} 
            position="insideLeft" 
            offset={12} 
            fontSize={10} 
            fontWeight={800} 
            fill="#64748b" 
          />
        </YAxis>
        {!isPrint && (
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '10px' }}
            labelStyle={{ fontWeight: 800 }}
          />
        )}
        <Area 
          type="monotone" 
          dataKey={isSfd ? "sfd" : "bmd"} 
          stroke={color} 
          strokeWidth={2}
          fillOpacity={1} 
          fill={isSfd ? "url(#colorSfd)" : "url(#colorBmd)"} 
          name={isSfd ? "Shear (kN)" : "Moment (kNm)"}
          isAnimationActive={!isPrint}
        />
      </AreaChart>
    );

    if (isPrint) {
      return chartData;
    }

    return (
      <ResponsiveContainer width="100%" height="100%">
        {chartData}
      </ResponsiveContainer>
    );
  };

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 ${isPrint ? 'print:gap-4' : ''}`}>
      <Card className="shadow-lg border-border/60 overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b py-3 px-5">
          <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <ChartArea className="h-3.5 w-3.5 text-purple-600" /> Shear Force Diagram (SFD)
          </CardTitle>
        </CardHeader>
        <CardContent className={`${isPrint ? 'h-[220px]' : 'h-[250px]'} pt-4 pb-2 flex justify-center`}>
          {renderChart('sfd')}
        </CardContent>
      </Card>

      <Card className="shadow-lg border-border/60 overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b py-3 px-5">
          <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <Spline className="h-3.5 w-3.5 text-blue-600" /> Bending Moment Diagram (BMD)
          </CardTitle>
        </CardHeader>
        <CardContent className={`${isPrint ? 'h-[220px]' : 'h-[250px]'} pt-4 pb-2 flex justify-center`}>
          {renderChart('bmd')}
        </CardContent>
      </Card>
    </div>
  );
};
