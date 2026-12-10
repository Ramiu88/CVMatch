import { CV_HEADINGS } from '../engine';

// ATS-friendly CV rendering: single column, real text, standard headings,
// no tables / icons / images. Headings follow the CV's language, not the UI's.
export default function CvPreview({ cv }) {
  const s = cv.sections || {};
  const p = s.personal || {};
  const h = CV_HEADINGS[cv.langue] || CV_HEADINGS.FR;
  const contact = [p.email, p.phone, p.location].filter(Boolean);
  const dates = (a, b) => [a, b].filter(Boolean).join(' – ');

  return (
    <article className={`cv-paper tpl-${cv.modeleId || 'classique'}`}>
      <header className="cv-head">
        <h1>{p.fullName || '—'}</h1>
        {p.title && <p className="cv-title">{p.title}</p>}
        {contact.length > 0 && <p className="cv-contact">{contact.join(' | ')}</p>}
        {p.links && <p className="cv-contact">{p.links}</p>}
      </header>

      {s.summary?.trim() && (
        <section>
          <h2>{h.profile}</h2>
          <p>{s.summary}</p>
        </section>
      )}

      {s.experiences?.length > 0 && (
        <section>
          <h2>{h.experience}</h2>
          {s.experiences.map((e, i) => (
            <div className="cv-item" key={i}>
              <div className="cv-item-head">
                <strong>{[e.role, e.company].filter(Boolean).join(' – ')}</strong>
                <span>{dates(e.start, e.end)}</span>
              </div>
              {e.location && <div className="cv-item-sub">{e.location}</div>}
              <ul>
                {(e.bullets || '').split('\n').filter((b) => b.trim()).map((b, j) => (
                  <li key={j}>{b.trim()}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {s.education?.length > 0 && (
        <section>
          <h2>{h.education}</h2>
          {s.education.map((e, i) => (
            <div className="cv-item" key={i}>
              <div className="cv-item-head">
                <strong>{[e.degree, e.school].filter(Boolean).join(' – ')}</strong>
                <span>{dates(e.start, e.end)}</span>
              </div>
              {e.details && <p>{e.details}</p>}
            </div>
          ))}
        </section>
      )}

      {s.projects?.length > 0 && (
        <section>
          <h2>{h.projects}</h2>
          {s.projects.map((pr, i) => (
            <div className="cv-item" key={i}>
              <strong>{pr.name}</strong>
              {pr.description && <p>{pr.description}</p>}
            </div>
          ))}
        </section>
      )}

      {s.skills?.trim() && (
        <section>
          <h2>{h.skills}</h2>
          <p>{s.skills}</p>
        </section>
      )}

      {s.languages?.trim() && (
        <section>
          <h2>{h.languages}</h2>
          <p>{s.languages}</p>
        </section>
      )}
    </article>
  );
}
