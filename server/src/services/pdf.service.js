import pdfParse from 'pdf-parse-new';

export async function extractTextFromPDF(buffer) {
  const data = await pdfParse(buffer);
  const text = data.text;

  if (!text || text.trim().length < 100) {
    throw new Error('Could not extract text from PDF. Ensure it is not scanned.');
  }

  // Normalize whitespace: collapse runs of newlines/spaces into single spaces.
  const cleaned = text.replace(/\s+/g, ' ').trim();

  return cleaned;
}
