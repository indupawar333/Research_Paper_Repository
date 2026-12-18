import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import api from './api';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import { Login, Register } from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Upload from './pages/Upload.jsx';
import Browse from './pages/Browse.jsx';
import Details from './pages/Details.jsx';
import Bookmarks from './pages/Bookmarks.jsx';
import Admin from './pages/Admin.jsx';
import Profile from './pages/Profile.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!localStorage.getItem('token'));

  useEffect(() => {
    if (ready) return;
    api.get('/auth/me').then((r) => setUser(r.data))
      .catch((e) => e.response?.status === 401 && localStorage.removeItem('token'))
      .finally(() => setReady(true));
  }, [ready]);

  const login = (data) => { localStorage.setItem('token', data.token); setUser(data.user); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  const guard = (page) => (user ? page : <Navigate to="/login" replace />);

  if (!ready) return <p className="p-4">Loading…</p>;
  return (
    <>
      <Navbar user={user} logout={logout} />
      <main className="container py-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/papers/:id" element={<Details user={user} />} />
          <Route
  path="/login"
  element={
    user ? (
      <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
    ) : (
      <Login onAuth={login} />
    )
  }
/>

<Route
  path="/register"
  element={
    user ? (
      <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
    ) : (
      <Register onAuth={login} />
    )
  }
/>
          <Route
  path="/dashboard"
  element={
    !user ? (
      <Navigate to="/login" replace />
    ) : user.role === 'admin' ? (
      <Navigate to="/admin" replace />
    ) : (
      <Dashboard />
    )
  }
/>
          <Route path="/upload" element={guard(<Upload />)} />
          <Route path="/edit/:id" element={guard(<Upload />)} />
          <Route path="/bookmarks" element={guard(<Bookmarks />)} />
          <Route path="/profile" element={guard(<Profile user={user} />)} />
          <Route path="/admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/" replace />} />
          <Route path="*" element={<h2>Page not found</h2>} />
        </Routes>
      </main>
    </>
  );
}
