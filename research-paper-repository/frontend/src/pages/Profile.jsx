export default function Profile({ user }) {
  return (
    <div className="catalog p-4 mx-auto" style={{ maxWidth: 480 }}>
      <h2>{user.name}</h2>
      <p className="mb-1">Email: {user.email}</p>
      <p className="mb-1">Role: {user.role}</p>
      <p className="mb-0">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
    </div>
  );
}
