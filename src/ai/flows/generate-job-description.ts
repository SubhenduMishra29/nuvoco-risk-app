'use server';

/**
 * @fileOverview Generates a job description from a simple prompt using AI.
 *
 * - generateJobDescription - A function that generates a job description.
 */

import {ai} from '@/ai/genkit';
import { GenerateJobDescriptionInput, GenerateJobDescriptionOutput, GenerateJobDescriptionInputSchema, GenerateJobDescriptionOutputSchema } from '@/lib/types';


export async function generateJobDescription(
  input: GenerateJobDescriptionInput
): Promise<GenerateJobDescriptionOutput> {
  return generateJobDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateJobDescriptionPrompt',
  input: {schema: GenerateJobDescriptionInputSchema},
  output: {schema: GenerateJobDescriptionOutputSchema},
  prompt: `You are an AI assistant specialized in generating job descriptions.

  Based on the provided prompt, create a detailed and comprehensive job description.

  Prompt: {{{prompt}}}
  `,
});

const generateJobDescriptionFlow = ai.defineFlow(
  {
    name: 'generateJobDescriptionFlow',
    inputSchema: GenerateJobDescriptionInputSchema,
    outputSchema: GenerateJobDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
