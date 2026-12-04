import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ePub from 'epubjs';

export default function LocalReader() {
  const viewerRef = useRef(null);
  const [rendition, setRendition] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [fileName, setFileName] = useState('');

  async function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    setFileName(file.name);
    setRendition(null);
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    setPdfUrl(null);

    if (file.name.toLowerCase().endsWith('.pdf')) {
      setPdfUrl(URL.createObjectURL(file));
    } else if (file.name.toLowerCase().endsWith('.epub')) {
      const arrayBuffer = await file.arrayBuffer();
      const book = ePub(arrayBuffer);
      if (viewerRef.current) viewerRef.current.innerHTML = '';
      const newRendition = book.renderTo(viewerRef.current, { width: '100%', height: '100%' });
      await newRendition.display();
      setRendition(newRendition);
    } else {
      alert('Please select a .pdf or .epub file');
    }
  }

  return (
    <div style={{minHeight:'100vh', display:'flex', flexDirection:'column', background:'#fafaf7'}}>
      <header style={{padding:'0.8rem 1.2rem', borderBottom:'1px solid var(--line)', background:'#fff', display:'flex', alignItems:'center', gap:'0.6rem'}}>
        <Link to="/library" className="btn btn-sm btn-ghost">← Exit</Link>
        <div style={{flex:1, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
          {fileName || 'Open Local Book'}
        </div>
        <input type="file" accept=".epub,.pdf" onChange={handleFile} style={{width:'auto', padding:'4px'}} />
      </header>

      <div style={{flex:1, padding:'1rem', display:'flex', justifyContent:'center'}}>
        {!rendition && !pdfUrl && (
          <div className="container" style={{maxWidth:560, textAlign:'center', paddingTop:'4rem'}}>
            <h2>Read your own book.</h2>
            <p className="muted">Select a PDF or EPUB from your phone's storage.</p>
            <input type="file" accept=".epub,.pdf" onChange={handleFile} style={{marginTop:'1rem', margin:'0 auto', maxWidth:300}} />
          </div>
        )}

        {pdfUrl && (
          <iframe title="PDF Viewer" src={pdfUrl} style={{width:'100%', maxWidth:900, height:'calc(100vh - 120px)', border:'1px solid var(--line)', borderRadius:8, background:'#fff'}} />
        )}

        <div ref={viewerRef} style={{width:'100%', maxWidth:800, height:'calc(100vh - 120px)', background:'#fff', border:'1px solid var(--line)', borderRadius:8, display: (!rendition || pdfUrl) ? 'none' : 'block'}} />
      </div>
    </div>
  );
}
