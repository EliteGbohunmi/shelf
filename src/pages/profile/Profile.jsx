import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProfileByUsername, getPublicIdeas, getPublicNotes, getPublicLibrary } from '../../services/profiles';

export default function Profile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [ideas, setIdeas] = useState([]);
  const [notes, setNotes] = useState([]);
  const [lib, setLib] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const p = await getProfileByUsername(username);
        setProfile(p);
        if (p) {
          const [i, n, l] = await Promise.all([
            getPublicIdeas(p.id), getPublicNotes(p.id), getPublicLibrary(p.id)
          ]);
          setIdeas(i); setNotes(n); setLib(l);
        }
      } finally { setLoading(false); }
    })();
  }, [username]);

  if (loading) return <div className="container"><div className="spinner" /></div>;
  if (!profile) return <div className="container"><div className="empty"><h3>Profile not found.</h3></div></div>;
  if (!profile.is_public) return <div className="container"><div className="empty"><h3>This profile is private.</h3></div></div>;

  return (
    <div className="container">
      <div className="eyebrow">READER</div>
      <h1 style={{marginTop:'0.4rem'}}>{profile.display_name || profile.username}</h1>
      <p className="muted">@{profile.username}</p>
      {profile.bio && <p style={{marginTop:'0.8rem', maxWidth:560}}>{profile.bio}</p>}

      <section style={{marginTop:'2rem'}}>
        <h3>Public shelf</h3>
        {lib.length === 0 ? <p className="small muted" style={{marginTop:'0.6rem'}}>Empty.</p> : (
          <div className="row wrap" style={{marginTop:'0.8rem', gap:'0.75rem'}}>
            {lib.map(ub => (
              <Link key={ub.id} to={`/book/${ub.book.provider}/${ub.book.external_id}`} style={{width:96}}>
                {ub.book.cover_url
                  ? <img src={ub.book.cover_url} alt="" style={{width:96, height:140, objectFit:'cover', borderRadius:6, boxShadow:'var(--shadow)'}} />
                  : <div className="skeleton" style={{width:96, height:140}} />}
                <div className="small" style={{marginTop:6, lineHeight:1.3}}>{ub.book.title}</div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section style={{marginTop:'2rem'}}>
        <h3>Shared ideas</h3>
        {ideas.length === 0 ? <p className="small muted" style={{marginTop:'0.6rem'}}>No public ideas.</p> : (
          <div className="stack" style={{marginTop:'0.6rem'}}>
            {ideas.map(i => (
              <div key={i.id} className="card">
                <div style={{fontWeight:600, fontFamily:'var(--font-serif)'}}>{i.title}</div>
                {i.content && <p className="small" style={{marginTop:'0.4rem', color:'var(--ink-soft)'}}>{i.content.slice(0,200)}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      <section style={{marginTop:'2rem'}}>
        <h3>Shared reflections</h3>
        {notes.length === 0 ? <p className="small muted" style={{marginTop:'0.6rem'}}>No public reflections.</p> : (
          <div className="stack" style={{marginTop:'0.6rem'}}>
            {notes.map(n => (
              <div key={n.id} className="card">
                <div className="small muted">{n.user_book?.book?.title} · {n.note_type}</div>
                <p style={{marginTop:'0.4rem', whiteSpace:'pre-wrap'}}>{n.content}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
