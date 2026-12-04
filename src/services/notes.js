import { supabase } from '../lib/supabase';

export async function listNotes(userId) {
  const { data, error } = await supabase.from('reading_notes')
    .select('*, user_book:user_books(*, book:books(*))')
    .eq('user_id', userId).order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function createNote(userId, { user_book_id, note_type, content, page_number }) {
  const { data, error } = await supabase.from('reading_notes').insert({
    user_id: userId, user_book_id, note_type: note_type || 'note',
    content, page_number: page_number || null,
  }).select().single();
  if (error) throw error;
  return data;
}

export async function deleteNote(id) {
  const { error } = await supabase.from('reading_notes').delete().eq('id', id);
  if (error) throw error;
}
