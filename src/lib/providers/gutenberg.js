// src/lib/providers/gutenberg.js

export async function findGutenbergBook(title, author) {
  if (!title) return null;

  const cleanTitle = title.replace(/[^a-zA-Z0-9 ]/g, '').slice(0, 50);
  const query = encodeURIComponent(cleanTitle);

  try {
    const res = await fetch(`https://gutendex.com/books/?search=${query}`);
    if (!res.ok) return null;
    const data = await res.json();
    const books = data.results || [];
    if (books.length === 0) return null;

    // Prefer a result whose author matches, otherwise the first
    let match = books[0];
    if (author) {
      const cleanAuthor = author.toLowerCase().split(' ').pop();
      const authoredMatch = books.find(b =>
        (b.authors || []).some(a => a.name.toLowerCase().includes(cleanAuthor))
      );
      if (authoredMatch) match = authoredMatch;
    }

    // Find the EPUB link
    const epubUrl =
      match.formats['application/epub+zip'] ||
      match.formats['application/epub+zip; charset=utf-8'];

    if (!epubUrl) return null;

    return {
      gutenbergId: String(match.id),
      epubUrl,
      htmlUrl: match.formats['text/html'] || null,
      title: match.title,
      authors: (match.authors || []).map(a => a.name),
    };
  } catch (err) {
    console.warn('Gutenberg lookup failed:', err);
    return null;
  }
}
