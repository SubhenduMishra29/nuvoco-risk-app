'use server';
/**
 * @fileOverview A flow to generate a PDF report for a closed job.
 * - generateReportPdf - The function to generate the report.
 */

import { ai } from '@/ai/genkit';
import { GenerateReportPdfInput, GenerateReportPdfOutput, GenerateReportPdfInputSchema, GenerateReportPdfOutputSchema } from '@/lib/types';


export async function generateReportPdf(input: GenerateReportPdfInput): Promise<GenerateReportPdfOutput> {
    return generateReportPdfFlow(input);
}

const generateReportPdfFlow = ai.defineFlow(
  {
    name: 'generateReportPdfFlow',
    inputSchema: GenerateReportPdfInputSchema,
    outputSchema: GenerateReportPdfOutputSchema,
  },
  async ({ job, managerName, safetyOfficerName, creatorName }) => {

    const { jsPDF } = await import('jspdf');

    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.text('Job Closure Report', 20, 20);

    doc.setFontSize(16);
    doc.text(`Job: ${job.jobDescription}`, 20, 30);

    doc.setFontSize(12);
    doc.text(`ID: ${job.id}`, 20, 40);
    doc.text(`Status: ${job.status}`, 20, 45);
    
    doc.text(`Plant: ${job.plantName}`, 20, 55);
    doc.text(`Unit: ${job.unit}`, 20, 60);
    doc.text(`Area: ${job.area}`, 20, 65);
    
    doc.text(`Creator: ${creatorName}`, 20, 75);
    doc.text(`Assigned Manager: ${managerName}`, 20, 80);
    doc.text(`Assigned Safety Officer: ${safetyOfficerName}`, 20, 85);
    
    doc.setFontSize(14);
    doc.text('FLRA Details', 20, 95);
    doc.setFontSize(12);
    doc.text(job.flraForm?.details || 'No details provided.', 20, 100, { maxWidth: 170 });

    doc.setFontSize(14);
    doc.text('Extra Notes', 20, 140);
    doc.setFontSize(12);
    doc.text(job.extraNotes || 'No extra notes.', 20, 145, { maxWidth: 170 });


    const pdfDataUri = doc.output('datauristring');

    return {
      pdfDataUri,
    };
  }
);
