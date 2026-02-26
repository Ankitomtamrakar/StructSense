'use server';
/**
 * @fileOverview This file implements a Genkit flow for the AI Design Explainer tool.
 * It provides pedagogical explanations for RCC slab design checks and calculations
 * based on IS 456:2000 and SP-16 guidelines.
 *
 * - explainDesignResult - The main function to request an explanation.
 * - DesignExplainerInput - The input type for the explainDesignResult function.
 * - DesignExplainerOutput - The return type for the explainDesignResult function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DesignExplainerInputSchema = z.object({
  slabId: z.string().describe('The ID of the slab being explained.'),
  checkType: z.enum(['deflection', 'shear', 'bendingMoment', 'reinforcement', 'overallDesign']).describe('The type of design check or calculation to explain.').default('overallDesign'),
  resultStatus: z.enum(['OK', 'Not OK', 'Safe', 'Unsafe']).describe('The overall status of the check or calculation.'),
  slabType: z.enum(['one-way', 'two-way']).describe('The type of slab being designed.'),
  designDetails: z.string().describe('A JSON string or detailed plain text description of relevant design parameters and values specific to the check.').default('{}'),
  codeReference: z.string().optional().describe('Specific IS 456:2000 or SP-16 clause relevant to the explanation.'),
  contextDescription: z.string().optional().describe('Additional context or notes about the design scenario.'),
});
export type DesignExplainerInput = z.infer<typeof DesignExplainerInputSchema>;

const DesignExplainerOutputSchema = z.object({
  explanation: z.string().describe('The clear, pedagogical explanation of the design result.'),
  is456Clauses: z.array(z.string()).optional().describe('A list of relevant IS 456:2000 or SP-16 clauses.'),
  designInsights: z.array(z.string()).optional().describe('Context-specific design insights or recommendations.'),
});
export type DesignExplainerOutput = z.infer<typeof DesignExplainerOutputSchema>;

export async function explainDesignResult(input: DesignExplainerInput): Promise<DesignExplainerOutput> {
  return aiDesignExplainerFlow(input);
}

const explainDesignPrompt = ai.definePrompt({
  name: 'explainDesignPrompt',
  input: { schema: DesignExplainerInputSchema },
  output: { schema: DesignExplainerOutputSchema },
  prompt: `You are an expert civil engineer specializing in Reinforced Cement Concrete (RCC) slab design, strictly adhering to IS 456:2000 and SP-16 guidelines. Your task is to provide a clear, pedagogical explanation for a specific design check result or calculation output.

Given the following details, explain the implications of the result, reference relevant IS 456:2000 and SP-16 code clauses, and provide context-specific design insights for learning purposes.

Slab ID: {{{slabId}}}
Slab Type: {{{slabType}}}
Check Type: {{{checkType}}}
Result Status: {{{resultStatus}}}

Design Details:
{{#if designDetails}}
  \`\`\`json
  {{{designDetails}}}
  \`\`\`
{{else}}
  No specific design details provided.
{{/if}}

{{#if codeReference}}
Specific Code Reference Provided: {{{codeReference}}}
{{/if}}

{{#if contextDescription}}
Additional Context: {{{contextDescription}}}
{{/if}}

Provide your explanation in a professional, educational tone. Start with a summary of the result, then elaborate on the underlying engineering principles, and finally, offer practical design insights.

If the status is 'Not OK' or 'Unsafe', clearly explain why it's unacceptable according to IS 456:2000/SP-16 and suggest potential remedies or considerations to achieve a 'Safe' or 'OK' status.

Ensure that all relevant IS 456:2000 and SP-16 clauses are explicitly mentioned where applicable within the 'is456Clauses' array in the JSON output, and provide actionable 'designInsights' relevant to the context.

Your output MUST be a JSON object conforming to the following schema:
\`\`\`json
{
  "explanation": "<string>",
  "is456Clauses": ["<string>", ...],
  "designInsights": ["<string>", ...]
}
\`\`\`
`,
});

const aiDesignExplainerFlow = ai.defineFlow(
  {
    name: 'aiDesignExplainerFlow',
    inputSchema: DesignExplainerInputSchema,
    outputSchema: DesignExplainerOutputSchema,
  },
  async (input) => {
    const { output } = await explainDesignPrompt(input);
    if (!output) {
      throw new Error('Failed to generate design explanation.');
    }
    return output;
  },
);