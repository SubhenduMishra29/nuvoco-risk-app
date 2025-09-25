'use server';
/**
 * @fileOverview Composes an email to be sent upon job closure.
 *
 * - sendClosureEmail - A function that composes the closure email.
 */

import { ai } from '@/ai/genkit';
import { SendClosureEmailInput, SendClosureEmailOutput, SendClosureEmailInputSchema, SendClosureEmailOutputSchema } from '@/lib/types';


export async function sendClosureEmail(input: SendClosureEmailInput): Promise<SendClosureEmailOutput> {
    return sendClosureEmailFlow(input);
}


const prompt = ai.definePrompt({
  name: 'sendClosureEmailPrompt',
  input: { schema: SendClosureEmailInputSchema },
  prompt: `You are an AI assistant for a risk management application. Your task is to compose an email to notify a user that a job has been closed.

  The job is: {{{jobDescription}}} (ID: {{{jobId}}}).
  The final report is available at: {{{reportUrl}}}

  Generate a friendly and professional email for the recipient: {{{recipientEmail}}}.
  The email should have a clear subject and body.
  `,
});

const sendClosureEmailFlow = ai.defineFlow(
  {
    name: 'sendClosureEmailFlow',
    inputSchema: SendClosureEmailInputSchema,
    outputSchema: SendClosureEmailOutputSchema,
  },
  async (input) => {
    const { text } = await ai.generate({
      prompt: `You are an AI assistant for a risk management application. Your task is to compose an email to notify a user that a job has been closed.

      The job is: "${input.jobDescription}" (ID: ${input.jobId}).
      The final report is available at: ${input.reportUrl}

      Generate a friendly and professional email for the recipient: ${input.recipientEmail}.
      The email should have a clear subject and body. Format it as plain text.`,
      model: 'googleai/gemini-2.5-flash',
    });

    console.log('--- EMAIL TO BE SENT ---');
    console.log(`Recipient: ${input.recipientEmail}`);
    console.log(text);
    console.log('------------------------');

    // In a real application, you would integrate with an email sending service like SendGrid or Resend here.
    // For this demo, we will just log the composed email to the console.
    
    return {
      success: true,
      message: 'Email composed and logged to the server console.',
    };
  }
);
