import { supabase } from '../supabase';

export async function retrieveSimilar(embedding: number[], matchCount = 5) {
  const { data, error } = await supabase.rpc('match_documents', {
    query_embedding: embedding,
    match_count: matchCount,
  });

  if (error) throw error;

  return data;
}
