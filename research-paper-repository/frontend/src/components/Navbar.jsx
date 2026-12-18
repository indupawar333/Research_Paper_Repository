import { Link, NavLink, useNavigate } from 'react-router-dom';

export default function Navbar({ user, logout }) {
  const navigate = useNavigate();
  const links = [['/browse', 'Browse']];
  if (user) links.push(['/dashboard', 'My papers'], ['/upload', 'Upload'], ['/bookmarks', 'Bookmarks'], ['/profile', 'Profile']);
  if (user?.role === 'admin') links.push(['/admin', 'Admin']);
  return (
    <nav className="topbar py-3">
      <div className="container d-flex flex-wrap gap-3 align-items-center">
        <Link to="/" className="brand fs-5 me-auto">Research Repository</Link>
        {links.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
        {user ? (
          <button className="btn btn-sm btn-outline-light" onClick={() => { logout(); navigate('/'); }}>Log out</button>
        ) : (
          <><NavLink to="/login">Log in</NavLink><NavLink to="/register">Register</NavLink></>
        )}
      </div>
    </nav>
  );
}
