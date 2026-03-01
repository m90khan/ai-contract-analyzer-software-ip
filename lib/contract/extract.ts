// lib/contract/extract.ts
import pdf from '@cedrugs/pdf-parse';

export async function extractPDF(buffer: ArrayBuffer | Buffer): Promise<string> {
  try {
    // pdf-parse expects a Buffer
    const data = await pdf(Buffer.from(buffer));

    // data.text contains the full extracted text (with reasonable newlines/spaces)
    let text = data.text;

    // Optional: normalize whitespace if the contract text is too messy for LLM
    text = text
      .replace(/\s+/g, ' ') // collapse multiple spaces/newlines
      .replace(/\n\s*\n/g, '\n') // remove empty lines
      .trim();

    if (!text) {
      throw new Error('No readable text extracted from PDF');
    }

    return text;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('PDF extraction failed:', message);
    throw new Error(`Failed to extract text from PDF: ${message}`);
  }
}
