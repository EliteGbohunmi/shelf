import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { listNotes, createNote, deleteNote } from '../../services/notes';
import { listLibrary } from '../../services/library';
import { useToast } from '../../context/ToastContext';

export default function Journal() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [params] = useSearchParams();
  const initialUb = params.get('ub') || '';
  const initialType = params.get('type') || 'note';

  const [notes, setNotes] = useState([]);
  const [lib, setLib] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ user_book_id: initialUb, note_type: initialType, content: '', page_number: '' });

  async function refresh() {
    const [n, l] = await Promise.all([listNotes(user.id), listLibrary(user.id)]);
    setNotes(n); setLib(l); setLoading(false);
  }
  useEffect(() => { if (user) refresh().catch(e => toast(e.message, 'err')); }, [user?.id]);

  async function submit(e) {
    e.preventDefault();
    if (!form.user_book_id) return toast('Pick a book', 'err');
    try {
      await createNote(user.id, {
        user_book_id: form.user_book_id, note_type: form.note_type,
        content: form.content, page_number: form.page_number ? +form.page_number : null,
      });
      setForm({ ...form, content: '', page_number: '' });
      toast('Saved'); refresh();
    } catch (err) { toast(err.message, 'err'); }
  }

  async function del(n) {
    if (!confirm('Delete this note?')) return;
    try { await deleteNote(n.id); refresh(); }
    catch (err) { toast(err.message, 'err'); }
  }

  const placeholders = {
    note: 'A thought while reading…',
    quote: '"A passage worth keeping…"',
    reflection: 'What does this mean to me?',
    afterthought: 'What challenged my thinking? What will I remember?',
  };

  return (
    <div className="container">
      <div className="eyebrow">JOURNAL</div>
      <h1 style={{marginTop:'0.4rem'}}>What you noticed.</h1>

      <form className="card stack" onSubmit={submit} style={{marginTop:'1.25rem'}}>
        <div className="row wrap" style={{gap:'0.5rem'}}>
          <select value={form.user_book_id} onChange={e=>setForm({...form, user_book_id: e.target.value})}>
            <option value="">— pick a book —</option>
            {lib.map(ub => <option key={ub.id} value={ub.id}>{ub.book.title}</option>)}
          </select>
          <select value={form.note_type} onChange={e=>setForm({...form, note_type: e.target.value})}>
            <option value="note">Note</option>
            <option value="quote">Quote</option>
            <option value="reflection">Reflection</option>
            <option value="afterthought">Afterthought</option>
          </select>
        </div>
        <textarea placeholder={placeholders[form.note_type]} value={form.content}
          onChange={e=>setForm({...form, content: e.target.value})} required />
        <div className="row" style={{gap:'0.5rem'}}>
          <input type="number" placeholder="page (optional)" value={form.page_number}
            onChange={e=>setForm({...form, page_number: e.target.value})} style={{maxWidth:160}} />
          <button className="btn btn-primary">Save {form.note_type}</button>
        </div>
      </form>

      {loading ? <div className="spinner" /> : (
        <div className="stack" style={{marginTop:'1.5rem'}}>
          {notes.length === 0 && (
            <div className="empty"><h3>No entries yet.</h3><p className="small">Your first note is one thought away.</p></div>
          )}
          {notes.map(n => (
            <div key={n.id} className="card">
              <div className="between row" style={{alignItems:'baseline'}}>
                <div className="row" style={{gap:'0.5rem'}}>
                  <span className="tag">{n.note_type}</span>
                  <span className="small muted">{n.user_book?.book?.title}</span>
                  {n.page_number && <span className="small muted">p. {n.page_number}</span>}
                </div>
                <button className="btn btn-sm btn-danger" onClick={()=>del(n)}>Delete</button>
              </div>
              <p style={{marginTop:'0.6rem', whiteSpace:'pre-wrap', fontFamily: n.note_type === 'quote' ? 'var(--font-serif)' : 'inherit', fontStyle: n.note_type === 'quote' ? 'italic' : 'normal'}}>
                {n.content}
              </p>
              <div className="small muted" style={{marginTop:'0.5rem'}}>{new Date(n.created_at).toLocaleDateString()}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
