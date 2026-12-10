// Analysis engine (client-side version used by the mock API).
// Same algorithm the Express backend will run: normalise -> detect skills via the
// bilingual reference -> aggregate frequencies -> weighted coverage -> ATS score.
// Every result carries the data that justifies it (explainability requirement).

const STOP_WORDS = new Set([
  // FR
  'le', 'la', 'les', 'l', 'un', 'une', 'des', 'de', 'du', 'd', 'et', 'ou', 'en', 'au', 'aux',
  'a', 'pour', 'par', 'sur', 'avec', 'dans', 'est', 'sont', 'nous', 'vous', 'votre', 'vos',
  'notre', 'nos', 'ce', 'cette', 'ces', 'son', 'sa', 'ses', 'qui', 'que', 'se', 's',
  // EN
  'the', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'by', 'at', 'is', 'are',
  'be', 'as', 'our', 'your', 'you', 'we', 'will', 'this', 'that',
]);

/** Light stemming: drop a single trailing "s" (projets -> projet, apis -> api). */
function stem(token) {
  if (/^[a-z]{4,}$/.test(token) && token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1);
  return token;
}

/**
 * Lowercase, strip accents, drop punctuation (keeping + # . / used in tech names),
 * remove stop words and apply light stemming. Applied identically to texts and variants.
 */
