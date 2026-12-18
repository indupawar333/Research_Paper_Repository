import { Link } from 'react-router-dom';

export default function PaperCard({ paper, children }) {
  return (
    <div className="catalog p-3 h-100">
      <h5><Link to={`/papers/${paper._id}`}>{paper.title}</Link></h5>
      <div>{paper.authors.join(', ')}</div>
      <div className="text-secondary small mb-2">{paper.journal}, {paper.publicationYear}</div>
      <span className="badge text-bg-light border">{paper.category}</span>
      {children}
    </div>
  );
}
