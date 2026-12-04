import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getVolume } from '../../lib/googleBooks';
import { addBookToLibrary, getCachedBook, getLibraryEntryForBook } from '../../services/library';
import { findArchiveBook } from '../../lib/providers/archive';
import { findGutenbergBook } from '../../lib/providers/gutenberg';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function BookDetail() {
  const { provider, externalId } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [book, setBook] = useState(null);
  const [userBook, setUserBook] = useState(null);
  const [busy, setBusy] = useState(false);
  const [vetting, setVetting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        let b = await getCachedBook(provider, externalId);
        if (!b && provider === 'google') b = await getVolume(externalId);
        setBook(b);

        if (b && user) {
          const ub = await getLibraryEntryForBook(user.id, b.id);
          setUserBook(ub);
        }

        // Multi-source vetting: archive → gutenberg → nothing
        if (b && !b.archive_identifier && !b.gutenberg_epub_url) {
          setVetting(true);

          const archive = await findArchiveBook(b.title, b.authors?.[0], b.isbn);
          if (archive) {
            await supabase.from('books').update({
              archive_identifier: archive.identifier
            }).eq('id', b.id);
            setBook(prev => ({ ...prev, archive_identifier: archive.identifier }));
            setVetting(false);
            return;
          }

          const gut = await findGutenbergBook(b.title, b.authors?.[0]);
          if (gut) {
            await supabase.from('books').update({
              gutenberg_id: gut.gutenbergId,
              gutenberg_epub_url: gut.epubUrl,
            }).eq('id', b.id);
            setBook(prev => ({ ...prev, gutenberg_epub_url: gut.epubUrl, gutenberg_id: gut.gutenbergId }));
          }
          setVetting(false);
        }
      } catch (err) { toast(err.message, 'err'); }
    })();
  }, [provider, externalId, user?.id]);

  async function add() {
    setBusy(true);
    try {
      const ub = await addBookToLibrary(user.id, book);
      setUserBook(ub);
      toast('Added to your shelf');
    } catch (err) { toast(err.message, 'err'); }
    finally { setBusy(false); }
  }

  if (!book) return <div className="container"><div className="spinner" /></div>;

  const canReadArchive = !!book.archive_identifier;
  const canReadGutenberg = !!book.gutenberg_epub_url;
  const canReadGoogle = book.embeddable && book.viewability !== 'NONE' && book.viewability !== 'UNKNOWN';
  const isAvailable = canReadArchive || canReadGutenberg || canReadGoogle;

  return (
    <div className="container">
      <Link to="/discover" className="small">← back</Link>
      <div className="row" style={{gap:'1.5rem', marginTop:'1rem', alignItems:'flex-start'}}>
        <div style={{flexShrink:0}}>
          {book.cover_url
            ? <img src={book.cover_url} alt="" style={{width:180, height:270, objectFit:'cover', borderRadius:8, boxShadow:'var(--shadow-lg)'}} />
            : <div className="skeleton" style={{width:180, height:270}} />}
        </div>
        <div style={{flex:1, minWidth:0}}>
          <h1>{book.title}</h1>
          {book.subtitle && <p className="muted" style={{fontFamily:'var(--font-serif)'}}>{book.subtitle}</p>}
          <p className="muted small" style={{marginTop:'0.4rem'}}>
            {book.authors?.join(', ')} {book.publisher && `· ${book.publisher}`}
          </p>

          <div className="row wrap" style={{marginTop:'1rem', gap:'0.5rem'}}>
            {!userBook && <button className="btn btn-primary" onClick={add} disabled={busy}>Add to shelf</button>}
            {userBook && <span className={`badge ${userBook.status}`}>{userBook.status}</span>}

            {userBook && canReadArchive && (
              <Link to={`/reading/${userBook.id}`} className="btn btn-gold">Read (Internet Archive)</Link>
            )}
            {userBook && !canReadArchive && canReadGutenberg && (
              <Link to={`/reading/${userBook.id}`} className="btn btn-gold">Read (Gutenberg)</Link>
            )}
            {userBook && !canReadArchive && !canReadGutenberg && canReadGoogle && (
              <Link to={`/reading/${userBook.id}`} className="btn btn-gold">Read (Google Preview)</Link>
            )}

            {userBook && !isAvailable && (
              <Link to={`/book/${provider}/${externalId}/import`} className="btn btn-gold">Import a copy</Link>
            )}

            {vetting && <span className="small muted">Checking sources…</span>}
          </div>

          {userBook && !isAvailable && !vetting && (
            <p className="small" style={{marginTop:'0.8rem', color:'var(--danger)'}}>
              No free edition found. You can still import your own copy.
            </p>
          )}

          {canReadArchive && <p className="small" style={{marginTop:'0.8rem', color:'var(--success)'}}>✓ Found on Internet Archive.</p>}
          {!canReadArchive && canReadGutenberg && <p className="small" style={{marginTop:'0.8rem', color:'var(--success)'}}>✓ Found on Project Gutenberg.</p>}
        </div>
      </div>

      {book.description && (
        <section style={{marginTop:'2rem'}}>
          <h3>About</h3>
          <p style={{marginTop:'0.5rem', color:'var(--ink-soft)', lineHeight:1.65}}>{book.description.replace(/<[^>]+>/g, '')}</p>
        </section>
      )}
    </div>
  );
}
