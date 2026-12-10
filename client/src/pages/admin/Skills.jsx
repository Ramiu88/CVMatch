import { useEffect, useMemo, useState } from 'react';
import { admin } from '../../api';
import { useI18n } from '../../i18n';
import { detectSkills } from '../../engine';
import ConfirmButton from '../../components/ConfirmButton';

const toForm = (c) => ({ ...c, variantesFR: c.variantesFR.join(', '), variantesEN: c.variantesEN.join(', ') });
const blank = { libelle: '', categorie: '', variantesFR: '', variantesEN: '' };

function SkillForm({ initial, onSave, onCancel }) {
  const { t } = useI18n();
  const [f, setF] = useState(initial);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try {
      await onSave({ ...f, variantesFR: f.variantesFR.split(','), variantesEN: f.variantesEN.split(',') });
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <form className="skill-form" onSubmit={submit}>
      <input required placeholder={t('admin.label')} value={f.libelle} onChange={(e) => setF({ ...f, libelle: e.target.value })} />
      <input placeholder={t('admin.category')} value={f.categorie} onChange={(e) => setF({ ...f, categorie: e.target.value })} />
      <input placeholder={`${t('admin.variantsFR')} (${t('admin.variantsHint')})`} value={f.variantesFR} onChange={(e) => setF({ ...f, variantesFR: e.target.value })} />
      <input placeholder={`${t('admin.variantsEN')} (${t('admin.variantsHint')})`} value={f.variantesEN} onChange={(e) => setF({ ...f, variantesEN: e.target.value })} />
      <div className="row">
        <button className="btn btn-primary btn-sm">{t('common.save')}</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>{t('common.cancel')}</button>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

export default function Skills() {
  const { t } = useI18n();
  const [skills, setSkills] = useState([]);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // id | 'new' | null
  const [sample, setSample] = useState('');
  const reload = () => admin.competences().then(setSkills);
  useEffect(() => { reload(); }, []);

  const filtered = useMemo(() => {
    const n = q.toLowerCase();
    return skills.filter((s) => !n || [s.libelle, s.categorie, ...s.variantesFR, ...s.variantesEN].some((x) => x.toLowerCase().includes(n)));
  }, [skills, q]);
  const detected = useMemo(() => (sample.trim() ? [...detectSkills(sample, skills).values()] : []), [sample, skills]);

  const save = async (c) => {
    await admin.saveCompetence(c);
    setEditing(null);
    reload();
  };

  return (
    <div className="stack-lg">
      <section className="card">
        <div className="card-head">
          <input className="search" placeholder={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} />
          <span className="muted small">{filtered.length} / {skills.length}</span>
          <button className="btn btn-primary btn-sm" onClick={() => setEditing('new')}>+ {t('admin.newSkill')}</button>
        </div>
        {editing === 'new' && <SkillForm initial={blank} onSave={save} onCancel={() => setEditing(null)} />}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>{t('admin.label')}</th><th>{t('admin.category')}</th><th>{t('admin.variantsFR')}</th><th>{t('admin.variantsEN')}</th><th /></tr>
            </thead>
            <tbody>
              {filtered.map((s) =>
                editing === s._id ? (
                  <tr key={s._id}><td colSpan={5}><SkillForm initial={toForm(s)} onSave={save} onCancel={() => setEditing(null)} /></td></tr>
                ) : (
                  <tr key={s._id}>
                    <td><strong>{s.libelle}</strong></td>
                    <td className="muted small">{s.categorie}</td>
                    <td><div className="chips">{s.variantesFR.map((v) => <span key={v} className="chip chip-sm">{v}</span>)}</div></td>
                    <td><div className="chips">{s.variantesEN.map((v) => <span key={v} className="chip chip-sm">{v}</span>)}</div></td>
                    <td className="right nowrap">
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditing(s._id)}>{t('common.edit')}</button>
                      <ConfirmButton onConfirm={async () => { await admin.deleteCompetence(s._id); reload(); }}>✕</ConfirmButton>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h3>{t('admin.testSkill')}</h3>
        <textarea rows={4} placeholder={t('admin.testPh')} value={sample} onChange={(e) => setSample(e.target.value)} />
        <div className="chips">
          {detected.map((d) => (
            <span key={d.competence._id} className="chip chip-good" title={t('poste.matchedAs', { v: d.matched })}>
              {d.competence.libelle} <small>← {d.matched}</small>
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
