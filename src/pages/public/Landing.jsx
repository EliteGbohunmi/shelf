import { Link } from 'react-router-dom';
export default function Landing() {
  return (
    <div className="container" style={{maxWidth:760, paddingTop:'12vh'}}>
      <div className="eyebrow">SHELF — READ. THINK. CONNECT.</div>
      <h1 style={{fontSize:'3rem', margin:'1rem 0 1.2rem'}}>Not just what you read.<br/>What you take away.</h1>
      <p className="muted" style={{fontSize:'1.1rem', maxWidth:560}}>
        A personal reading and knowledge environment. Discover books, capture ideas,
        connect thoughts, reflect on what you learn.
      </p>
      <div className="row" style={{marginTop:'2rem'}}>
        <Link to="/signup" className="btn btn-primary">Create your shelf</Link>
        <Link to="/login" className="btn btn-ghost">Sign in</Link>
      </div>
    </div>
  );
}
