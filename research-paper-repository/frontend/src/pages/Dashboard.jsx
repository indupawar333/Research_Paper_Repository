import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api';

export const badge = { approved: 'text-bg-success', pending: 'text-bg-warning', rejected: 'text-bg-danger' };

export default function Dashboard() {
  const [papers, setPapers] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/papers/mine').then((r) => setPapers(r.data)).catch((e) => setError(errorText(e))); }, []);

  async function remove(id) {
    if (!window.confirm('Delete this paper?')) return;
    try {
      await api.delete(`/papers/${id}`);
      setPapers((list) => list.filter((p) => p._id !== id));
    } catch (e) { setError(errorText(e)); }
  }

  return (
    <>
      <h2>My papers</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {papers && (
        <>
          <p>{['approved', 'pending', 'rejected'].map((s) => <span key={s} className={`badge me-2 ${badge[s]}`}>{papers.filter((p) => p.status === s).length} {s}</span>)}</p>
          {!papers.length ? <p><Link to="/upload">Upload your first paper</Link></p> : (
            <div className="table-responsive"><table className="table bg-white align-middle">
              <thead><tr><th>Title</th><th>Year</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{papers.map((p) => (
                <tr key={p._id}>
                  <td><Link to={`/papers/${p._id}`}>{p.title}</Link></td><td>{p.publicationYear}</td>
                  <td><span className={`badge ${badge[p.status]}`}>{p.status}</span></td>
                  <td className="text-nowrap">
                    <Link className="btn btn-sm btn-outline-secondary me-2" to={`/edit/${p._id}`}>Edit</Link>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => remove(p._id)}>Delete</button>
                  </td>
                </tr>
              ))}</tbody>
            </table></div>
          )}
        </>
      )}
    </>
  );
}
