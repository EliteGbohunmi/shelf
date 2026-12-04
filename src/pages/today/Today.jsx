import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { listLibrary } from '../../services/library';
import { listIdeas } from '../../services/ideas';

export default function Today() {
  const { profile, user } = useAuth();
  const [lib, setLib] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([listLibrary(user.id), listIdeas(user.id)])
      .then(([l, i]) => { setLib(l); setIdeas(i); })
      .finally(() => setLoading(false));
  }, [user?.id]);

  return (
    <div className="container">
      <h1>Hello, {profile?.display_name || 'reader'}!</h1>
      
      {loading ? <div className="spinner" /> : (
        <div className="stack">
          <p>You have {lib.length} books.</p>
        </div>
      )}
    </div>
  );
}
