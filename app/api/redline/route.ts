// /api/redline/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { rewriteClause } from '@/lib/llm/rewrite';
import { generateRedline } from '@/lib/contract/redline';

export async function POST(req: NextRequest) {
  try {
    const { clause } = await req.json();

    if (!clause || typeof clause !== 'string') {
      return NextResponse.json(
        { error: 'Clause must be provided as a string' },
        { status: 400 },
      );
    }

    // Generate improved / freelancer-friendly version
    const rewrite = await rewriteClause(clause);

    // Generate redline comparison HTML
    const redline = generateRedline(clause, rewrite);

    return NextResponse.json({
      rewrite,
      redline,
    });
  } catch (err: any) {
    console.error('Error in /api/redline:', err);
    return NextResponse.json(
      { error: err.message || 'Internal server error' },
      { status: 500 },
    );
  }
}
