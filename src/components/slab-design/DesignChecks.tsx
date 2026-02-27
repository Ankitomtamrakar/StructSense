"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DesignResult, formatNum } from "@/lib/slab-calculations";
import { CheckCircle2, XCircle } from "lucide-react";

interface Props {
  result: DesignResult;
}

export const DesignChecks: React.FC<Props> = ({ result }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="shadow-sm border border-l-4 border-l-[#476680]">
        <CardHeader className="pb-2">
          <CardTitle className="text-md text-[#476680] flex justify-between items-center uppercase tracking-wider">
            Deflection Check (L/d)
            {result.checks.deflection.status === 'Safe' ? <CheckCircle2 className="text-[#26D926] h-5 w-5" /> : <XCircle className="text-[#D92626] h-5 w-5" />}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Actual L/d Ratio:</span>
              <span className="font-semibold">{formatNum(result.checks.deflection.actual_ld)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Allowable L/d Ratio:</span>
              <span className="font-semibold">{formatNum(result.checks.deflection.allowable_ld)}</span>
            </div>
            <div className="pt-2 border-t flex justify-between items-center">
              <span className="text-muted-foreground font-medium">Status:</span>
              <span className={result.checks.deflection.status === 'Safe' ? 'status-ok' : 'status-unsafe'}>
                {result.checks.deflection.status === 'Safe' ? 'OK' : 'UNSAFE'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm border border-l-4 border-l-[#476680]">
        <CardHeader className="pb-2">
          <CardTitle className="text-md text-[#476680] flex justify-between items-center uppercase tracking-wider">
            Shear Check (τv &lt; τc)
            {result.checks.shear.status === 'Safe' ? <CheckCircle2 className="text-[#26D926] h-5 w-5" /> : <XCircle className="text-[#D92626] h-5 w-5" />}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Main Steel (pt):</span>
              <span className="font-semibold">{formatNum(result.checks.shear.pt_provided)} %</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Beta Factor (β):</span>
              <span className="font-semibold">{formatNum(result.checks.shear.beta)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Design Shear (Vu):</span>
              <span className="font-semibold">{formatNum(result.checks.shear.Vu)} kN</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shear Stress (τv):</span>
              <span className="font-semibold">{formatNum(result.checks.shear.tau_v)} N/mm²</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Permissible (τc):</span>
              <span className="font-semibold">{formatNum(result.checks.shear.tau_c)} N/mm²</span>
            </div>
            <div className="pt-2 border-t flex justify-between items-center">
              <span className="text-muted-foreground font-medium">Status:</span>
              <span className={result.checks.shear.status === 'Safe' ? 'status-ok' : 'status-unsafe'}>
                {result.checks.shear.status === 'Safe' ? 'OK' : 'UNSAFE'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
