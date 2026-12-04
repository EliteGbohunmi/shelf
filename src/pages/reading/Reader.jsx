import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ePub from 'epubjs';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { updateStatus } from '../../services/library';
import { createNote } from '../../services/notes';
import { useToast } from '../../context/ToastContext';

export default function Reader() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();
  const [ub, setUb] = useState(null);
  const [showNote, setShowNote] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteType, setNoteType] = useState('note');
  const [theme, setTheme] = useState('light');
  const [rendition, setRendition] = useState(null);
  const [loadingEpub, setLoadingEpub] = useState(false);
  const viewerRef = useRef(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('user_books')
        .select('*, book:books(*)').eq('id', id).eq('user_id', user.id).maybeSingle();
      if (data) setUb(data);
      else { toast('Not found', 'err'); nav('/library'); }
    })();
  }, [id]);

  useEffect(() => {
    if (!ub || !ub.book?.gutenberg_epub_url || !viewerRef.current) return;
    let cancelled = false;
    (async () => {
      setLoadingEpub(true);
      try {
        const book = ePub(ub.book.gutenberg_epub_url);
        if (cancelled) return;
        viewerRef.current.innerHTML = '';
        const r = book.renderTo(viewerRef.current, {
          width: '100%', height: '100%', flow: 'paginated',
        });
        await r.display();
        if (!cancelled) setRendition(r);
      } catch (err) {
        toast('Failed to load EPUB: ' + err.message, 'err');
      } finally { setLoadingEpub(false); }
    })();
    return () => { cancelled = true; };
  }, [ub?.id, ub?.book?.gutenberg_epub_url]);

  useEffect(() => {
    if (!rendition) return;
    rendition.themes.register('light', { body: { background: '#fff', color: '#1a1a1a' } });
    rendition.themes.register('sepia', { body: { background: '#f5f0e6', color: '#4a4a4a' } });
    rendition.themes.register('dark', { body: { background: '#1a1a1a', color: '#e8e1d2' } });
    rendition.themes.select(theme);
  }, [rendition, theme]);

  async function finish() {
    try { await updateStatus(id, 'finished'); toast('Finished'); nav('/library'); }
    catch (err) { toast(err.message, 'err'); }
  }

  async function saveNote() {
    if (!noteText.trim()) return;
    try {
      await createNote(user.id, { user_book_id: id, note_type: noteType, content: noteText });
      setNoteText(''); setShowNote(false); toast('Note saved');
    } catch (err) { toast(err.message, 'err'); }
  }

  if (!ub) return <div className="spinner" />;

  const book = ub.book;
  const archiveUrl = book.archive_identifier ? `https://archive.org/embed/${book.archive_identifier}` : null;
  const hasGooglePreview = book.provider === 'google' && book.embeddable && book.viewability !== 'NONE' && book.viewability !== 'UNKNOWN';
  const googleUrl = hasGooglePreview ? `https://books.google.com/books?id=${book.external_id}&output=embed&pg=1` : null;
  const isGutenberg = !!book.gutenberg_epub_url;

  const mode = archiveUrl ? 'archive' : isGutenberg ? 'epub' : googleUrl ? 'google' : 'none';

  return (
    <div style={{minHeight:'100vh', display:'flex', flexDirection:'column', background:'#fafaf7'}}>
      <header style={{padding:'0.8rem 1.2rem', borderBottom:'1px solid var(--line)', background:'#fff', display:'flex', alignItems:'center', gap:'0.6rem'}}>
        <Link to="/library" className="btn btn-sm btn-ghost">← Exit</Link>
        <div style={{flex:1, minWidth:0}}>
          <div style={{fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{book.title}</div>
          <div className="small muted" style={{overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
            {mode === 'archive' && 'Internet Archive'}
            {mode === 'epub' && 'Project Gutenberg'}
            {mode === 'google' && 'Google Books preview'}
            {mode === 'none' && 'Unavailable'}
          </div>
        </div>
        <button className="btn btn-sm btn-ghost" onClick={()=>setShowNote(!showNote)}>✎ Note</button>
        <button className="btn btn-sm btn-gold" onClick={finish}>Mark finished</button>
      </header>

      {mode === 'epub' && rendition && (
        <div style={{padding:'0.5rem 1rem', borderBottom:'1px solid var(--line)', display:'flex', gap:'0.5rem', background:'#fff'}}>
          {['light','sepia','dark'].map(t => (
            <button key={t} className={`btn btn-sm ${theme===t?'btn-primary':'btn-ghost'}`} onClick={()=>setTheme(t)}>{t}</button>
          ))}
          <button className="btn btn-sm btn-ghost" onClick={() => rendition.prev()}>Prev</button>
          <button className="btn btn-sm btn-ghost" onClick={() => rendition.next()}>Next</button>
        </div>
      )}

      {showNote && (
        <div className="container" style={{paddingTop:'1rem', paddingBottom:'1rem', background:'#fff', borderBottom:'1px solid var(--line)'}}>
          <div className="row wrap" style={{gap:'0.5rem', marginBottom:'0.5rem'}}>
            {['note','quote','reflection','afterthought'].map(t => (
              <button key={t} className={`btn btn-sm ${noteType===t?'btn-primary':'btn-ghost'}`} onClick={()=>setNoteType(t)}>{t}</button>
            ))}
          </div>
          <textarea value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder="Capture this moment…" />
          <div className="row" style={{marginTop:'0.5rem', gap:'0.4rem'}}>
            <button className="btn btn-primary btn-sm" onClick={saveNote}>Save</button>
            <button className="btn btn-ghost btn-sm" onClick={()=>setShowNote(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{flex:1, padding:'1rem', display:'flex', justifyContent:'center'}}>
        {mode === 'archive' && (
          <iframe title={book.title} src={archiveUrl}
            style={{width:'100%', height:'calc(100vh - 140px)', border:'1px solid var(--line)', borderRadius:8, background:'#fff'}}
            allow="fullscreen" />
        )}
        {mode === 'google' && (
          <iframe title={book.title} src={googleUrl}
            style={{width:'100%', height:'calc(100vh - 140px)', border:'1px solid var(--line)', borderRadius:8, background:'#fff'}}
            allow="fullscreen" />
        )}
        {mode === 'epub' && (
          <>
            {loadingEpub && <div className="spinner" />}
            <div ref={viewerRef}
              style={{width:'100%', maxWidth:800, height:'calc(100vh - 180px)',
                background:'#fff', border:'1px solid var(--line)', borderRadius:8,
                display: loadingEpub ? 'none' : 'block'}} />
          </>
        )}
        {mode === 'none' && (
          <div className="container" style={{maxWidth:560, paddingTop:'4rem', textAlign:'center'}}>
            <h2>We couldn't find a free edition.</h2>
            <p className="muted" style={{marginTop:'0.5rem'}}>
              But you can still read it here! If you have a PDF or EPUB, import it and track your progress, take notes, and write afterthoughts.
            </p>
            <Link to={`/book/${book.provider}/${book.external_id}/import`} className="btn btn-primary" style={{marginTop:'1.2rem'}}>
              How to import your copy
            </Link>
            <p className="small muted" style={{marginTop:'1.5rem'}}>
              You can still capture notes and reflections for this book from here.
            </p>
            <button className="btn btn-gold" style={{marginTop:'1rem'}} onClick={()=>setShowNote(true)}>Capture a note</button>
          </div>
        )}
      </div>
    </div>
  );
}
