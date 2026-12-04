import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Signup() {
  const { signUp } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try { await signUp(email, password, name); toast('Account created. Signing you in…'); nav('/home'); }
    catch (err) { toast(err.message, 'err'); }
    finally { setBusy(false); }
  }

  return (
    <div className="container" style={{maxWidth:420, paddingTop:'8vh'}}>
      <div className="eyebrow">BEGIN</div>
      <h1 style={{marginTop:'0.5rem'}}>Build your shelf.</h1>
      <p className="muted" style={{marginTop:'0.4rem', marginBottom:'1.5rem'}}>Free. Your ideas stay private by default.</p>
      <form className="stack" onSubmit={submit}>
        <input placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} />
        <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input type="password" placeholder="Password (min 6)" value={password} onChange={e=>setPassword(e.target.value)} required minLength={6} />
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create shelf'}</button>
      </form>
      <p className="small muted" style={{marginTop:'1rem'}}>
        Already have one? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
}
