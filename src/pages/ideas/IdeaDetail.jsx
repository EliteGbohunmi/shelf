import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getIdea, updateIdea, deleteIdea, listIdeas, listConnections, createConnection } from '../../services/ideas';
import { useToast } from '../../context/ToastContext';

export default function IdeaDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();
  const [idea, setIdea] = useState(null);
  const [allIdeas, setAllIdeas] = useState([]);
  const [conns, setConns] = useState([]);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', tags: '' });
  const [linkTo, setLinkTo] = useState('');
  const [desc, setDesc] = useState('');

  async function refresh() {
    const [i, list, c] = await Promise.all([getIdea(id), listIdeas(user.id), listConnections(user.id)]);
    setIdea(i);
    setAllIdeas(list.filter(x => x.id !== id));
    setConns(c.filter(x => x.source_idea_id === id || x.target_idea_id === id));
    if (i) setForm({ title: i.title, content: i.content || '', tags: (i.tags || []).join(', ') });
  }
  useEffect(() => { if (user) refresh().catch(e => toast(e.message, 'err')); }, [id, user?.id]);

  async function save() {
    try {
      await updateIdea(id, {
        title: form.title, content: form.content,
        tags: form.tags.split(',').map(t=>t.trim()).filter(Boolean),
      });
      toast('Saved'); setEdit(false); refresh();
    } catch (err) { toast(err.message, 'err'); }
  }
  async function del() {
    if (!confirm('Delete this idea?')) return;
    try { await deleteIdea(id); nav('/ideas'); }
    catch (err) { toast(err.message, 'err'); }
  }
  async function connect() {
    if (!linkTo) return;
    try {
      await createConnection(user.id, id, linkTo, desc);
      setLinkTo(''); setDesc(''); toast('Connected'); refresh();
    } catch (err) {
      if (err.code === '23505') toast('Already connected', 'err');
      else toast(err.message, 'err');
    }
  }

  if (!idea) return <div className="container"><div className="spinner" /></div>;

  const ideaMap = Object.fromEntries(allIdeas.map(x => [x.id, x]));

  return (
    <div className="container">
      <Link to="/ideas" className="small">← all ideas</Link>
      <div className="between row" style={{marginTop:'1rem', alignItems:'baseline'}}>
        <h1 style={{flex:1}}>{idea.title}</h1>
        <div className="row" style={{gap:'0.4rem'}}>
          <button className="btn btn-sm btn-ghost" onClick={()=>setEdit(!edit)}>{edit ? 'Cancel' : 'Edit'}</button>
          <button className="btn btn-sm btn-danger" onClick={del}>Delete</button>
        </div>
      </div>

      {edit ? (
        <div className="card stack" style={{marginTop:'1rem'}}>
          <input value={form.title} onChange={e=>setForm({...form, title: e.target.value})} />
          <textarea value={form.content} onChange={e=>setForm({...form, content: e.target.value})} />
          <input value={form.tags} onChange={e=>setForm({...form, tags: e.target.value})} placeholder="tags, comma separated" />
          <button className="btn btn-primary" onClick={save}>Save changes</button>
        </div>
      ) : (
        <>
          {idea.content && <p style={{marginTop:'1rem', lineHeight:1.7, whiteSpace:'pre-wrap'}}>{idea.content}</p>}
          {idea.tags?.length > 0 && (
            <div className="row wrap" style={{marginTop:'1rem', gap:'0.3rem'}}>
              {idea.tags.map(t => <span key={t} className="tag">{t}</span>)}
            </div>
          )}
        </>
      )}

      <section style={{marginTop:'2rem'}}>
        <h3>Connections {conns.length > 0 && `(${conns.length})`}</h3>
        <div className="stack" style={{marginTop:'0.6rem'}}>
          {conns.length === 0 && <p className="small muted">No connections yet.</p>}
          {conns.map(c => {
            const other = c.source_idea_id === id ? ideaMap[c.target_idea_id] : ideaMap[c.source_idea_id];
            if (!other) return null;
            return (
              <Link key={c.id} to={`/ideas/${other.id}`} className="card" style={{color:'inherit', display:'block', padding:'0.8rem'}}>
                <div style={{fontWeight:600}}>↔ {other.title}</div>
                {c.connection_description && <div className="small muted" style={{marginTop:'0.3rem'}}>{c.connection_description}</div>}
              </Link>
            );
          })}
        </div>

        {allIdeas.length > 0 && (
          <div className="card stack" style={{marginTop:'1rem'}}>
            <div className="small eyebrow">Connect to another idea</div>
            <select value={linkTo} onChange={e=>setLinkTo(e.target.value)}>
              <option value="">— pick an idea —</option>
              {allIdeas.map(i => <option key={i.id} value={i.id}>{i.title}</option>)}
            </select>
            <input placeholder="Why do these connect? (optional)" value={desc} onChange={e=>setDesc(e.target.value)} />
            <button className="btn btn-primary btn-sm" onClick={connect} disabled={!linkTo}>Connect</button>
          </div>
        )}
      </section>
    </div>
  );
}
