import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { listIdeas, createIdea } from '../../services/ideas';
import { listLibrary } from '../../services/library';
import { useToast } from '../../context/ToastContext';

export default function Ideas() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [ideas, setIdeas] = useState([]);
  const [lib, setLib] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', content: '', tags: '', source_book_id: '' });

  async function refresh() {
    const [i, l] = await Promise.all([listIdeas(user.id), listLibrary(user.id)]);
    setIdeas(i); setLib(l); setLoading(false);
  }
  useEffect(() => { if (user) refresh().catch(e => toast(e.message, 'err')); }, [user?.id]);

  async function submit(e) {
    e.preventDefault();
    try {
      await createIdea(user.id, {
        title: form.title,
        content: form.content,
        tags: form.tags.split(',').map(t=>t.trim()).filter(Boolean),
        source_book_id: form.source_book_id || null,
      });
      setForm({ title: '', content: '', tags: '', source_book_id: '' });
      toast('Idea planted'); refresh();
    } catch (err) { toast(err.message, 'err'); }
  }

  return (
    <div className="container">
      <div className="eyebrow">IDEA GARDEN</div>
      <h1 style={{marginTop:'0.4rem'}}>Ideas worth keeping.</h1>

      <form className="card stack" onSubmit={submit} style={{marginTop:'1.25rem'}}>
        <input placeholder="Give the idea a title…" value={form.title}
          onChange={e=>setForm({...form, title: e.target.value})} required />
        <textarea placeholder="What is the idea? Where did it come from?" value={form.content}
          onChange={e=>setForm({...form, content: e.target.value})} />
        <div className="row wrap" style={{gap:'0.5rem'}}>
          <input placeholder="tags, comma, separated" value={form.tags}
            onChange={e=>setForm({...form, tags: e.target.value})} style={{flex:1, minWidth:180}} />
          <select value={form.source_book_id} onChange={e=>setForm({...form, source_book_id: e.target.value})} style={{maxWidth:240}}>
            <option value="">source book (optional)</option>
            {lib.map(ub => <option key={ub.id} value={ub.book.id}>{ub.book.title}</option>)}
          </select>
          <button className="btn btn-primary">Plant idea</button>
        </div>
      </form>

      {loading ? <div className="spinner" /> : (
        <div className="stack" style={{marginTop:'1.5rem'}}>
          {ideas.length === 0 && (
            <div className="empty"><h3>The garden is empty.</h3><p className="small">Plant your first idea above.</p></div>
          )}
          {ideas.map(i => (
            <Link key={i.id} to={`/ideas/${i.id}`} className="card" style={{color:'inherit', display:'block'}}>
              <div className="row between" style={{alignItems:'baseline'}}>
                <div style={{fontWeight:600, fontFamily:'var(--font-serif)', fontSize:'1.15rem'}}>{i.title}</div>
                <span className="small muted">{new Date(i.created_at).toLocaleDateString()}</span>
              </div>
              {i.content && <p className="small" style={{marginTop:'0.5rem', color:'var(--ink-soft)'}}>{i.content.slice(0,180)}…</p>}
              {i.tags?.length > 0 && (
                <div className="row wrap" style={{marginTop:'0.6rem', gap:'0.3rem'}}>
                  {i.tags.map(t => <span key={t} className="tag">{t}</span>)}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
