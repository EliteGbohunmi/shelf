import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Shell from './components/layout/Shell';
import Landing from './pages/public/Landing';
import Login from './pages/public/Login';
import Signup from './pages/public/Signup';
import Today from './pages/today/Today';
import Discover from './pages/discover/Discover';
import Library from './pages/library/Library';
import BookDetail from './pages/book/BookDetail';
import ImportGuide from './pages/book/ImportGuide';
import Reader from './pages/reading/Reader';
import LocalReader from './pages/reading/LocalReader';
import Journal from './pages/journal/Journal';
import Ideas from './pages/ideas/Ideas';
import IdeaDetail from './pages/ideas/IdeaDetail';
import Insights from './pages/insights/Insights';
import Profile from './pages/profile/Profile';
import Settings from './pages/settings/Settings';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function RedirectIfAuthed({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" />;
  if (user) return <Navigate to="/home" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RedirectIfAuthed><Landing /></RedirectIfAuthed>} />
      <Route path="/login" element={<RedirectIfAuthed><Login /></RedirectIfAuthed>} />
      <Route path="/signup" element={<RedirectIfAuthed><Signup /></RedirectIfAuthed>} />

      {/* Reader routes (distraction-free, no sidebar) */}
      <Route path="/reading/:id" element={<Protected><Reader /></Protected>} />
      <Route path="/reading/local" element={<Protected><LocalReader /></Protected>} />

      {/* Workspace routes with Shell (sidebar + bottom nav) */}
      <Route element={<Protected><Shell /></Protected>}>
        <Route path="/home" element={<Today />} />
        <Route path="/discover" element={<Discover />} />
        <Route path="/library" element={<Library />} />
        <Route path="/book/:provider/:externalId" element={<BookDetail />} />
        <Route path="/book/:provider/:externalId/import" element={<ImportGuide />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/ideas" element={<Ideas />} />
        <Route path="/ideas/:id" element={<IdeaDetail />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/u/:username" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
