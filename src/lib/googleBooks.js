// Google Books API service — keyless fallback is fine for MVP.

const BASE = 'https://www.googleapis.com/books/v1/volumes';

export async function searchBooks(query, max = 20) {
  if (!query || query.trim().length < 2) return [];
  const params = new URLSearchParams({ q: query.trim(), maxResults: String(max) });
  const key = import.meta.env.VITE_GOOGLE_BOOKS_KEY;
  if (key) params.set('key', key);
  const res = await fetch(`${BASE}?${params.toString()}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google Books failed: ${res.status} ${text.slice(0,120)}`);
  }
  const data = await res.json();
  return (data.items || []).map(normalizeVolume);
}

export async function getVolume(id) {
  const params = new URLSearchParams();
  const key = import.meta.env.VITE_GOOGLE_BOOKS_KEY;
  if (key) params.set('key', key);
  const qs = params.toString() ? `?${params}` : '';
  const res = await fetch(`${BASE}/${id}${qs}`);
  if (!res.ok) throw new Error(`Google Books failed: ${res.status}`);
  const data = await res.json();
  return normalizeVolume(data);
}

function normalizeVolume(item) {
  const v = item.volumeInfo || {};
  const a = item.accessInfo || {};
  const isbn =
    (v.industryIdentifiers || []).find(x => x.type === 'ISBN_13')?.identifier ||
    (v.industryIdentifiers || []).find(x => x.type === 'ISBN_10')?.identifier ||
    null;
  return {
    provider: 'google',
    external_id: item.id,
    title: v.title || 'Untitled',
    subtitle: v.subtitle || null,
    authors: v.authors || [],
    description: v.description || null,
    cover_url: v.imageLinks?.thumbnail?.replace('http://','https://') || null,
    publisher: v.publisher || null,
    published_date: v.publishedDate || null,
    isbn,
    page_count: v.pageCount || null,
    categories: v.categories || [],
    language: v.language || null,
    viewability: a.viewability || 'NONE',
    embeddable: !!a.embeddable,
    public_domain: !!a.publicDomain,
    web_reader_url: a.webReaderLink || v.previewLink || null,
  };
}
