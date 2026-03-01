// app/api/analyze/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { extractPDF } from '@/lib/contract/extract';
import { splitIntoSections } from '@/lib/contract/detectSections';
import { embedText } from '@/lib/rag/embed';
import { retrieveSimilar } from '@/lib/rag/retrieve';
import { analyzeContract } from '@/lib/llm/analyze';
import { applyRiskHeuristics } from '@/lib/contract/riskEngine';

// ────────────────────────────────────────────────
// Configuration – tune these values based on your model limits
// ────────────────────────────────────────────────
const MAX_SECTIONS_TO_PROCESS = 8; // don't process too many sections
const MAX_CHARS_PER_SECTION = 6500; // safe for most 2048–8192 token models
const MAX_CONTEXT_LENGTH = 18000; // rough total chars for context (~4000–5000 tokens)
const TOP_K_PER_SECTION = 3;

// Simple chunker – prevents context overflow in embedText
function chunkSection(
  section: string,
  maxChars: number = MAX_CHARS_PER_SECTION,
): string[] {
  if (section.length <= maxChars) return [section];

  const chunks: string[] = [];
  let start = 0;

  while (start < section.length) {
    let end = start + maxChars;

    // Try to break on natural boundaries
    const paraBreak = section.lastIndexOf('\n\n', end);
    const sentenceBreak = section.lastIndexOf('. ', end);
    const bestBreak = Math.max(paraBreak, sentenceBreak);

    if (bestBreak > start + 300) {
      end = bestBreak + (section[bestBreak] === '\n' ? 2 : 1);
    }

    chunks.push(section.slice(start, end).trim());
    start = end;
  }

  return chunks;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'No valid file provided' }, { status: 400 });
    }

    // ── Extract text ────────────────────────────────────────
    const buffer = Buffer.from(await file.arrayBuffer());
    const fullText = await extractPDF(buffer);

    if (!fullText.trim()) {
      return NextResponse.json(
        { error: 'No readable text could be extracted from the PDF' },
        { status: 400 },
      );
    }

    // ── Split into sections ─────────────────────────────────
    const sections = splitIntoSections(fullText).filter((s) => s.trim().length > 50);

    console.log(`Extracted ${sections.length} sections from contract`);

    // ── Build RAG context ───────────────────────────────────
    let context = '';
    let totalContextChars = 0;

    for (const section of sections.slice(0, MAX_SECTIONS_TO_PROCESS)) {
      if (totalContextChars >= MAX_CONTEXT_LENGTH) {
        console.warn('Context length limit reached – stopping early');
        break;
      }

      // Chunk very long sections
      const chunks = chunkSection(section, MAX_CHARS_PER_SECTION);

      for (const chunk of chunks) {
        if (totalContextChars >= MAX_CONTEXT_LENGTH) break;

        try {
          const embedding = await embedText(chunk);
          const matches = await retrieveSimilar(embedding, TOP_K_PER_SECTION);

          for (const match of matches) {
            const content = match.content?.trim() ?? '';
            if (content) {
              const added = `\n---\n${content}`;
              if (totalContextChars + added.length <= MAX_CONTEXT_LENGTH) {
                context += added;
                totalContextChars += added.length;
              } else {
                console.warn('Skipping match – would exceed context limit');
                break;
              }
            }
          }
        } catch (err: any) {
          console.error(`Failed to embed/retrieve for section chunk: ${err.message}`);
          // continue – don't fail the whole request
        }
      }
    }

    if (!context.trim()) {
      console.warn('No RAG context could be built – proceeding without it');
    }

    // ── LLM analysis ────────────────────────────────────────
    const analysis = await analyzeContract(fullText, context.trim(), 'contract');
    // ── Apply heuristic risk boost ──────────────────────────
    const heuristicBoost = applyRiskHeuristics(fullText);
    analysis.overall_risk_score = Math.min(
      10,
      (analysis.overall_risk_score ?? 0) + heuristicBoost,
    );

    // Optional: include full text for frontend heatmap/highlighting
    analysis.contractText = fullText;

    // Add some debug info (remove in production if desired)
    analysis.metadata = {
      sectionCount: sections.length,
      processedSections: Math.min(sections.length, MAX_SECTIONS_TO_PROCESS),
      contextLengthChars: totalContextChars,
      ragMatchesUsed: context.split('---').length - 1,
    };

    return NextResponse.json(analysis);
  } catch (err: any) {
    console.error('Error in /api/analyze:', {
      message: err.message,
      stack: err.stack?.slice(0, 400),
    });

    const status = err.message?.includes('context length') ? 413 : 500;
    const message = err.message || 'Internal server error during contract analysis';

    return NextResponse.json({ error: message }, { status });
  }
}
