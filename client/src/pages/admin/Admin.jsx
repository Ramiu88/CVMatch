import { NavLink, Route, Routes } from 'react-router-dom';
import { useI18n } from '../../i18n';
import Overview from './Overview';
import Skills from './Skills';
import Users from './Users';
import Templates from './Templates';

export default function Admin() {
  const { t } = useI18n();
  return (
    <div className="stack-lg">
      <h1>{t('admin.title')}</h1>
      <nav className="tabs">
        <NavLink end to="/admin">{t('admin.overview')}</NavLink>
        <NavLink to="/admin/competences">{t('admin.skills')}</NavLink>
        <NavLink to="/admin/users">{t('admin.users')}</NavLink>
        <NavLink to="/admin/modeles">{t('admin.templates')}</NavLink>
      </nav>
      <Routes>
        <Route index element={<Overview />} />
        <Route path="competences" element={<Skills />} />
        <Route path="users" element={<Users />} />
        <Route path="modeles" element={<Templates />} />
      </Routes>
    </div>
  );
}
