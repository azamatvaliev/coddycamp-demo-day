import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import { Spinner } from './components/ui';
import { Login, Register } from './pages/AuthPages';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Tasks from './pages/Tasks';
import Board from './pages/Board';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import Faq from './pages/Faq';
import Listings from './pages/Listings';
import ForgotPassword from './pages/ForgotPassword';
import Legal from './pages/Legal';
import PublicShell from './components/PublicShell';

// Ochiq sahifa: kirgan bo'lsa — asosiy karkas, aks holda — ochiq karkas
function Public({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="fullscreen"><Spinner /></div>;
  return user ? <Layout>{children}</Layout> : <PublicShell>{children}</PublicShell>;
}

// Himoyalangan marshrutlar: token bo'lmasa /login ga
function Private({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="fullscreen"><Spinner /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

// Sahifa almashganda tepaga qaytish; #hash bo'lsa o'sha blokka
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 50);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <>
    <ScrollManager />
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot" element={<ForgotPassword />} />
      <Route path="/cargo" element={<Public><Listings type="cargo" /></Public>} />
      <Route path="/transport" element={<Public><Listings type="transport" /></Public>} />
      <Route path="/faq" element={<Public><Faq /></Public>} />
      <Route path="/terms" element={<Public><Legal kind="terms" /></Public>} />
      <Route path="/privacy" element={<Public><Legal kind="privacy" /></Public>} />
      <Route element={<Private><Layout /></Private>}>
        <Route index element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectDetail />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="board" element={<Board />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </>
  );
}
