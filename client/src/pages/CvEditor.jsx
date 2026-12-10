import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cvs as cvApi, modeles as modeleApi } from '../api';
import { useI18n } from '../i18n';
import CvPreview from '../components/CvPreview';

const emptyExp = { role: '', company: '', location: '', start: '', end: '', bullets: '' };
const emptyEdu = { degree: '', school: '', start: '', end: '', details: '' };
const emptyProject = { name: '', description: '' };

function Field({ label, hint, textarea, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      {textarea ? <textarea rows={props.rows || 3} {...props} /> : <input {...props} />}
      {hint && <small className="muted">{hint}</small>}
    </label>
  );
}

/** Editable list of repeated items (experiences, education, projects). */
function Repeater({ items, onChange, empty, addLabel, render }) {
  const update = (i, patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="stack">
      {items.map((it, i) => (
        <div className="repeater-item" key={i}>
          <div className="repeater-tools">
            <button type="button" className="icon-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Up">↑</button>
            <button type="button" className="icon-btn" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Down">↓</button>
            <button type="button" className="icon-btn danger" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Remove">✕</button>
          </div>
          {render(it, (patch) => update(i, patch))}
        </div>
      ))}
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange([...items, { ...empty }])}>+ {addLabel}</button>
    </div>
  );
}

