import { generateContent } from './gemini.service.js';
import { extractTextFromPDF } from './pdf.service.js';

export async function analyzeResume(pdfBuffer) {
  const extractedText = await extractTextFromPDF(pdfBuffer);

  const prompt = `You are an expert ATS (Applicant Tracking System) and career coach.
Analyze the following resume text and return ONLY a valid JSON object with NO markdown, NO backticks, NO explanation.

Resume Text:
${extractedText.substring(0, 4000)}

Return this exact JSON structure:
{
  "atsScore": <integer 0-100 based on formatting, keywords, quantified achievements>,
  "strengths": [<up to 5 specific strength strings>],
  "weaknesses": [<up to 5 specific weakness strings>],
  "skills": [<all technical skills extracted, normalized to standard names>],
  "experienceSummary": "<2-3 sentence summary of work experience>",
  "educationSummary": "<1-2 sentence summary of education>",
  "suggestions": [<up to 5 specific actionable improvement suggestions>]
}`;

  const responseText = await generateContent(prompt);

  // Strip markdown code fences in case the model wrapped the JSON in a block.
  const cleanedText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

  let parsed;
  try {
    parsed = JSON.parse(cleanedText);
  } catch {
    throw new Error('AI returned invalid JSON');
  }

  return { ...parsed, rawText: extractedText.substring(0, 5000) };
}