export function normalize(text) {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'`\-_]/g, ' ')
    .replace(/[^a-z0-9+#./\s]/g, ' ')
    .replace(/\//g, ' / ') // "Java/JEE" -> "java / jee"; "CI/CD" stays a contiguous phrase
    .split(/\s+/)
    .map((t) => (t === '/' ? t : t.replace(/\.+$/g, '')))
    .filter((t) => t && !STOP_WORDS.has(t))
    .map(stem)
    .join(' ');
}

/** Pre-normalise every variant of every skill once. */
function compileReference(competences) {
  return competences.map((c) => ({
    competence: c,
    variants: [...new Set([c.libelle, ...(c.variantesFR || []), ...(c.variantesEN || [])])]
      .map((v) => ({ raw: v, norm: normalize(v) }))
      .filter((v) => v.norm),
  }));
}

/**
 * Detect the reference skills present in a text.
 * @returns {Map<string, {competence, matched: string}>} keyed by skill id
 */
export function detectSkills(text, competences) {
  const padded = ` ${normalize(text)} `;
  const found = new Map();
  for (const { competence, variants } of compileReference(competences)) {
    const hit = variants.find((v) => padded.includes(` ${v.norm} `));
    if (hit) found.set(competence._id, { competence, matched: hit.raw });
  }
  return found;
}

/**
 * Target-job analysis: skill frequency across all offers.
 * poids = frequence / nombre d'offres (0..1).
 */
export function analyzeOffers(offres, competences) {
  const total = offres.length;
  const counts = new Map();
  offres.forEach((offre, index) => {
    for (const [id, { competence }] of detectSkills(offre.texte, competences)) {
      const entry = counts.get(id) || { competence, frequence: 0, offres: [] };
      entry.frequence += 1;
      entry.offres.push(index);
      counts.set(id, entry);
    }
  });
  return [...counts.values()]
    .map((e) => ({
      competenceId: e.competence._id,
      libelle: e.competence.libelle,
      categorie: e.competence.categorie,
      frequence: e.frequence,
      poids: total ? e.frequence / total : 0,
      offres: e.offres,
    }))
    .sort((a, b) => b.frequence - a.frequence || a.libelle.localeCompare(b.libelle));
}

/** Weighted coverage of the target-job requirements by a CV text. */
export function compareToRequirements(cvText, exigences, competences) {
  const inCv = detectSkills(cvText, competences);
  const presentes = [];
  const manquantes = [];
  let totalPoids = 0;
  let poidsCouvert = 0;
  for (const ex of exigences) {
    totalPoids += ex.poids;
    const hit = inCv.get(ex.competenceId);
    if (hit) {
      poidsCouvert += ex.poids;
      presentes.push({ ...ex, matched: hit.matched });
    } else {
      manquantes.push(ex);
    }
  }
  return {
    couverture: totalPoids ? Math.round((poidsCouvert / totalPoids) * 100) : 0,
    presentes,
    manquantes,
  };
}

/** Standard section headings (recognised by ATS), in the CV's language. */
export const CV_HEADINGS = {
  FR: { profile: 'Profil', experience: 'Expérience professionnelle', education: 'Formation', projects: 'Projets', skills: 'Compétences', languages: 'Langues' },
  EN: { profile: 'Summary', experience: 'Professional experience', education: 'Education', projects: 'Projects', skills: 'Skills', languages: 'Languages' },
};

/** Linear text of a CV, in reading order: what an ATS extracts from our single-column templates. */
export function cvToText(cv) {
  const s = cv.sections || {};
  const p = s.personal || {};
  const h = CV_HEADINGS[cv.langue] || CV_HEADINGS.FR;
  const lines = [];
  const push = (...xs) => xs.filter(Boolean).forEach((x) => lines.push(x));
  push(p.fullName, p.title, [p.email, p.phone, p.location].filter(Boolean).join(' | '), p.links);
  if (s.summary) push('', h.profile.toUpperCase(), s.summary);
  if (s.experiences?.length) {
    push('', h.experience.toUpperCase());
    s.experiences.forEach((e) => {
      push([e.role, e.company].filter(Boolean).join(' - '), [e.location, [e.start, e.end].filter(Boolean).join(' - ')].filter(Boolean).join(' | '));
      (e.bullets || '').split('\n').filter((b) => b.trim()).forEach((b) => push(`• ${b.trim()}`));
    });
  }
  if (s.education?.length) {
    push('', h.education.toUpperCase());
    s.education.forEach((e) => {
      push([e.degree, e.school].filter(Boolean).join(' - '), [e.start, e.end].filter(Boolean).join(' - '), e.details);
    });
  }
  if (s.projects?.length) {
    push('', h.projects.toUpperCase());
    s.projects.forEach((pr) => push(pr.name, pr.description));
  }
  if (s.skills) push('', h.skills.toUpperCase(), s.skills);
  if (s.languages) push('', h.languages.toUpperCase(), s.languages);
  return lines.join('\n').trim();
}

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE_RE = /(\+?\d[\d\s.-]{7,}\d)/;

/**
 * ATS compatibility score out of 100, broken down by explicit criteria.
 * If exigences are given, coverage of the target job counts for 40 points.
 */
export function scoreCv(cv, competences, exigences = null) {
  const text = cv.texteExtrait || cvToText(cv);
  const s = cv.sections || {};
  const criteres = [];
  const recommandations = [];
  const add = (key, score, max, detail) => criteres.push({ key, score: Math.round(score), max, detail });

  // 1. Skills (40)
  let comparison = null;
  if (exigences?.length) {
    comparison = compareToRequirements(text, exigences, competences);
    add('coverage', (comparison.couverture / 100) * 40, 40, { couverture: comparison.couverture });
    comparison.manquantes.slice(0, 8).forEach((m) => {
      recommandations.push({
        impact: m.poids >= 0.5 ? 'FORT' : m.poids >= 0.25 ? 'MOYEN' : 'FAIBLE',
        code: 'missingSkill',
        params: { skill: m.libelle, freq: m.frequence, total: Math.round(m.frequence / (m.poids || 1)) },
      });
    });
  } else {
    const n = detectSkills(text, competences).size;
    add('skillsDetected', Math.min(n / 10, 1) * 40, 40, { count: n });
    if (n < 10) recommandations.push({ impact: n < 5 ? 'FORT' : 'MOYEN', code: 'fewSkills', params: { count: n } });
  }

  // 2. Essential sections (20)
  const sections = {
    summary: !!s.summary?.trim(),
    experience: !!s.experiences?.length,
    education: !!s.education?.length,
    skills: !!s.skills?.trim(),
  };
  const nbSections = Object.values(sections).filter(Boolean).length;
  add('sections', nbSections * 5, 20, { sections });
  Object.entries(sections)
    .filter(([, ok]) => !ok)
    .forEach(([name]) => recommandations.push({ impact: name === 'summary' ? 'MOYEN' : 'FORT', code: 'missingSection', params: { section: name } }));

  // 3. Contact details (10)
  const hasEmail = EMAIL_RE.test(text);
  const hasPhone = PHONE_RE.test(text);
  add('contact', (hasEmail ? 5 : 0) + (hasPhone ? 5 : 0), 10, { email: hasEmail, phone: hasPhone });
  if (!hasEmail) recommandations.push({ impact: 'FORT', code: 'noEmail' });
  if (!hasPhone) recommandations.push({ impact: 'MOYEN', code: 'noPhone' });

  // 4. Length (10): 250–900 words is the target range
  const words = text.split(/\s+/).filter(Boolean).length;
  const lengthScore = words >= 250 && words <= 900 ? 10 : words < 250 ? (words / 250) * 10 : Math.max(0, 10 - (words - 900) / 100);
  add('length', lengthScore, 10, { words });
  if (words < 250) recommandations.push({ impact: 'MOYEN', code: 'tooShort', params: { words } });
  if (words > 900) recommandations.push({ impact: 'FAIBLE', code: 'tooLong', params: { words } });

  // 5. Quantified achievements (10): experience bullets containing a number
  const bullets = (s.experiences || []).flatMap((e) => (e.bullets || '').split('\n').filter((b) => b.trim()));
  const quantified = bullets.filter((b) => /\d/.test(b)).length;
  add('quantified', bullets.length ? Math.min(quantified / 3, 1) * 10 : 0, 10, { quantified, bullets: bullets.length });
  if (quantified < 3) recommandations.push({ impact: 'MOYEN', code: 'quantify', params: { quantified } });

  // 6. ATS-readable format (10): our templates are single-column text; imported files are checked server-side
  const importedIssues = cv.formatIssues || [];
  add('format', Math.max(0, 10 - importedIssues.length * 3), 10, { issues: importedIssues });

  const scoreATS = criteres.reduce((sum, c) => sum + c.score, 0);
  const order = { FORT: 0, MOYEN: 1, FAIBLE: 2 };
  recommandations.sort((a, b) => order[a.impact] - order[b.impact]);
  return { scoreATS, couverture: comparison?.couverture ?? null, criteres, recommandations, comparison };
}
