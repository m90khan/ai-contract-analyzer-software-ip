// /api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { embedText } from '@/lib/rag/embed';
import { retrieveSimilar } from '@/lib/rag/retrieve';
import { analyzeContract } from '@/lib/llm/analyze';

export async function POST(req: NextRequest) {
  try {
    const { question } = await req.json();

    if (!question) {
      return NextResponse.json({ error: 'Question required' }, { status: 400 });
    }

    const embedding = await embedText(question);
    const docs = await retrieveSimilar(embedding, 5);
    const context = docs.map((d: any) => d.content).join('\n');

    const analysis = await analyzeContract(question, context, 'chat');
    console.log({ question, embedding, docs, context, analysis });
    return NextResponse.json(analysis);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
