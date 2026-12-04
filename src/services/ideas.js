import { supabase } from '../lib/supabase';

export async function listIdeas(userId) {
  const { data, error } = await supabase.from('ideas').select('*')
    .eq('user_id', userId).order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getIdea(id) {
  const { data, error } = await supabase.from('ideas').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function createIdea(userId, { title, content, tags, source_book_id }) {
  const { data, error } = await supabase.from('ideas').insert({
    user_id: userId, title, content, tags: tags || [], source_book_id: source_book_id || null
  }).select().single();
  if (error) throw error;
  return data;
}

export async function updateIdea(id, patch) {
  const { error } = await supabase.from('ideas')
    .update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) throw error;
}

export async function deleteIdea(id) {
  const { error } = await supabase.from('ideas').delete().eq('id', id);
  if (error) throw error;
}

export async function listConnections(userId) {
  const { data, error } = await supabase.from('idea_connections').select('*').eq('user_id', userId);
  if (error) throw error;
  return data;
}

export async function createConnection(userId, sourceId, targetId, description) {
  const { error } = await supabase.from('idea_connections').insert({
    user_id: userId, source_idea_id: sourceId, target_idea_id: targetId,
    connection_description: description || null
  });
  if (error) throw error;
}
