import { useEffect, useState } from 'react';
import { admin } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n';
import ConfirmButton from '../../components/ConfirmButton';

export default function Users() {
  const { t, fmtDate } = useI18n();
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const reload = () => admin.users().then(setUsers);
  useEffect(() => { reload(); }, []);
  const act = async (fn) => {
    setError('');
    try { await fn(); reload(); } catch (e) { setError(e.message); }
  };

  return (
    <section className="card">
      {error && <p className="error">{error}</p>}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>{t('auth.name')}</th><th>{t('auth.email')}</th><th>{t('admin.role')}</th><th>Date</th><th /></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.nom}</td>
                <td>{u.email}</td>
                <td>
                  <select value={u.role} disabled={u._id === me._id} onChange={(e) => act(() => admin.setRole(u._id, e.target.value))}>
                    <option value="CANDIDAT">CANDIDAT</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
                <td className="muted small">{u.createdAt ? fmtDate(u.createdAt) : '—'}</td>
                <td className="right">
                  {u._id !== me._id && <ConfirmButton onConfirm={() => act(() => admin.deleteUser(u._id))}>{t('common.delete')}</ConfirmButton>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
