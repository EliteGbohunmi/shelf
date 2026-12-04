import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/home', label: 'Today', icon: '◐' },
  { to: '/discover', label: 'Discover', icon: '⌕' },
  { to: '/library', label: 'Library', icon: '▤' },
  { to: '/ideas', label: 'Ideas', icon: '✦' },
  { to: '/journal', label: 'Journal', icon: '✎' },
];

const SIDE_EXTRA = [
  { to: '/insights', label: 'Insights' },
  { to: '/settings', label: 'Settings' },
];

export default function Shell() {
  const { profile, signOut } = useAuth();
  const nav = useNavigate();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">SHELF</div>
        <nav>
          {NAV.map(n => <NavLink key={n.to} to={n.to}>{n.label}</NavLink>)}
          <div style={{height:12}} />
          {SIDE_EXTRA.map(n => <NavLink key={n.to} to={n.to}>{n.label}</NavLink>)}
          {profile && <NavLink to={`/u/${profile.username}`}>My Profile</NavLink>}
        </nav>
        <div className="foot">
          {profile ? <>@{profile.username} · <button onClick={signOut} style={{color:'inherit',textDecoration:'underline'}}>sign out</button></> : null}
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
      <nav className="bottomnav">
        {NAV.map(n => (
          <NavLink key={n.to} to={n.to} end>
            <span className="nav-icon">{n.icon}</span>
            <span>{n.label}</span>
          </NavLink>
        ))}
        <button onClick={() => nav('/settings')} className="nav-icon-btn">
          <span className="nav-icon">⚙</span>
          <span style={{fontSize:'0.7rem'}}>More</span>
        </button>
      </nav>
    </div>
  );
}
