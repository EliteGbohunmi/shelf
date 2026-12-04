import { useState } from 'react';
import { Link } from 'react-router-dom';
import { searchBooks } from '../../lib/googleBooks';
import { useToast } from '../../context/ToastContext';

export default function Discover() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function search(e) {
    e?.preventDefault();
    if (q.trim().length < 2) return;
    setLoading(true);
    try {
      const r = await searchBooks(q);
      setResults(r);
      if (r.length === 0) toast('No results', 'err');
    } catch (err) { toast(err.message, 'err'); }
    finally { setLoading(false); }
  }

  return (
    <div className="container">
      <div className="eyebrow">DISCOVER</div>
      <h1 style={{marginTop:'0.4rem'}}>Find your next read.</h1>
      <form onSubmit={search} className="row" style={{marginTop:'1.2rem', gap:'0.5rem'}}>
        <input placeholder="Search by title, author, or subject…" value={q} onChange={e=>setQ(e.target.value)} />
        <button className="btn btn-primary" disabled={loading}>{loading ? '…' : 'Search'}</button>
      </form>

      {loading && <div className="spinner" />}

      <div className="stack" style={{marginTop:'1.5rem'}}>
        {results.map(b => (
          <Link key={b.external_id} to={`/book/${b.provider}/${b.external_id}`} className="card row" style={{gap:'1rem', padding:'0.9rem', color:'inherit', alignItems:'flex-start'}}>
            {b.cover_url
              ? <img src={b.cover_url} alt="" style={{width:64, height:96, objectFit:'cover', borderRadius:6, flexShrink:0}} />
              : <div className="skeleton" style={{width:64, height:96, flexShrink:0}} />}
            <div style={{flex:1, minWidth:0}}>
              <div style={{fontWeight:600, fontFamily:'var(--font-serif)', fontSize:'1.05rem'}}>{b.title}</div>
              <div className="small muted">{b.authors?.join(', ') || 'Unknown author'} {b.published_date ? `· ${b.published_date}` : ''}</div>
              {b.description && <p className="small" style={{marginTop:'0.4rem', color:'var(--ink-soft)'}}>{b.description.slice(0, 160)}…</p>}
            </div>
          </Link>
        ))}
        {!loading && results.length === 0 && (
          <div className="empty"><h3>Search the catalogue.</h3><p className="small">Try a title, author, or subject. Powered by Google Books.</p></div>
        )}
      </div>
    </div>
  );
}
