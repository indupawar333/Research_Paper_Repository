import { useEffect, useState } from 'react';
import api, { errorText } from '../api';
import PaperCard from '../components/PaperCard.jsx';

export default function Bookmarks() {
  const [papers, setPapers] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/bookmarks').then((r) => setPapers(r.data)).catch((e) => setError(errorText(e))); }, []);

  async function remove(id) {
    try {
      await api.delete(`/bookmarks/${id}`);
      setPapers((list) => list.filter((p) => p._id !== id));
    } catch (e) { setError(errorText(e)); }
  }

  return (
    <>
      <h2>Bookmarks</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {papers?.length === 0 && <p>Nothing saved yet. Open a paper and choose Bookmark.</p>}
      <div className="row g-3">{papers?.map((p) => (
        <div className="col-md-4" key={p._id}><PaperCard paper={p}>
          <button className="btn btn-sm btn-outline-danger d-block mt-3" onClick={() => remove(p._id)}>Remove bookmark</button>
        </PaperCard></div>
      ))}</div>
    </>
  );
}
