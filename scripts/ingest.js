// scripts/ingest.js
import dotenv from 'dotenv';
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';
import { glob } from 'glob';
import fetch from 'node-fetch';

dotenv.config({ path: '.env.local' });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
const OLLAMA_URL =
  process.env.OLLAMA_URL?.replace(/\/+$/, '') || 'http://localhost:11434';
const EMBEDDING_MODEL = 'nomic-embed-text';

// ────────────────────────────────────────────────
// Chunk text by words with overlap (good default for embeddings)
function chunk(text, size = 500, overlap = 100) {
  const words = text.trim().split(/\s+/);
  if (words.length === 0) return [];

  const chunks = [];
  let i = 0;

  while (i < words.length) {
    const chunkWords = words.slice(i, i + size);
    if (chunkWords.length === 0) break;
    chunks.push(chunkWords.join(' '));
    i += size - overlap;
  }

  return chunks;
}

// ────────────────────────────────────────────────
// Generate embedding using current Ollama /api/embed endpoint
async function embed(text) {
  if (!text.trim()) {
    throw new Error('Cannot embed empty text');
  }

  const res = await fetch(`${OLLAMA_URL}/api/embed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: EMBEDDING_MODEL,
      input: text,
      // Optional: normalize: true  (already normalized by default in recent versions)
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => 'No error body');
    throw new Error(`Ollama /api/embed failed: ${res.status} – ${errText}`);
  }

  const data = await res.json();

  // Modern /api/embed response shape
  if (data.embeddings && Array.isArray(data.embeddings) && data.embeddings.length > 0) {
    // Even for single input → returns array of arrays → take first
    return data.embeddings[0];
  }

  // Fallback: older /api/embeddings style sometimes used { embedding: number[] }
  if (data.embedding && Array.isArray(data.embedding)) {
    return data.embedding;
  }

  console.dir(data, { depth: null });
  throw new Error('Unexpected embedding response format from Ollama');
}

// ────────────────────────────────────────────────
async function ingest() {
  const files = glob.sync('knowledge/**/*.txt');

  console.log(`Found ${files.length} files to ingest`);

  for (const file of files) {
    try {
      const content = fs.readFileSync(file, 'utf8').trim();
      if (!content) {
        console.warn(`Skipping empty file: ${file}`);
        continue;
      }

      const chunks = chunk(content);
      console.log(`  → ${file} → ${chunks.length} chunks`);

      for (let idx = 0; idx < chunks.length; idx++) {
        const c = chunks[idx];

        try {
          const embedding = await embed(c);

          // Optional: tiny delay to be nice to local Ollama (uncomment if needed)
          // await new Promise(r => setTimeout(r, 150));

          const { error } = await supabase.from('documents').insert({
            content: c,
            embedding, // must be vector(768) for nomic-embed-text
            metadata: { source: file, chunk_index: idx },
          });

          if (error) {
            console.error(`Insert failed for chunk ${idx} of ${file}:`, error.message);
            if (error.details || error.hint) {
              console.error('  → details:', error.details, 'hint:', error.hint);
            }
            continue; // keep going with next chunks/files
          }
        } catch (err) {
          console.error(`Embedding failed for chunk ${idx} of ${file}:`, err.message);
        }
      }

      console.log(`Ingested: ${file} (${chunks.length} chunks)`);
    } catch (err) {
      console.error(`Failed to process file ${file}:`, err.message);
    }
  }

  console.log('Ingestion finished.');
}

// ────────────────────────────────────────────────
// Run
ingest().catch((err) => {
  console.error('Ingestion script crashed:', err);
  process.exit(1);
});
