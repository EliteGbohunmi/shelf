import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCachedBook } from '../../services/library';
import { useToast } from '../../context/ToastContext';

export default function ImportGuide() {
  const { provider, externalId } = useParams();
  const { toast } = useToast();
  const [book, setBook] = useState(null);
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const b = await getCachedBook(provider, externalId);
        setBook(b);
        
        if (b && !b.archive_identifier) {
          // Search Archive for the direct files
          const q = encodeURIComponent(`title:("${b.title}")`);
          const res = await fetch(`https://archive.org/advancedsearch.php?q=${q}&fl[]=identifier&rows=1&output=json`);
          const data = await res.json();
          
          if (data.response?.docs?.length > 0) {
            const identifier = data.response.docs[0].identifier;
            // Fetch the metadata for that specific item to find the file list
            const metaRes = await fetch(`https://archive.org/metadata/${identifier}`);
            const meta = await metaRes.json();
            
            // Find PDF and EPUB files
            const files = meta.files || [];
            const pdf = files.find(f => f.name.toLowerCase().endsWith('.pdf'));
            const epub = files.find(f => f.name.toLowerCase().endsWith('.epub'));
            
            const links = [];
            if (pdf) links.push({ type: 'PDF', url: `https://archive.org/download/${identifier}/${pdf.name}` });
            if (epub) links.push({ type: 'EPUB', url: `https://archive.org/download/${identifier}/${epub.name}` });
            
            setDownloads(links);
          }
        }
      } catch (err) {
        toast(err.message, 'err');
      } finally {
        setLoading(false);
      }
    })();
  }, [provider, externalId]);

  return (
    <div className="container" style={{maxWidth: 680, paddingTop: '2rem'}}>
      <Link to={`/book/${provider}/${externalId}`} className="small">← Back to book</Link>
      
      <div className="card stack" style={{marginTop: '1.5rem', padding: '2rem'}}>
        <div className="eyebrow">READ OUTSIDE THE BOX</div>
        <h1 style={{fontSize: '2rem'}}>Bring your own copy.</h1>
        <p className="muted">
          We couldn't find a free, embeddable version of <strong>{book?.title || 'this book'}</strong>. 
          But you can still read it here and track your progress.
        </p>

        {loading ? (
          <div className="spinner" />
        ) : downloads.length > 0 ? (
          <div style={{marginTop: '1rem'}}>
            <h3 style={{fontSize: '1.1rem', marginBottom: '0.5rem'}}>Step 1: Download the file</h3>
            <p className="small muted" style={{marginBottom: '0.8rem'}}>We found these files on the Internet Archive:</p>
            <div className="row wrap" style={{gap: '0.5rem'}}>
              {downloads.map(dl => (
                <a key={dl.type} href={dl.url} target="_blank" rel="noopener" className="btn btn-gold btn-sm">
                  ⬇ Download {dl.type}
                </a>
              ))}
            </div>
          </div>
        ) : (
          <div style={{marginTop: '1rem'}}>
            <p className="small" style={{color: 'var(--danger)'}}>
              We couldn't find a direct download link for this book. You will need to find the file elsewhere (e.g., Google, a library).
            </p>
          </div>
        )}

        <div style={{background: 'var(--paper-2)', padding: '1rem', borderRadius: '8px', marginTop: '1.5rem'}}>
          <h3 style={{fontSize: '1rem'}}>Step 2: Import it into SHELF</h3>
          <p className="small" style={{marginTop: '0.5rem'}}>
            Once it is downloaded to your phone, click the button below. Select the file, and it will open directly inside SHELF.
          </p>
        </div>

        <div className="row" style={{marginTop: '1rem', gap: '0.5rem'}}>
          <Link to="/reading/local" className="btn btn-primary">Open Import Reader</Link>
        </div>
      </div>
    </div>
  );
}
