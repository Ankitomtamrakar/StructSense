"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { DesignResult, SlabInputs } from "@/lib/slab-calculations";

interface Props {
  inputs: SlabInputs;
  result: DesignResult;
}

export const SlabDiagrams: React.FC<Props> = ({ inputs, result }) => {
  const points = 20;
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
      // Approximate for continuous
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
      <Card className="shadow-sm">
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-semibold text-[#476680]">Shear Force Diagram (SFD) [kN]</CardTitle>
        </CardHeader>
        <CardContent className="h-[250px] pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="x" label={{ value: 'Span (m)', position: 'bottom', offset: 0 }} />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="sfd" stroke="#476680" fill="#476680" fillOpacity={0.1} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-semibold text-[#476680]">Bending Moment Diagram (BMD) [kNm]</CardTitle>
        </CardHeader>
        <CardContent className="h-[250px] pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="x" label={{ value: 'Span (m)', position: 'bottom', offset: 0 }} />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="bmd" stroke="#476680" fill="#476680" fillOpacity={0.1} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};
