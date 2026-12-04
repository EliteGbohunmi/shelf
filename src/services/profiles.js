import { supabase } from '../lib/supabase';

export async function getProfileByUsername(username) {
  const { data, error } = await supabase.from('profiles').select('*')
    .eq('username', username).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getPublicIdeas(userId) {
  const { data } = await supabase.from('ideas').select('*')
    .eq('user_id', userId).eq('is_public', true)
    .order('created_at', { ascending: false }).limit(20);
  return data || [];
}

export async function getPublicNotes(userId) {
  const { data } = await supabase.from('reading_notes')
    .select('*, user_book:user_books(*, book:books(*))')
    .eq('user_id', userId).eq('is_public', true)
    .order('created_at', { ascending: false }).limit(20);
  return data || [];
}

export async function getPublicLibrary(userId) {
  const { data } = await supabase.from('user_books')
    .select('*, book:books(*)')
    .eq('user_id', userId).order('created_at', { ascending: false }).limit(40);
  return data || [];
}
