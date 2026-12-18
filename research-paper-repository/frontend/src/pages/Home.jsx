import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api, { errorText } from '../api';
import PaperCard from '../components/PaperCard.jsx';

export default function Home() {
  const [q, setQ] = useState('');
  const [papers, setPapers] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    api.get('/papers').then((r) => setPapers(r.data.papers.slice(0, 3))).catch((e) => setError(errorText(e)));
  }, []);
  return (
    <>
      <div className="hero py-5 mb-4">
        <h1>Find and share academic research</h1>
        <p className="abstract">Papers from students, researchers and faculty, reviewed before they are published.</p>
        <form className="d-flex gap-2 col-lg-8" onSubmit={(e) => { e.preventDefault(); navigate(`/browse?q=${encodeURIComponent(q)}`); }}>
          <input className="form-control" placeholder="Title, author or keyword" aria-label="Search papers" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn btn-primary">Search</button>
        </form>
      </div>
      <h3 className="mb-3">Recently added</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row g-3">{papers.map((p) => <div className="col-md-4" key={p._id}><PaperCard paper={p} /></div>)}</div>
      {!error && !papers.length && <p>No approved papers yet. <Link to="/upload">Upload the first one</Link>.</p>}
    </>
  );
}
