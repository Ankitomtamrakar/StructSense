"use client"

import React from 'react';
import { SlabInputs, DesignResult, formatNum } from "@/lib/slab-calculations";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SlabDiagrams } from "./SlabDiagrams";

interface Props {
  inputs: SlabInputs;
  result: DesignResult;
  projectTitle: string;
}

export const DesignReport: React.FC<Props> = ({ inputs, result, projectTitle }) => {
  const date = new Date().toLocaleDateString();

  return (
    <div className="hidden print:block font-serif text-black p-4 space-y-8 max-w-[210mm] mx-auto bg-white">
      {/* Header Section */}
      <div className="border-4 border-black p-6 space-y-4">
        <div className="flex justify-between items-start border-b-2 border-black pb-4">
          <div>
            <h1 className="text-3xl font-bold uppercase">{projectTitle || "Structural Design Report"}</h1>
            <p className="text-sm font-semibold mt-1">Slab ID: {inputs.slabId} | Date: {date}</p>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-bold">RCC SLAB DESIGN</h2>
            <p className="text-xs">IS 456:2000 & SP-16 COMPLIANT</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm">
          <div className="flex justify-between"><span>Slab Type:</span> <span className="font-bold">{inputs.slabType.toUpperCase()}</span></div>
          <div className="flex justify-between"><span>Short Span (Lx):</span> <span className="font-bold">{inputs.lx} m</span></div>
          <div className="flex justify-between"><span>Condition:</span> <span className="font-bold">{inputs.condition}</span></div>
          <div className="flex justify-between"><span>Long Span (Ly):</span> <span className="font-bold">{inputs.ly} m</span></div>
          <div className="flex justify-between"><span>Concrete Grade:</span> <span className="font-bold">M{inputs.concreteGrade}</span></div>
          <div className="flex justify-between"><span>Steel Grade:</span> <span className="font-bold">Fe{inputs.steelGrade}</span></div>
          <div className="flex justify-between"><span>Overall Depth (D):</span> <span className="font-bold">{inputs.totalDepth} mm</span></div>
          <div className="flex justify-between"><span>Clear Cover:</span> <span className="font-bold">{inputs.clearCover} mm</span></div>
          <div className="flex justify-between"><span>Effective Depth (d):</span> <span className="font-bold">{result.effectiveDepth.toFixed(1)} mm</span></div>
        </div>
      </div>

      {/* 1. Load Calculations */}
      <section className="space-y-3">
        <h3 className="text-lg font-bold border-b-2 border-black uppercase">1. Load Calculation (IS 456:2000)</h3>
        <div className="space-y-2 text-sm ml-4">
          <p>• Self Weight = {inputs.totalDepth / 1000} m × 25 kN/m³ = <strong>{formatNum((inputs.totalDepth / 1000) * 25)} kN/m²</strong></p>
          <p>• Floor Finish = <strong>{inputs.floorFinish} kN/m²</strong></p>
          <p>• Live Load = <strong>{inputs.liveLoad} kN/m²</strong></p>
          <div className="pt-1 border-t border-dotted border-black">
            <p>Total Service Load (w) = {formatNum(result.loads.totalLoad)} kN/m²</p>
            <p>Design Factored Load (wu) = 1.5 × w = <strong>{formatNum(result.loads.factoredLoad)} kN/m²</strong></p>
          </div>
        </div>
      </section>

      {/* 2. Bending Moments */}
      <section className="space-y-3">
        <h3 className="text-lg font-bold border-b-2 border-black uppercase">2. Bending Moment Analysis</h3>
        <div className="space-y-3 text-sm ml-4">
          {inputs.slabType === 'one-way' ? (
            <div className="space-y-1">
              <p>Formula used: Mu = wu × L² / Coefficient</p>
              <p>Short Span Coefficient: {inputs.condition === 'simply-supported' ? '8 (Simply Supported)' : '12 (Continuous)'}</p>
              <p>Design Span Moment (Mu) = <strong>{formatNum(result.oneWay?.span.Mu || 0)} kNm</strong></p>
            </div>
          ) : (
            <div className="space-y-2">
              <p>Coefficients derived from <strong>IS 456:2000 Table 26</strong> for Case No. {inputs.twoWayCondition}:</p>
              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-2 border border-black italic">
                <p>αx(+) = {result.twoWay?.alphaX_pos.toFixed(4)}</p>
                <p>αx(-) = {result.twoWay?.alphaX_neg.toFixed(4)}</p>
                <p>αy(+) = {result.twoWay?.alphaY_pos.toFixed(4)}</p>
                <p>αy(-) = {result.twoWay?.alphaY_neg.toFixed(4)}</p>
              </div>
              <p>Mx = αx × wu × Lx² | My = αy × wu × Lx²</p>
            </div>
          )}
        </div>
      </section>

      {/* 3. Final Reinforcement Table */}
      <section className="space-y-3">
        <h3 className="text-lg font-bold border-b-2 border-black uppercase">3. Design Reinforcement Schedule</h3>
        <Table className="border-2 border-black">
          <TableHeader className="bg-gray-100">
            <TableRow>
              <TableHead className="font-bold text-black border-black">Location</TableHead>
              <TableHead className="font-bold text-black border-black text-center">Mu (kNm)</TableHead>
              <TableHead className="font-bold text-black border-black text-center">Ast Req (mm²)</TableHead>
              <TableHead className="font-bold text-black border-black text-center">Provided</TableHead>
              <TableHead className="font-bold text-black border-black text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {inputs.slabType === 'one-way' && result.oneWay ? (
              <>
                <TableRow>
                  <TableCell className="border-black">Main Span (Lx)</TableCell>
                  <TableCell className="border-black text-center">{formatNum(result.oneWay.span.Mu)}</TableCell>
                  <TableCell className="border-black text-center">{formatNum(result.oneWay.span.astRequired, 0)}</TableCell>
                  <TableCell className="border-black text-center">{result.oneWay.span.barDiaProvided}mm @ {result.oneWay.span.spacingProvided}mm</TableCell>
                  <TableCell className="border-black text-center font-bold">{result.oneWay.span.status}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="border-black">Support</TableCell>
                  <TableCell className="border-black text-center">{formatNum(result.oneWay.support.Mu)}</TableCell>
                  <TableCell className="border-black text-center">{formatNum(result.oneWay.support.astRequired, 0)}</TableCell>
                  <TableCell className="border-black text-center">{result.oneWay.support.barDiaProvided}mm @ {result.oneWay.support.spacingProvided}mm</TableCell>
                  <TableCell className="border-black text-center font-bold">{result.oneWay.support.status}</TableCell>
                </TableRow>
              </>
            ) : result.twoWay ? (
              <>
                <TableRow><TableCell className="border-black">Span (Lx)</TableCell><TableCell className="border-black text-center">{formatNum(result.twoWay.spanX.Mu)}</TableCell><TableCell className="border-black text-center">{formatNum(result.twoWay.spanX.astRequired, 0)}</TableCell><TableCell className="border-black text-center">{result.twoWay.spanX.barDiaProvided}mm @ {result.twoWay.spanX.spacingProvided}mm</TableCell><TableCell className="border-black text-center font-bold">{result.twoWay.spanX.status}</TableCell></TableRow>
                <TableRow><TableCell className="border-black">Support (Lx)</TableCell><TableCell className="border-black text-center">{formatNum(result.twoWay.supportX.Mu)}</TableCell><TableCell className="border-black text-center">{formatNum(result.twoWay.supportX.astRequired, 0)}</TableCell><TableCell className="border-black text-center">{result.twoWay.supportX.barDiaProvided}mm @ {result.twoWay.supportX.spacingProvided}mm</TableCell><TableCell className="border-black text-center font-bold">{result.twoWay.supportX.status}</TableCell></TableRow>
                <TableRow><TableCell className="border-black">Span (Ly)</TableCell><TableCell className="border-black text-center">{formatNum(result.twoWay.spanY.Mu)}</TableCell><TableCell className="border-black text-center">{formatNum(result.twoWay.spanY.astRequired, 0)}</TableCell><TableCell className="border-black text-center">{result.twoWay.spanY.barDiaProvided}mm @ {result.twoWay.spanY.spacingProvided}mm</TableCell><TableCell className="border-black text-center font-bold">{result.twoWay.spanY.status}</TableCell></TableRow>
                <TableRow><TableCell className="border-black">Support (Ly)</TableCell><TableCell className="border-black text-center">{formatNum(result.twoWay.supportY.Mu)}</TableCell><TableCell className="border-black text-center">{formatNum(result.twoWay.supportY.astRequired, 0)}</TableCell><TableCell className="border-black text-center">{result.twoWay.supportY.barDiaProvided}mm @ {result.twoWay.supportY.spacingProvided}mm</TableCell><TableCell className="border-black text-center font-bold">{result.twoWay.supportY.status}</TableCell></TableRow>
              </>
            ) : null}
          </TableBody>
        </Table>
      </section>

      {/* 4. Structural Diagrams */}
      <section className="space-y-3">
        <h3 className="text-lg font-bold border-b-2 border-black uppercase">4. Analysis Diagrams</h3>
        <div className="grid grid-cols-2 gap-4">
          <SlabDiagrams inputs={inputs} result={result} />
        </div>
      </section>

      {/* 5. Serviceability & Safety Checks */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold border-b-2 border-black uppercase">5. Design Compliance & Checks</h3>
        
        <div className="grid grid-cols-2 gap-8 text-sm">
          <div className="border border-black p-4 space-y-2">
            <h4 className="font-bold underline">Deflection Check (Cl 23.2.1)</h4>
            <p>Actual L/d = {formatNum(result.checks.deflection.actual_ld)}</p>
            <p>Allowable L/d = {formatNum(result.checks.deflection.allowable_ld)}</p>
            <p className="font-bold uppercase pt-2">Result: {result.checks.deflection.status}</p>
          </div>
          
          <div className="border border-black p-4 space-y-2">
            <h4 className="font-bold underline">Shear Check (Cl 40)</h4>
            <p>Shear Stress (τv) = {formatNum(result.checks.shear.tau_v)} N/mm²</p>
            <p>Permissible (τc) = {formatNum(result.checks.shear.tau_c)} N/mm²</p>
            <p className="font-bold uppercase pt-2">Result: {result.checks.shear.status}</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <div className="pt-10 border-t-2 border-black text-center">
        <p className="text-xs italic">This report is generated automatically by SlabDesign Pro Web Engine. All calculations strictly follow IS 456:2000 guidelines.</p>
        <p className="text-sm font-bold mt-2 uppercase">End of Report</p>
      </div>
    </div>
  );
};
