import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageShell from '../components/PageShell';
import useAuthStore from '../store/useAuthStore';
import GoogleAuthButton from '../components/GoogleAuthButton';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, loading, error, user } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await login(form);
    } catch {
      // feedback handled by store error state
    }
  };

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  return (
    <PageShell>
      <div className="auth-wrapper">
        <div>
          <h1>Sign in to Gilas Pilipinas</h1>
          <p className="subtext">Join the team and track your basketball training.</p>
        </div>
        <div className="auth-panel">
          <form onSubmit={handleSubmit}>
            <label>
              Email
              <input type="email" required name="email" value={form.email} onChange={handleChange} />
            </label>
            <label style={{ marginTop: '1rem' }}>
              Password
              <input type="password" required name="password" value={form.password} onChange={handleChange} />
            </label>
            <button className="primary-btn" type="submit" style={{ marginTop: '1.5rem' }} disabled={loading}>
              {loading ? 'Checking credentials…' : 'Login'}
            </button>
          </form>
          {error && (
            <p style={{ color: '#c8102e', marginTop: '1rem', fontWeight: 600, textAlign: 'center' }}>
              {error}
            </p>
          )}
          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <GoogleAuthButton />
          </div>
          <p style={{ textAlign: 'center', marginTop: '1rem' }}>
            Need an account? <Link to="/register">Register</Link>
          </p>
        </div>
      </div>
    </PageShell>
  );
};

export default LoginPage;

