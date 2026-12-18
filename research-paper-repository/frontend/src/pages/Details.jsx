import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { errorText, downloadPdf } from '../api';

export default function Details({ user }) {
  const { id } = useParams();
  const [paper, setPaper] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => { api.get(`/papers/${id}`).then((r) => setPaper(r.data)).catch((e) => setError(errorText(e))); }, [id]);

  async function toggle() {
    if (!user) return navigate('/login');
    try {
      const { data } = await (paper.bookmarked ? api.delete(`/bookmarks/${id}`) : api.post(`/bookmarks/${id}`));
      setPaper({ ...paper, bookmarked: data.bookmarked });
    } catch (e) { setError(errorText(e)); }
  }

  if (!paper) return error ? <div className="alert alert-danger">{error}</div> : <p>Loading…</p>;
  return (
    <article className="catalog p-4">
      {error && <div className="alert alert-danger">{error}</div>}
      <h2>{paper.title}</h2>
      <p className="fs-5">{paper.authors.join(', ')}</p>
      <dl className="row">
        {[['Journal', paper.journal], ['Year', paper.publicationYear], ['Category', paper.category], ['DOI', paper.doi || 'Not given'],
          ['Keywords', paper.keywords.join(', ')], ['Uploaded by', paper.uploadedBy?.name], ['Status', paper.status]].map(([k, v]) => (
          <div className="col-md-6 d-flex gap-2" key={k}><dt>{k}:</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <h5>Abstract</h5>
      <p className="abstract">{paper.abstract}</p>
      <button className="btn btn-primary me-2" onClick={() => downloadPdf(paper).catch(() => setError('The PDF could not be downloaded'))}>Download PDF</button>
      {paper.status === 'approved' && <button className="btn btn-outline-secondary" onClick={toggle}>{paper.bookmarked ? 'Remove bookmark' : 'Bookmark'}</button>}
    </article>
  );
}
