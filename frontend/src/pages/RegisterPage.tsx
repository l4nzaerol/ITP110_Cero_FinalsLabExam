import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageShell from '../components/PageShell';
import useAuthStore from '../store/useAuthStore';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, loading, error } = useAuthStore();
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await register(form);
      navigate('/dashboard');
    } catch {
      // error message handled above
    }
  };

  return (
    <PageShell>
      <div className="auth-wrapper">
        <div>
          <h1>Join Gilas Pilipinas</h1>
          <p className="subtext">Create your profile and start your basketball training journey.</p>
        </div>
        <div className="auth-panel">
          <form onSubmit={handleSubmit}>
            <label>
              Full name
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>
            <label style={{ marginTop: '1rem' }}>
              Email
              <input type="email" name="email" value={form.email} onChange={handleChange} required />
            </label>
            <label style={{ marginTop: '1rem' }}>
              Password
              <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} />
            </label>
            <button className="primary-btn" type="submit" style={{ marginTop: '1.5rem' }} disabled={loading}>
              {loading ? 'Creating profile…' : 'Register'}
            </button>
          </form>
          {error && (
            <p style={{ color: '#ef4444', marginTop: '1rem' }}>
              {error}
            </p>
          )}
          <p style={{ textAlign: 'center', marginTop: '1rem' }}>
            Already have access? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </PageShell>
  );
};

export default RegisterPage;

