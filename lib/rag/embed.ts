// lib/rag/embed.ts

const OLLAMA_URL =
  process.env.OLLAMA_URL?.replace(/\/+$/, '') || 'http://localhost:11434';
const EMBEDDING_MODEL = 'nomic-embed-text'; // or 'mxbai-embed-large', 'nomic-embed-text-long', etc.

// Conservative safe limit — most Ollama setups cap nomic-embed-text around 2048 tokens (~7500–8200 chars)
// Adjust upward only after confirming your Ollama instance supports it
const SAFE_MAX_CHARS = 7000; // rough equivalent to ~1800–2000 tokens
const RECOMMENDED_CHUNK_SIZE = 5500; // good balance for quality vs reliability

export async function embedText(inputText: string): Promise<number[]> {
  if (!inputText?.trim()) {
    throw new Error('Cannot embed empty or whitespace-only text');
  }

  // Early length check + truncation with warning
  let text = inputText.trim();
  if (text.length > SAFE_MAX_CHARS * 1.2) {
    console.warn(
      `[embedText] Input text is very long (${text.length} chars). ` +
        `Truncating to ${SAFE_MAX_CHARS} chars to avoid Ollama context error. ` +
        `Consider chunking longer sections upstream.`,
    );
    text = text.slice(0, SAFE_MAX_CHARS);
  }

  try {
    const res = await fetch(`${OLLAMA_URL}/api/embed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        input: text,
        options: {
          // Try to request larger context window (works on some models/versions)
          num_ctx: 8192,
          // Optional: temperature=0, num_predict=1 can sometimes stabilize embeddings
          // temperature: 0,
        },
      }),
    });

    if (!res.ok) {
      let errText = 'No error body';
      try {
        errText = await res.text();
      } catch {}

      if (res.status === 400 && errText.includes('exceeds the context length')) {
        throw new Error(
          `Ollama context length exceeded (tried ~${text.length} chars). ` +
            `Use smaller chunks or switch to model with larger context (e.g. mxbai-embed-large).`,
        );
      }

      throw new Error(`Ollama /api/embed failed: ${res.status} – ${errText}`);
    }

    const data = await res.json();

    // ────────────────────────────────────────────────
    // Handle common Ollama /api/embed response shapes
    // ────────────────────────────────────────────────

    // Modern shape (array of embeddings, even for single input)
    if (data.embeddings && Array.isArray(data.embeddings) && data.embeddings.length > 0) {
      // Return the first (and usually only) embedding vector
      return data.embeddings[0];
    }

    // Older / single embedding shape sometimes seen
    if (data.embedding && Array.isArray(data.embedding)) {
      return data.embedding;
    }

    // Some versions wrap in { embedding: [...] } inside array
    if (data.embeddings?.[0]?.embedding && Array.isArray(data.embeddings[0].embedding)) {
      return data.embeddings[0].embedding;
    }

    // Debug dump when shape is unexpected
    console.error(
      '[embedText] Unexpected Ollama response format:',
      JSON.stringify(data, null, 2),
    );
    throw new Error('Unexpected embedding response format from Ollama');
  } catch (err: any) {
    console.error('[embedText] Failed to get embedding:', {
      error: err.message,
      textLength: text.length,
      model: EMBEDDING_MODEL,
    });

    throw err; // rethrow so caller (route.ts) can handle 500
  }
}

/**
 * Optional helper: if you want to embed very long text safely,
 * call this instead of embedText directly in your route.
 */
export async function embedLongText(text: string): Promise<number[]> {
  if (text.length <= RECOMMENDED_CHUNK_SIZE) {
    return embedText(text);
  }

  console.warn(`[embedLongText] Splitting long text (${text.length} chars) into chunks`);

  const chunks = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + RECOMMENDED_CHUNK_SIZE, text.length);
    const chunk = text.slice(start, end);
    chunks.push(chunk);
    start = end;
  }

  // For simplicity: embed first chunk only (or average them later if desired)
  // In real RAG you'd embed all chunks and store multiple vectors
  const embeddings = await Promise.all(chunks.map(embedText));

  // Naive average (not ideal, but better than nothing)
  const dim = embeddings[0].length;
  const avg = new Array(dim).fill(0);
  for (const emb of embeddings) {
    for (let i = 0; i < dim; i++) {
      avg[i] += emb[i];
    }
  }
  for (let i = 0; i < dim; i++) {
    avg[i] /= embeddings.length;
  }

  return avg;
}
