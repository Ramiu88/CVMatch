import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import LangSwitch from './LangSwitch';
import Logo from './Logo';

export default function Layout() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = [
    { to: '/', label: t('nav.dashboard'), end: true },
    { to: '/cvs', label: t('nav.cvs') },
    { to: '/postes', label: t('nav.postes') },
    ...(user.role === 'ADMIN' ? [{ to: '/admin', label: t('nav.admin') }] : []),
  ];

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div className="topbar-inner">
          <NavLink to="/" className="brand" onClick={() => setOpen(false)}>
            <Logo />
          </NavLink>
          <button className="menu-toggle" aria-label="Menu" onClick={() => setOpen((o) => !o)}>
            ☰
          </button>
          <nav className={`nav ${open ? 'open' : ''}`} onClick={() => setOpen(false)}>
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className="nav-link">
                {l.label}
              </NavLink>
            ))}
            <span className="nav-spacer" />
            <LangSwitch />
            <NavLink to="/account" className="nav-link nav-user" title={t('nav.account')}>
              <span className="avatar">{user.nom?.[0]?.toUpperCase()}</span>
              <span className="nav-user-name">{user.nom}</span>
            </NavLink>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              {t('nav.logout')}
            </button>
          </nav>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
