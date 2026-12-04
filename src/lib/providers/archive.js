// src/lib/providers/archive.js

export async function findArchiveBook(title, author, isbn) {
  if (!title) return null;

  const cleanTitle = title.replace(/[^a-zA-Z0-9 ]/g, '');
  const cleanAuthor = author ? author.replace(/[^a-zA-Z0-9 ]/g, '') : '';
  
  // Try ISBN first if we have it, otherwise title/author
  let query = '';
  if (isbn) {
    query = `isbn:(${isbn})`;
  } else {
    query = `title:("${cleanTitle}") ${cleanAuthor ? `AND creator:("${cleanAuthor}")` : ''}`;
  }

  const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(query)}&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=access-restricted-item&rows=3&output=json`;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    
    const docs = data.response?.docs || [];
    if (docs.length === 0) return null;

    // Prefer non-restricted items (fully readable)
    const unrestricted = docs.find(d => d['access-restricted-item'] !== 'true');
    const match = unrestricted || docs[0];

    return {
      identifier: match.identifier,
      isRestricted: match['access-restricted-item'] === 'true',
      embedUrl: `https://archive.org/embed/${match.identifier}`,
    };
  } catch (err) {
    return null;
  }
}
