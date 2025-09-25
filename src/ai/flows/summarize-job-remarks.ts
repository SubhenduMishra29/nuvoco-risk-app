'use server';

/**
 * @fileOverview Summarizes job remarks using AI.
 *
 * - summarizeJobRemarks - A function that summarizes job remarks.
 */

import {ai} from '@/ai/genkit';
import { SummarizeJobRemarksInput, SummarizeJobRemarksOutput, SummarizeJobRemarksInputSchema, SummarizeJobRemarksOutputSchema } from '@/lib/types';


export async function summarizeJobRemarks(input: SummarizeJobRemarksInput): Promise<SummarizeJobRemarksOutput> {
  return summarizeJobRemarksFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeJobRemarksPrompt',
  input: {schema: SummarizeJobRemarksInputSchema},
  output: {schema: SummarizeJobRemarksOutputSchema},
  prompt: `Summarize the following job remarks:

{{{remarks}}}
`,
});

const summarizeJobRemarksFlow = ai.defineFlow(
  {
    name: 'summarizeJobRemarksFlow',
    inputSchema: SummarizeJobRemarksInputSchema,
    outputSchema: SummarizeJobRemarksOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
