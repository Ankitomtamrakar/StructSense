"use client"

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { explainDesignResult, DesignExplainerOutput } from "@/ai/flows/ai-design-explainer-flow";
import { DesignResult, SlabInputs } from "@/lib/slab-calculations";
import { BrainCircuit, Loader2, BookOpen, Lightbulb } from "lucide-react";

interface Props {
  inputs: SlabInputs;
  result: DesignResult;
}

export const AIExplainer: React.FC<Props> = ({ inputs, result }) => {
  const [explanation, setExplanation] = useState<DesignExplainerOutput | null>(null);
  const [loading, setLoading] = useState(false);

  const handleExplain = async () => {
    setLoading(true);
    const overallStatus = inputs.slabType === 'one-way' ? result.oneWay?.status : result.twoWay?.status;
    
    try {
      const output = await explainDesignResult({
        slabId: inputs.slabId,
        slabType: inputs.slabType,
        checkType: 'overallDesign',
        resultStatus: overallStatus === 'Unsafe' ? 'Unsafe' : 'Safe',
        designDetails: JSON.stringify({
          lx: inputs.lx,
          depth: inputs.totalDepth,
          wu: result.loads.factoredLoad,
          concrete: inputs.concreteGrade,
          steel: inputs.steelGrade,
          deflectionStatus: result.checks.deflection.status,
          shearStatus: result.checks.shear.status,
          condition: inputs.condition
        })
      });
      setExplanation(output);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-lg border-2 border-primary/20 overflow-hidden bg-gradient-to-br from-white to-accent/20">
      <CardHeader className="bg-primary/5 border-b">
        <CardTitle className="text-lg flex items-center gap-2 text-primary">
          <BrainCircuit className="h-5 w-5" />
          AI Design Explainer & IS 456 Guidance
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {!explanation ? (
          <div className="text-center space-y-4 py-6">
            <p className="text-muted-foreground max-w-lg mx-auto">
              Get an expert pedagogical explanation of your design results based on IS 456:2000 code provisions.
            </p>
            <Button onClick={handleExplain} disabled={loading} className="gap-2">
              {loading ? <Loader2 className="animate-spin h-4 w-4" /> : <BrainCircuit className="h-4 w-4" />}
              Generate AI Explanation
            </Button>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="prose prose-sm max-w-none">
              <h4 className="flex items-center gap-2 text-primary font-semibold mb-2">
                <BookOpen className="h-4 w-4" /> Explanation
              </h4>
              <p className="text-foreground leading-relaxed">
                {explanation.explanation}
              </p>
            </div>

            {explanation.is456Clauses && explanation.is456Clauses.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-primary uppercase tracking-wider flex items-center gap-2">
                  Code References
                </h4>
                <div className="flex flex-wrap gap-2">
                  {explanation.is456Clauses.map((clause, idx) => (
                    <span key={idx} className="px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded border border-primary/20">
                      {clause}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {explanation.designInsights && explanation.designInsights.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-primary uppercase tracking-wider flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" /> Design Insights
                </h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {explanation.designInsights.map((insight, idx) => (
                    <li key={idx} className="text-sm bg-white p-3 rounded-lg border shadow-sm flex items-start gap-2">
                      <span className="text-primary font-bold">•</span>
                      {insight}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            <div className="flex justify-end pt-4">
              <Button variant="outline" size="sm" onClick={() => setExplanation(null)}>Reset Analysis</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
