import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Login() {
  const { signIn } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try { await signIn(email, password); nav('/home'); }
    catch (err) { toast(err.message, 'err'); }
    finally { setBusy(false); }
  }

  return (
    <div className="container" style={{maxWidth:420, paddingTop:'8vh'}}>
      <h1>Welcome back.</h1>
      <p className="muted" style={{marginTop:'0.4rem', marginBottom:'1.5rem'}}>Sign in to your shelf.</p>
      <form className="stack" onSubmit={submit}>
        <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={6} />
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="small muted" style={{marginTop:'1rem'}}>
        No account? <Link to="/signup">Create one</Link>
      </p>
    </div>
  );
}
