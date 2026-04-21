"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Label } from 'recharts';
import { BeamResult, BeamInputs } from "@/lib/beam-calculations";
import { ChartArea, Spline } from "lucide-react";

interface Props {
  inputs: BeamInputs;
  result: BeamResult;
  isPrint?: boolean;
}

export const BeamDiagrams: React.FC<Props> = ({ inputs, result, isPrint = false }) => {
  const data = result.analysis.diagramData.map(d => ({
    x: d.x.toFixed(2),
    sfd: parseFloat(d.sfd.toFixed(2)),
    bmd: parseFloat(d.bmd.toFixed(2)),
  }));

  const renderChart = (type: 'sfd' | 'bmd') => {
    const isSfd = type === 'sfd';
    const color = isSfd ? "#9333ea" : "#2563eb";
    const chartData = (
      <AreaChart 
        data={data} 
        margin={{ top: 10, right: 20, left: 15, bottom: 20 }}
        width={isPrint ? 350 : undefined}
        height={isPrint ? 200 : undefined}
      >
        <defs>
          <linearGradient id={isSfd ? `colorSfdBeam-${isPrint}` : `colorBmdBeam-${isPrint}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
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
          <Label value="Span (m)" offset={-10} position="insideBottom" fontSize={10} fontWeight={800} fill="#64748b" />
        </XAxis>
        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700 }} dx={-5}>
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
          fill={isSfd ? `url(#colorSfdBeam-${isPrint})` : `url(#colorBmdBeam-${isPrint})`} 
          name={isSfd ? "Shear (kN)" : "Moment (kNm)"}
          isAnimationActive={!isPrint}
        />
      </AreaChart>
    );

    if (isPrint) return chartData;
    return <ResponsiveContainer width="100%" height="100%">{chartData}</ResponsiveContainer>;
  };

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 ${isPrint ? 'print:grid-cols-2 print:gap-4' : ''}`}>
      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b py-3 px-5">
          <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <ChartArea className="h-3.5 w-3.5 text-purple-600" /> Shear Force Diagram (SFD)
          </CardTitle>
        </CardHeader>
        <CardContent className={`${isPrint ? 'h-[220px]' : 'h-[250px]'} pt-4 pb-2 flex justify-center`}>
          {renderChart('sfd')}
        </CardContent>
      </Card>

      <Card className="shadow-lg border-border/60 overflow-hidden bg-white">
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