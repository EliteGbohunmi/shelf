import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { listLibrary } from '../../services/library';
import { listIdeas } from '../../services/ideas';

export default function Insights() {
  const { user } = useAuth();
  const [lib, setLib] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [l, i] = await Promise.all([listLibrary(user.id), listIdeas(user.id)]);
      setLib(l); setIdeas(i); setLoading(false);
    })();
  }, [user?.id]);

  if (loading) return <div className="container"><div className="spinner" /></div>;

  const finished = lib.filter(b=>b.status==='finished');
  const reading = lib.filter(b=>b.status==='reading');
  const categoryCounts = {};
  const authorCounts = {};
  lib.forEach(ub => {
    (ub.book.categories||[]).forEach(c => categoryCounts[c] = (categoryCounts[c]||0)+1);
    (ub.book.authors||[]).forEach(a => authorCounts[a] = (authorCounts[a]||0)+1);
  });
  const topCats = Object.entries(categoryCounts).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const topAuthors = Object.entries(authorCounts).sort((a,b)=>b[1]-a[1]).slice(0,6);

  return (
    <div className="container">
      <div className="eyebrow">READING DNA</div>
      <h1 style={{marginTop:'0.4rem'}}>Your reading fingerprint.</h1>
      <p className="small muted" style={{marginTop:'0.3rem'}}>Calculated from your actual library. Never invented.</p>

      <div className="stack" style={{marginTop:'1.5rem'}}>
        <section className="card">
          <h3>The counts</h3>
          <div className="row wrap" style={{marginTop:'0.75rem', gap:'1.5rem'}}>
            <div><div style={{fontFamily:'var(--font-serif)', fontSize:'2rem'}}>{finished.length}</div><div className="small muted">finished</div></div>
            <div><div style={{fontFamily:'var(--font-serif)', fontSize:'2rem'}}>{reading.length}</div><div className="small muted">reading</div></div>
            <div><div style={{fontFamily:'var(--font-serif)', fontSize:'2rem'}}>{lib.length}</div><div className="small muted">in library</div></div>
            <div><div style={{fontFamily:'var(--font-serif)', fontSize:'2rem'}}>{ideas.length}</div><div className="small muted">ideas</div></div>
          </div>
        </section>

        <section className="card">
          <h3>Most explored subjects</h3>
          {topCats.length === 0 ? <p className="small muted" style={{marginTop:'0.6rem'}}>Add books to see your subjects.</p> : (
            <div className="row wrap" style={{marginTop:'0.75rem', gap:'0.4rem'}}>
              {topCats.map(([c, n]) => <span key={c} className="tag">{c} · {n}</span>)}
            </div>
          )}
        </section>

        <section className="card">
          <h3>Authors on your shelf</h3>
          {topAuthors.length === 0 ? <p className="small muted" style={{marginTop:'0.6rem'}}>Add books to see authors.</p> : (
            <div className="row wrap" style={{marginTop:'0.75rem', gap:'0.4rem'}}>
              {topAuthors.map(([a, n]) => <span key={a} className="tag">{a} · {n}</span>)}
            </div>
          )}
        </section>

        <section className="card">
          <h3>Finished</h3>
          {finished.length === 0 ? <p className="small muted" style={{marginTop:'0.6rem'}}>No finished books yet.</p> : (
            <div className="stack" style={{marginTop:'0.6rem'}}>
              {finished.map(ub => (
                <div key={ub.id} className="small">
                  <strong>{ub.book.title}</strong> — {ub.book.authors?.join(', ')}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
