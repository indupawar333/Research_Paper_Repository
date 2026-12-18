import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api';
import { badge } from './Dashboard.jsx';

export default function Admin() {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => Promise.all([api.get('/admin/stats'), api.get('/admin/papers'), api.get('/admin/users')])
    .then(([s, p, u]) => setData({ stats: s.data, papers: p.data, users: u.data }))
    .catch((e) => setError(errorText(e))), []);
  useEffect(() => { load(); }, [load]);

  async function act(request) {
    try { setError(''); await request(); await load(); } catch (e) { setError(errorText(e)); }
  }

  if (!data) return error ? <div className="alert alert-danger">{error}</div> : <p>Loading…</p>;
  const { stats, papers, users } = data;
  const count = (s) => stats.byStatus.find((x) => x._id === s)?.count || 0;
  const table = (title, rows) => (
    <div className="col-md-4" key={title}><h5>{title}</h5><table className="table table-sm bg-white"><tbody>
      {rows.map((r) => <tr key={r._id}><td>{r._id}</td><td className="text-end">{r.count}</td></tr>)}
    </tbody></table></div>
  );

  return (
    <>
      <h2>Admin dashboard</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row g-3 mb-4">
        {[['Users', stats.users], ['Papers', stats.papers], ['Approved', count('approved')], ['Pending', count('pending')], ['Rejected', count('rejected')]].map(([k, v]) => (
          <div className="col-6 col-md" key={k}><div className="catalog p-3"><div className="fs-3">{v}</div>{k}</div></div>
        ))}
      </div>
      <div className="row">{table('By category', stats.byCategory)}{table('By year', stats.byYear)}{table('Top authors', stats.topAuthors)}</div>

      <div className="d-flex justify-content-between align-items-center mt-3">
        <h3>Manage papers</h3>
        <select className="form-select w-auto" aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
        </select>
      </div>
      <div className="table-responsive"><table className="table bg-white align-middle">
        <thead><tr><th>Title</th><th>Uploaded by</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{papers.filter((p) => !filter || p.status === filter).map((p) => (
          <tr key={p._id}>
            <td><Link to={`/papers/${p._id}`}>{p.title}</Link></td><td>{p.uploadedBy?.name}</td>
            <td><span className={`badge ${badge[p.status]}`}>{p.status}</span></td>
            <td className="text-nowrap">
              <button className="btn btn-sm btn-success me-1" disabled={p.status === 'approved'} onClick={() => act(() => api.patch(`/admin/papers/${p._id}/status`, { status: 'approved' }))}>Approve</button>
              <button className="btn btn-sm btn-warning me-1" disabled={p.status === 'rejected'} onClick={() => act(() => api.patch(`/admin/papers/${p._id}/status`, { status: 'rejected' }))}>Reject</button>
              <Link className="btn btn-sm btn-outline-secondary me-1" to={`/edit/${p._id}`}>Edit</Link>
              <button className="btn btn-sm btn-outline-danger" onClick={() => window.confirm('Delete this paper?') && act(() => api.delete(`/papers/${p._id}`))}>Delete</button>
            </td>
          </tr>
        ))}</tbody>
      </table></div>

      <h3>Registered users</h3>
      <div className="table-responsive"><table className="table bg-white">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
        <tbody>{users.map((u) => <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{new Date(u.createdAt).toLocaleDateString()}</td></tr>)}</tbody>
      </table></div>
    </>
  );
}
