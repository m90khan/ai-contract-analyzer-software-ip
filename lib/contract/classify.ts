import { embedText } from '../rag/embed';

const labels = [
  'copyright basics',
  'fair use',
  'DMCA',
  'open source license',
  'patent issues',
  'license grants',
  'contributor agreements',
  'infringement risks',
  'termination / revocation',
  'compliance & reporting',
];

// Precompute label embeddings once
let labelEmbeddingsCache: number[][] | null = null;

export async function classifySection(section: string) {
  const sectionEmbedding = await embedText(section);

  if (!labelEmbeddingsCache) {
    labelEmbeddingsCache = await Promise.all(labels.map((l) => embedText(l)));
  }

  let bestScore = -1;
  let bestLabel = 'general';

  labelEmbeddingsCache.forEach((embedding, i) => {
    const score = cosineSimilarity(sectionEmbedding, embedding);
    if (score > bestScore) {
      bestScore = score;
      bestLabel = labels[i];
    }
  });

  return bestLabel;
}

// Cosine similarity helper with safety check
function cosineSimilarity(a: number[], b: number[]) {
  const dot = a.reduce((sum, v, i) => sum + v * b[i], 0);
  const normA = Math.sqrt(a.reduce((sum, v) => sum + v * v, 0));
  const normB = Math.sqrt(b.reduce((sum, v) => sum + v * v, 0));

  if (normA === 0 || normB === 0) return 0;

  return dot / (normA * normB);
}
