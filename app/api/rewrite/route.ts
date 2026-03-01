// /api/redline/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { rewriteClause } from '@/lib/llm/rewrite';

export async function POST(req: NextRequest) {
  try {
    const { clause } = await req.json();

    if (!clause || typeof clause !== 'string') {
      return NextResponse.json(
        { error: 'Clause must be provided as a string' },
        { status: 400 },
      );
    }

    const rewrite = await rewriteClause(clause);

    return NextResponse.json({ rewrite });
  } catch (err: any) {
    console.error('Error in /api/redline:', err);
    return NextResponse.json(
      { error: err.message || 'Internal server error' },
      { status: 500 },
    );
  }
}
