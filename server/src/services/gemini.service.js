import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function generateContent(prompt, retries = 1) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    // Strip markdown code fences so callers always receive clean text/JSON.
    const cleanedText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return cleanedText;
  } catch (err) {
    if (retries > 0) {
      await delay(10000);
      return generateContent(prompt, retries - 1);
    }
    throw err;
  }
}
