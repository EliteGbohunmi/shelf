import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { listLibrary, updateStatus, removeFromLibrary } from '../../services/library';
import { useToast } from '../../context/ToastContext';

const TABS = [
  { k: 'all', label: 'All' },
  { k: 'reading', label: 'Reading' },
  { k: 'want', label: 'Want' },
  { k: 'finished', label: 'Finished' },
  { k: 'abandoned', label: 'Abandoned' },
];

export default function Library() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [lib, setLib] = useState([]);
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);

  async function refresh() {
    try { setLib(await listLibrary(user.id)); }
    catch (err) { toast(err.message, 'err'); }
    finally { setLoading(false); }
  }
  useEffect(() => { if (user) refresh(); }, [user?.id]);

  async function setStatus(ub, status) {
    try { await updateStatus(ub.id, status); await refresh(); toast('Updated'); }
    catch (err) { toast(err.message, 'err'); }
  }
  async function remove(ub) {
    if (!confirm(`Remove "${ub.book.title}" from your library?`)) return;
    try { await removeFromLibrary(ub.id); await refresh(); toast('Removed'); }
    catch (err) { toast(err.message, 'err'); }
  }

  const filtered = tab === 'all' ? lib : lib.filter(x => x.status === tab);

  return (
    <div className="container">
      <div className="row between">
        <div>
          <div className="eyebrow">LIBRARY</div>
          <h1 style={{marginTop:'0.4rem'}}>Your books.</h1>
        </div>
        <div className="row wrap" style={{gap:'0.5rem'}}>
          <Link to="/reading/local" className="btn btn-gold btn-sm">Open PDF/EPUB</Link>
          <Link to="/discover" className="btn btn-primary btn-sm">+ Add</Link>
        </div>
      </div>

      <div className="row wrap" style={{marginTop:'1.2rem', gap:'0.4rem'}}>
        {TABS.map(t => (
          <button key={t.k} onClick={()=>setTab(t.k)}
            className={`btn btn-sm ${tab===t.k ? 'btn-primary' : 'btn-ghost'}`}>
            {t.label} {t.k !== 'all' ? `(${lib.filter(x=>x.status===t.k).length})` : `(${lib.length})`}
          </button>
        ))}
      </div>

      {loading ? <div className="spinner" /> : (
        <div className="stack" style={{marginTop:'1.2rem'}}>
          {filtered.length === 0 ? (
            <div className="empty">
              <h3>Nothing here yet.</h3>
              <p className="small">Search books in <Link to="/discover">Discover</Link> or import a local file.</p>
            </div>
          ) : filtered.map(ub => (
            <div key={ub.id} className="card row" style={{gap:'1rem', alignItems:'flex-start'}}>
              <Link to={`/book/${ub.book.provider}/${ub.book.external_id}`} style={{flexShrink:0}}>
                {ub.book.cover_url
                  ? <img src={ub.book.cover_url} alt="" style={{width:64, height:96, objectFit:'cover', borderRadius:6}} />
                  : <div className="skeleton" style={{width:64, height:96}} />}
              </Link>
              <div style={{flex:1, minWidth:0}}>
                <div style={{fontWeight:600, fontFamily:'var(--font-serif)', fontSize:'1.05rem'}}>{ub.book.title}</div>
                <div className="small muted">{ub.book.authors?.join(', ')}</div>
                <div className="row wrap" style={{marginTop:'0.6rem', gap:'0.4rem'}}>
                  <span className={`badge ${ub.status}`}>{ub.status}</span>
                  {ub.status !== 'reading' && ub.status !== 'finished' && (
                    <button className="btn btn-sm btn-ghost" onClick={()=>setStatus(ub,'reading')}>Start</button>
                  )}
                  {ub.status === 'reading' && (
                    <>
                      <Link className="btn btn-sm btn-primary" to={`/reading/${ub.id}`}>Open</Link>
                      <button className="btn btn-sm btn-ghost" onClick={()=>setStatus(ub,'finished')}>Finish</button>
                    </>
                  )}
                  {ub.status === 'finished' && (
                    <Link className="btn btn-sm btn-gold" to={`/journal?ub=${ub.id}&type=afterthought`}>Afterthought</Link>
                  )}
                  <button className="btn btn-sm btn-danger" onClick={()=>remove(ub)}>Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
