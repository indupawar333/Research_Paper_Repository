import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errorText, CATEGORIES } from '../api';
import PaperCard from '../components/PaperCard.jsx';

export default function Browse() {
  const [params, setParams] = useSearchParams();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const query = params.toString();

  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => {
      api.get(`/papers?${query}`)
        .then((r) => { if (current) { setResult(r.data); setError(''); } })
        .catch((e) => current && setError(errorText(e)));
    }, 300);
    return () => { current = false; clearTimeout(timer); };
  }, [query]);

  function change(name, value) {
    const next = new URLSearchParams(params);
    value ? next.set(name, value) : next.delete(name);
    if (name !== 'page') next.delete('page');
    setParams(next, { replace: true });
  }
  const input = (name, label, type = 'text') => (
    <div className="col-md-3"><input className="form-control" type={type} placeholder={label} aria-label={label} value={params.get(name) || ''} onChange={(e) => change(name, e.target.value)} /></div>
  );
  const select = (name, label, options) => (
    <div className="col-md-3"><select className="form-select" aria-label={label} value={params.get(name) || ''} onChange={(e) => change(name, e.target.value)}>
      <option value="">{label}</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
    </select></div>
  );

  return (
    <>
      <h2>Browse publications</h2>
      <div className="row g-2 mb-3">
        {input('q', 'Search everything')}
        {input('title', 'Title')}
        {input('author', 'Author')}
        {input('keyword', 'Keyword')}
        {input('year', 'Publication year', 'number')}
        {select('category', 'All categories', CATEGORIES.map((c) => [c, c]))}
        {select('sort', 'Newest first', [['year', 'By publication year'], ['title', 'By title']])}
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {result && (
        <>
          <p>{result.total} found</p>
          <div className="row g-3">{result.papers.map((p) => <div className="col-md-4" key={p._id}><PaperCard paper={p} /></div>)}</div>
          {result.pages > 1 && (
            <div className="d-flex gap-3 justify-content-center align-items-center mt-4">
              <button className="btn btn-outline-secondary" disabled={result.page <= 1} onClick={() => change('page', result.page - 1)}>Previous</button>
              Page {result.page} of {result.pages}
              <button className="btn btn-outline-secondary" disabled={result.page >= result.pages} onClick={() => change('page', result.page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
