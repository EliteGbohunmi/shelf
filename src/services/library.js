import { supabase } from '../lib/supabase';

export async function addBookToLibrary(userId, book) {
  // Ensure book cached
  const { data: bookId, error: e1 } = await supabase.rpc('upsert_book', {
    p_provider: book.provider,
    p_external_id: book.external_id,
    p_title: book.title,
    p_subtitle: book.subtitle,
    p_authors: book.authors,
    p_description: book.description,
    p_cover_url: book.cover_url,
    p_publisher: book.publisher,
    p_published_date: book.published_date,
    p_isbn: book.isbn,
    p_page_count: book.page_count,
    p_categories: book.categories,
    p_language: book.language,
    p_viewability: book.viewability,
    p_embeddable: book.embeddable,
    p_public_domain: book.public_domain,
    p_web_reader_url: book.web_reader_url,
  });
  if (e1) throw e1;

  const { data, error } = await supabase.from('user_books').insert({
    user_id: userId, book_id: bookId, status: 'want'
  }).select('*, book:books(*)').single();
  if (error) {
    if (error.code === '23505') throw new Error('Already in your library');
    throw error;
  }
  return data;
}

export async function listLibrary(userId) {
  const { data, error } = await supabase
    .from('user_books')
    .select('*, book:books(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function updateStatus(userBookId, status) {
  const patch = { status };
  if (status === 'reading') patch.started_at = new Date().toISOString();
  if (status === 'finished') { patch.finished_at = new Date().toISOString(); patch.progress = 100; }
  const { error } = await supabase.from('user_books').update(patch).eq('id', userBookId);
  if (error) throw error;
}

export async function removeFromLibrary(userBookId) {
  const { error } = await supabase.from('user_books').delete().eq('id', userBookId);
  if (error) throw error;
}

export async function getCachedBook(provider, externalId) {
  const { data } = await supabase.from('books').select('*')
    .eq('provider', provider).eq('external_id', externalId).maybeSingle();
  return data;
}

export async function getLibraryEntryForBook(userId, bookId) {
  const { data } = await supabase.from('user_books').select('*')
    .eq('user_id', userId).eq('book_id', bookId).maybeSingle();
  return data;
}
