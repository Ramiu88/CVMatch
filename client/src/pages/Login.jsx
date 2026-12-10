import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import AuthShell from './AuthShell';

export default function Login() {
  const { login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', motDePasse: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <h2>{t('auth.login')}</h2>
      <form onSubmit={submit} className="stack">
        <label className="field">
          <span>{t('auth.email')}</span>
          <input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className="field">
          <span>{t('auth.password')}</span>
          <input type="password" required autoComplete="current-password" value={form.motDePasse} onChange={(e) => setForm({ ...form, motDePasse: e.target.value })} />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={busy}>{t('auth.submitLogin')}</button>
      </form>
      <p className="muted center">
        {t('auth.noAccount')} <Link to="/register">{t('auth.register')}</Link>
      </p>
      <div className="demo-box">
        <strong>{t('auth.demo')}</strong>
        <button type="button" className="linklike" onClick={() => setForm({ email: 'demo@cvmatch.ma', motDePasse: 'demo123' })}>demo@cvmatch.ma / demo123</button>
        <button type="button" className="linklike" onClick={() => setForm({ email: 'admin@cvmatch.ma', motDePasse: 'admin123' })}>admin@cvmatch.ma / admin123</button>
      </div>
    </AuthShell>
  );
}