export default function CvEditor() {
  const { id } = useParams();
  const { t } = useI18n();
  const [cv, setCv] = useState(null);
  const [modeles, setModeles] = useState([]);
  const [status, setStatus] = useState('saved');
  const [tab, setTab] = useState('edit'); // mobile only: edit | preview
  const timer = useRef();
  const latest = useRef();

  useEffect(() => {
    cvApi.get(id).then(setCv);
    modeleApi.list().then(setModeles);
  }, [id]);

  // Debounced autosave
  const change = (patch) => {
    setCv((prev) => {
      const next = { ...prev, ...patch };
      latest.current = next;
      return next;
    });
    setStatus('saving');
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const { titre, langue, modeleId, sections } = latest.current;
      await cvApi.update(id, { titre, langue, modeleId, sections });
      setStatus('saved');
    }, 600);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!cv) return <p className="muted">{t('common.loading')}</p>;

  const s = cv.sections;
  const setSec = (patch) => change({ sections: { ...s, ...patch } });
  const setPersonal = (patch) => setSec({ personal: { ...s.personal, ...patch } });

  return (
    <div className="editor">
      <div className="editor-toolbar no-print">
        <input className="title-input" value={cv.titre} onChange={(e) => change({ titre: e.target.value })} aria-label={t('cv.title')} />
        <span className={`save-status ${status}`}>{status === 'saving' ? t('common.saving') : `✓ ${t('common.saved')}`}</span>
        <div className="row wrap">
          <select value={cv.langue} onChange={(e) => change({ langue: e.target.value })} aria-label={t('cv.language')}>
            <option value="FR">FR</option>
            <option value="EN">EN</option>
          </select>
          <select value={cv.modeleId} onChange={(e) => change({ modeleId: e.target.value })} aria-label={t('cv.template')}>
            {modeles.map((m) => <option key={m._id} value={m._id}>{m.nom}</option>)}
          </select>
          <Link className="btn btn-sm" to={`/cvs/${id}/ats`}>{t('cv.atsView')}</Link>
          <Link className="btn btn-sm" to={`/cvs/${id}/analyse`}>{t('cv.analyse')}</Link>
          <button className="btn btn-sm btn-primary" title={t('cv.exportHint')} onClick={() => window.print()}>{t('cv.exportPdf')}</button>
        </div>
      </div>

      <div className="editor-tabs no-print">
        <button className={tab === 'edit' ? 'active' : ''} onClick={() => setTab('edit')}>{t('common.edit')}</button>
        <button className={tab === 'preview' ? 'active' : ''} onClick={() => setTab('preview')}>{t('cv.preview')}</button>
      </div>

      <div className={`editor-body show-${tab}`}>
        <form className="editor-form no-print" onSubmit={(e) => e.preventDefault()}>
          <details open className="card">
            <summary>{t('cv.personal')}</summary>
            <div className="grid-2 tight">
              <Field label={t('cv.fullName')} value={s.personal.fullName || ''} onChange={(e) => setPersonal({ fullName: e.target.value })} />
              <Field label={t('cv.jobTitle')} value={s.personal.title || ''} onChange={(e) => setPersonal({ title: e.target.value })} />
              <Field label={t('auth.email')} type="email" value={s.personal.email || ''} onChange={(e) => setPersonal({ email: e.target.value })} />
              <Field label={t('cv.phone')} value={s.personal.phone || ''} onChange={(e) => setPersonal({ phone: e.target.value })} />
              <Field label={t('cv.location')} value={s.personal.location || ''} onChange={(e) => setPersonal({ location: e.target.value })} />
              <Field label={t('cv.links')} value={s.personal.links || ''} onChange={(e) => setPersonal({ links: e.target.value })} />
            </div>
          </details>

          <details open className="card">
            <summary>{t('cv.summary')}</summary>
            <Field textarea rows={4} label={t('cv.summary')} hint={t('cv.summaryHint')} value={s.summary || ''} onChange={(e) => setSec({ summary: e.target.value })} />
          </details>

          <details open className="card">
            <summary>{t('cv.experiences')} ({s.experiences.length})</summary>
            <Repeater
              items={s.experiences}
              empty={emptyExp}
              addLabel={t('cv.addExperience')}
              onChange={(experiences) => setSec({ experiences })}
              render={(e, up) => (
                <div className="grid-2 tight">
                  <Field label={t('cv.role')} value={e.role} onChange={(ev) => up({ role: ev.target.value })} />
                  <Field label={t('cv.company')} value={e.company} onChange={(ev) => up({ company: ev.target.value })} />
                  <Field label={t('cv.location')} value={e.location} onChange={(ev) => up({ location: ev.target.value })} />
                  <div className="grid-2 tight">
                    <Field label={t('cv.start')} placeholder="MM/AAAA" value={e.start} onChange={(ev) => up({ start: ev.target.value })} />
                    <Field label={t('cv.end')} placeholder="MM/AAAA" value={e.end} onChange={(ev) => up({ end: ev.target.value })} />
                  </div>
                  <div className="span-2">
                    <Field textarea rows={4} label={t('cv.bullets')} hint={t('cv.bulletsHint')} value={e.bullets} onChange={(ev) => up({ bullets: ev.target.value })} />
                  </div>
                </div>
              )}
            />
          </details>

          <details open className="card">
            <summary>{t('cv.education')} ({s.education.length})</summary>
            <Repeater
              items={s.education}
              empty={emptyEdu}
              addLabel={t('cv.addEducation')}
              onChange={(education) => setSec({ education })}
              render={(e, up) => (
                <div className="grid-2 tight">
                  <Field label={t('cv.degree')} value={e.degree} onChange={(ev) => up({ degree: ev.target.value })} />
                  <Field label={t('cv.school')} value={e.school} onChange={(ev) => up({ school: ev.target.value })} />
                  <Field label={t('cv.start')} value={e.start} onChange={(ev) => up({ start: ev.target.value })} />
                  <Field label={t('cv.end')} value={e.end} onChange={(ev) => up({ end: ev.target.value })} />
                  <div className="span-2">
                    <Field label={t('cv.details')} value={e.details} onChange={(ev) => up({ details: ev.target.value })} />
                  </div>
                </div>
              )}
            />
          </details>

          <details className="card" open={s.projects?.length > 0}>
            <summary>{t('cv.projects')} ({s.projects?.length || 0})</summary>
            <Repeater
              items={s.projects || []}
              empty={emptyProject}
              addLabel={t('cv.addProject')}
              onChange={(projects) => setSec({ projects })}
              render={(p, up) => (
                <div className="stack">
                  <Field label={t('cv.projectName')} value={p.name} onChange={(ev) => up({ name: ev.target.value })} />
                  <Field textarea label={t('cv.description')} value={p.description} onChange={(ev) => up({ description: ev.target.value })} />
                </div>
              )}
            />
          </details>

          <details open className="card">
            <summary>{t('cv.skills')} &amp; {t('cv.languages')}</summary>
            <Field textarea label={t('cv.skills')} hint={t('cv.skillsHint')} value={s.skills || ''} onChange={(e) => setSec({ skills: e.target.value })} />
            <Field label={t('cv.languages')} value={s.languages || ''} onChange={(e) => setSec({ languages: e.target.value })} />
          </details>
        </form>

        <div className="editor-preview">
          <div className="preview-sticky">
            <CvPreview cv={cv} />
          </div>
        </div>
      </div>
    </div>
  );
}
