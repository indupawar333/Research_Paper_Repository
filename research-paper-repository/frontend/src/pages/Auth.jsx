import { useState } from 'react';
import api, { errorText } from '../api';

function AuthForm({ register, onAuth }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bind = (name) => ({ name, id: name, required: true, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post(`/auth/${register ? 'register' : 'login'}`, form);
      onAuth(data);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="catalog p-4 mx-auto" style={{ maxWidth: 440 }}>
      <h2>{register ? 'Create an account' : 'Log in'}</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {register && <><label htmlFor="name">Name</label><input className="form-control mb-3" {...bind('name')} /></>}
      <label htmlFor="email">Email</label>
      <input type="email" className="form-control mb-3" {...bind('email')} />
      <label htmlFor="password">Password</label>
      <input type="password" minLength={register ? 8 : undefined} className="form-control mb-3" {...bind('password')} />
      {register && <><label htmlFor="role">I am a</label>
        <select className="form-select mb-3" {...bind('role')}><option value="student">Student</option><option value="researcher">Researcher or faculty</option></select></>}
      <button className="btn btn-primary w-100" disabled={busy}>{register ? 'Register' : 'Log in'}</button>
    </form>
  );
}

export const Login = (props) => <AuthForm key="login" {...props} />;
export const Register = (props) => <AuthForm key="register" register {...props} />;
