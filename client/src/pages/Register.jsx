import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import AuthShell from './AuthShell';

export default function Register() {
  const { register } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nom: '', email: '', motDePasse: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <h2>{t('auth.register')}</h2>
      <form onSubmit={submit} className="stack">
        <label className="field">
          <span>{t('auth.name')}</span>
          <input required autoComplete="name" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
        </label>
        <label className="field">
          <span>{t('auth.email')}</span>
          <input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className="field">
          <span>{t('auth.password')}</span>
          <input type="password" required minLength={6} autoComplete="new-password" value={form.motDePasse} onChange={(e) => setForm({ ...form, motDePasse: e.target.value })} />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={busy}>{t('auth.submitRegister')}</button>
      </form>
      <p className="muted center">
        {t('auth.hasAccount')} <Link to="/login">{t('auth.login')}</Link>
      </p>
    </AuthShell>
  );
}
