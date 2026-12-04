import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { subscribeToPush } from '../../lib/push';
import { useToast } from '../../context/ToastContext';

export default function Settings() {
  const { profile, user, signOut } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    display_name: profile?.display_name || '',
    bio: profile?.bio || '',
    is_public: profile?.is_public ?? true,
  });

  async function saveProfile() {
    setBusy(true);
    try {
      const { error } = await supabase.from('profiles').update({
        display_name: form.display_name, bio: form.bio, is_public: form.is_public,
      }).eq('id', user.id);
      if (error) throw error;
      toast('Profile saved');
    } catch (err) { toast(err.message, 'err'); }
    finally { setBusy(false); }
  }

  async function enablePush() {
    if (!import.meta.env.VITE_VAPID_PUBLIC_KEY) {
      return toast('VAPID public key not configured. See setup notes.', 'err');
    }
    try {
      await subscribeToPush(user.id);
      toast('Push notifications enabled');
    } catch (err) { toast(err.message, 'err'); }
  }

  return (
    <div className="container">
      <div className="eyebrow">SETTINGS</div>
      <h1 style={{marginTop:'0.4rem'}}>Your account.</h1>

      <div className="stack" style={{marginTop:'1.5rem'}}>
        <section className="card stack">
          <h3>Public profile</h3>
          <input placeholder="Display name" value={form.display_name}
            onChange={e=>setForm({...form, display_name: e.target.value})} />
          <textarea placeholder="A line about your reading" value={form.bio}
            onChange={e=>setForm({...form, bio: e.target.value})} style={{minHeight:80}} />
          <label className="row" style={{gap:'0.5rem'}}>
            <input type="checkbox" checked={form.is_public}
              onChange={e=>setForm({...form, is_public: e.target.checked})}
              style={{width:'auto'}} />
            <span className="small">Make my profile public</span>
          </label>
          <button className="btn btn-primary btn-sm" onClick={saveProfile} disabled={busy}>
            {busy ? 'Saving…' : 'Save profile'}
          </button>
          <div className="small muted">Public URL: /u/{profile?.username}</div>
        </section>

        <section className="card stack">
          <h3>Push notifications</h3>
          <p className="small muted">Enable browser push. Nothing is sent unless you enable it.</p>
          <button className="btn btn-primary btn-sm" onClick={enablePush}>Enable push notifications</button>
        </section>

        <section className="card stack">
          <h3>Account</h3>
          <div className="small muted">{user?.email}</div>
          <button className="btn btn-danger btn-sm" onClick={signOut}>Sign out</button>
        </section>
      </div>
    </div>
  );
}
