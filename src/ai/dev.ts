import { config } from 'dotenv';
config();

import '@/ai/flows/generate-job-description.ts';
import '@/ai/flows/summarize-job-remarks.ts';
import '@/ai/flows/send-closure-email.ts';
import '@/ai/flows/generate-report-pdf.ts';
