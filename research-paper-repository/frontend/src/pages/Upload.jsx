import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errorText, CATEGORIES } from '../api';

const empty = { title: '', abstract: '', authors: '', publicationYear: new Date().getFullYear(), journal: '', doi: '', keywords: '', category: CATEGORIES[0] };

export default function Upload() {
  const { id } = useParams();
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setForm(empty);
    if (!id) return;
    api.get(`/papers/${id}`).then(({ data }) =>
      setForm(Object.fromEntries(Object.keys(empty).map((k) => [k, Array.isArray(data[k]) ? data[k].join(', ') : data[k] ?? '']))))
      .catch((e) => setError(errorText(e)));
  }, [id]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => body.append(k, v));
    if (file) body.append('pdf', file);
    try {
      await (id ? api.put(`/papers/${id}`, body) : api.post('/papers', body));
      navigate('/dashboard');
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  const field = (name, label, props = {}, Tag = 'input') => (
    <div className="mb-3">
      <label htmlFor={name}>{label}</label>
      <Tag id={name} className="form-control" required value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...props} />
    </div>
  );

  return (
    <form onSubmit={submit} className="catalog p-4 col-lg-9 mx-auto">
      <h2>{id ? 'Edit paper' : 'Upload a paper'}</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {field('title', 'Title')}
      {field('abstract', 'Abstract', { rows: 5 }, 'textarea')}
      {field('authors', 'Authors (separate with commas)')}
      {field('publicationYear', 'Publication year', { type: 'number', min: 1900, max: new Date().getFullYear() + 1 })}
      {field('journal', 'Journal name')}
      {field('doi', 'DOI (optional)', { required: false })}
      {field('keywords', 'Keywords (separate with commas)')}
      <label htmlFor="category">Category</label>
      <select id="category" className="form-select mb-3" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <label htmlFor="pdf">PDF file, up to 10 MB{id && ' (leave empty to keep the current file)'}</label>
      <input id="pdf" type="file" accept="application/pdf" className="form-control mb-3" required={!id} onChange={(e) => setFile(e.target.files[0])} />
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Upload paper'}</button>
    </form>
  );
}
