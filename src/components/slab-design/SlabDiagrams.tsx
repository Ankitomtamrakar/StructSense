"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Label } from 'recharts';
import { DesignResult, SlabInputs } from "@/lib/slab-calculations";
import { ChartArea, Spline } from "lucide-react";

interface Props {
  inputs: SlabInputs;
  result: DesignResult;
}

export const SlabDiagrams: React.FC<Props> = ({ inputs, result }) => {
  const points = 24;
  const L = inputs.lx;
  const wu = result.loads.factoredLoad;
  
  const data = Array.from({ length: points + 1 }, (_, i) => {
    const x = (i / points) * L;
    let sfd = 0;
    let bmd = 0;

    if (inputs.condition === 'simply-supported') {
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

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="shadow-lg border-border/60 overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b py-3 px-5">
          <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <ChartArea className="h-3.5 w-3.5 text-purple-600" /> Shear Force Diagram (SFD)
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[250px] pt-6 pb-6">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 25 }}>
              <defs>
                <linearGradient id="colorSfd" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9333ea" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#9333ea" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="x" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 9, fontWeight: 700 }}
              >
                <Label value="Span (m)" offset={-15} position="insideBottom" fontSize={10} fontWeight={800} fill="#64748b" />
              </XAxis>
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 9, fontWeight: 700 }}
              >
                <Label value="Shear (kN)" angle={-90} position="insideLeft" offset={-10} fontSize={10} fontWeight={800} fill="#64748b" />
              </YAxis>
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '10px' }}
                labelStyle={{ fontWeight: 800 }}
              />
              <Area 
                type="monotone" 
                dataKey="sfd" 
                stroke="#9333ea" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorSfd)" 
                name="Shear (kN)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-border/60 overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b py-3 px-5">
          <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <Spline className="h-3.5 w-3.5 text-blue-600" /> Bending Moment Diagram (BMD)
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[250px] pt-6 pb-6">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 25 }}>
              <defs>
                <linearGradient id="colorBmd" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="x" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 9, fontWeight: 700 }}
              >
                <Label value="Span (m)" offset={-15} position="insideBottom" fontSize={10} fontWeight={800} fill="#64748b" />
              </XAxis>
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 9, fontWeight: 700 }}
              >
                <Label value="Moment (kNm)" angle={-90} position="insideLeft" offset={-10} fontSize={10} fontWeight={800} fill="#64748b" />
              </YAxis>
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '10px' }}
                labelStyle={{ fontWeight: 800 }}
              />
              <Area 
                type="monotone" 
                dataKey="bmd" 
                stroke="#2563eb" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorBmd)" 
                name="Moment (kNm)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};