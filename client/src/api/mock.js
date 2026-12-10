// Mock API backed by localStorage, mirroring the planned REST endpoints so the UI
// can be built before the Express backend. NOT secure: passwords are stored in clear
// and the "JWT" is just the user id. Replace with ./http.js once the backend exists.
import { seedSkills } from '../data/seedSkills';
import { analyzeOffers, cvToText, scoreCv, detectSkills } from '../engine';
import { sampleCv } from '../data/sampleCv';

const KEY = 'cvmatch-mock-db-v1';
const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const now = () => new Date().toISOString();

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function seed() {
  const adminId = 'u-admin';
  const demoId = 'u-demo';
  return {
    users: [
      { _id: adminId, nom: 'Admin CVMatch', email: 'admin@cvmatch.ma', motDePasse: 'admin123', role: 'ADMIN', createdAt: now() },
      { _id: demoId, nom: 'Candidat Démo', email: 'demo@cvmatch.ma', motDePasse: 'demo123', role: 'CANDIDAT', createdAt: now() },
    ],
    cvs: [{ ...sampleCv, _id: 'cv-demo', userId: demoId, dateModification: now() }],
    postes: [],
    analyses: [],
    competences: seedSkills,
    modeles: [
      { _id: 'classique', nom: 'Classique', actif: true },
      { _id: 'moderne', nom: 'Moderne', actif: true },
      { _id: 'compact', nom: 'Compact', actif: true },
    ],
  };
}

function load() {
  const raw = localStorage.getItem(KEY);
  if (raw) return JSON.parse(raw);
  const db = seed();
  save(db);
  return db;
}
function save(db) {
  localStorage.setItem(KEY, JSON.stringify(db));
}

let token = localStorage.getItem('cvmatch-token');
export function setToken(t) {
  token = t;
  if (t) localStorage.setItem('cvmatch-token', t);
  else localStorage.removeItem('cvmatch-token');
}

// eslint-disable-next-line no-unused-vars
const publicUser = ({ motDePasse: _pw, ...u }) => u;

function currentUser(db) {
  const u = db.users.find((x) => x._id === token);
  if (!u) throw new ApiError(401, 'Session expirée');
  return u;
}
function requireAdmin(db) {
  const u = currentUser(db);
  if (u.role !== 'ADMIN') throw new ApiError(403, 'Accès refusé');
  return u;
}
function ownCv(db, user, id) {
  const cv = db.cvs.find((c) => c._id === id && c.userId === user._id);
  if (!cv) throw new ApiError(404, 'CV introuvable');
  return cv;
}
function ownPoste(db, user, id) {
  const p = db.postes.find((x) => x._id === id && x.userId === user._id);
  if (!p) throw new ApiError(404, 'Poste cible introuvable');
  return p;
}
function recomputePoste(db, poste) {
  poste.exigences = analyzeOffers(poste.offres, db.competences);
}

export const auth = {
  async register({ nom, email, motDePasse }) {
    await delay();
    const db = load();
    if (!nom || !email || !motDePasse) throw new ApiError(400, 'Champs requis manquants');
    if (motDePasse.length < 6) throw new ApiError(400, 'Mot de passe trop court (6 caractères minimum)');
    if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) throw new ApiError(409, 'Email déjà utilisé');
    const user = { _id: uid(), nom, email, motDePasse, role: 'CANDIDAT', createdAt: now() };
    db.users.push(user);
    save(db);
    setToken(user._id);
    return { token: user._id, user: publicUser(user) };
  },
  async login({ email, motDePasse }) {
    await delay();
    const db = load();
    const user = db.users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase() && u.motDePasse === motDePasse);
    if (!user) throw new ApiError(401, 'Email ou mot de passe incorrect');
    setToken(user._id);
    return { token: user._id, user: publicUser(user) };
  },
  async me() {
    const db = load();
    return publicUser(currentUser(db));
  },
  logout() {
    setToken(null);
  },
  async deleteAccount() {
    await delay();
    const db = load();
    const u = currentUser(db);
    db.users = db.users.filter((x) => x._id !== u._id);
    db.cvs = db.cvs.filter((x) => x.userId !== u._id);
    db.postes = db.postes.filter((x) => x.userId !== u._id);
    db.analyses = db.analyses.filter((x) => x.userId !== u._id);
    save(db);
    setToken(null);
  },
};

export const cvs = {
  async list() {
    await delay();
    const db = load();
    const u = currentUser(db);
    return db.cvs
      .filter((c) => c.userId === u._id)
      .map((c) => {
        const last = db.analyses.filter((a) => a.cvId === c._id).sort((a, b) => b.date.localeCompare(a.date))[0];
        return { ...c, dernierScore: last?.scoreATS ?? null };
      })
      .sort((a, b) => b.dateModification.localeCompare(a.dateModification));
  },
  async get(id) {
    await delay(50);
    const db = load();
    return ownCv(db, currentUser(db), id);
  },
  async create({ titre, langue = 'FR', modeleId = 'classique', sections }) {
    await delay();
    const db = load();
    const u = currentUser(db);
    const cv = {
      _id: uid(),
      userId: u._id,
      titre: titre || 'Nouveau CV',
      langue,
      modeleId,
      sections: sections || { personal: { fullName: u.nom, email: u.email }, summary: '', experiences: [], education: [], projects: [], skills: '', languages: '' },
      dateModification: now(),
    };
    cv.texteExtrait = cvToText(cv);
    db.cvs.push(cv);
    save(db);
    return cv;
  },
  async update(id, patch) {
    await delay(80);
    const db = load();
    const cv = ownCv(db, currentUser(db), id);
    Object.assign(cv, patch, { dateModification: now() });
    cv.texteExtrait = cvToText(cv);
    save(db);
    return cv;
  },
  async duplicate(id) {
    const db = load();
    const cv = ownCv(db, currentUser(db), id);
    return cvs.create({ ...structuredClone(cv), titre: `${cv.titre} (copie)` });
  },
  async remove(id) {
    await delay();
    const db = load();
    const u = currentUser(db);
    ownCv(db, u, id);
    db.cvs = db.cvs.filter((c) => c._id !== id);
    db.analyses = db.analyses.filter((a) => a.cvId !== id);
    save(db);
  },
  /** POST /api/cvs/:id/analyse — general analysis (no target job). */
  async analyse(id) {
    await delay(250);
    const db = load();
    const u = currentUser(db);
    const cv = ownCv(db, u, id);
    const r = scoreCv(cv, db.competences);
    const analyse = { _id: uid(), userId: u._id, cvId: id, posteId: null, date: now(), scoreATS: r.scoreATS, couverture: null, criteres: r.criteres, recommandations: r.recommandations };
    db.analyses.push(analyse);
    save(db);
    return analyse;
  },
  async history(id) {
    await delay(50);
    const db = load();
    const u = currentUser(db);
    ownCv(db, u, id);
    return db.analyses
      .filter((a) => a.cvId === id)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((a) => ({ ...a, posteIntitule: db.postes.find((p) => p._id === a.posteId)?.intitule || null }));
  },
  /** Skills detected in the CV text (for the ATS view highlight). */
  async detected(id) {
    const db = load();
    const cv = ownCv(db, currentUser(db), id);
    return [...detectSkills(cv.texteExtrait || cvToText(cv), db.competences).values()].map((x) => ({ libelle: x.competence.libelle, matched: x.matched }));
  },
};

export const postes = {
  async list() {
    await delay();
    const db = load();
    const u = currentUser(db);
    return db.postes.filter((p) => p.userId === u._id).sort((a, b) => b.dateCreation.localeCompare(a.dateCreation));
  },
  async get(id) {
    await delay(50);
    const db = load();
    return ownPoste(db, currentUser(db), id);
  },
  /** POST /api/postes { intitule, offres[] } */
  async create({ intitule, offres }) {
    await delay(250);
    const db = load();
    const u = currentUser(db);
    if (!intitule?.trim()) throw new ApiError(400, 'Intitulé requis');
    const poste = {
      _id: uid(),
      userId: u._id,
      intitule: intitule.trim(),
      dateCreation: now(),
      offres: (offres || []).filter((o) => o.texte?.trim()).map((o) => ({ _id: uid(), source: o.source || '', texte: o.texte.trim(), langue: o.langue || 'FR' })),
    };
    if (!poste.offres.length) throw new ApiError(400, 'Ajoutez au moins une offre');
    recomputePoste(db, poste);
    db.postes.push(poste);
    save(db);
    return poste;
  },
  async addOffre(id, offre) {
    await delay(200);
    const db = load();
    const poste = ownPoste(db, currentUser(db), id);
    if (!offre.texte?.trim()) throw new ApiError(400, "Texte de l'offre requis");
    poste.offres.push({ _id: uid(), source: offre.source || '', texte: offre.texte.trim(), langue: offre.langue || 'FR' });
    recomputePoste(db, poste);
    save(db);
    return poste;
  },
  async removeOffre(id, offreId) {
    await delay(150);
    const db = load();
    const poste = ownPoste(db, currentUser(db), id);
    poste.offres = poste.offres.filter((o) => o._id !== offreId);
    recomputePoste(db, poste);
    save(db);
    return poste;
  },
  async remove(id) {
    await delay();
    const db = load();
    const u = currentUser(db);
    ownPoste(db, u, id);
    db.postes = db.postes.filter((p) => p._id !== id);
    save(db);
  },
  /** POST /api/postes/:id/comparaison { cvId } */
  async compare(id, cvId) {
    await delay(300);
    const db = load();
    const u = currentUser(db);
    const poste = ownPoste(db, u, id);
    const cv = ownCv(db, u, cvId);
    const r = scoreCv(cv, db.competences, poste.exigences);
    const analyse = { _id: uid(), userId: u._id, cvId, posteId: id, date: now(), scoreATS: r.scoreATS, couverture: r.couverture, criteres: r.criteres, recommandations: r.recommandations };
    db.analyses.push(analyse);
    save(db);
    return { ...analyse, presentes: r.comparison.presentes, manquantes: r.comparison.manquantes, nbOffres: poste.offres.length };
  },
};

export const modeles = {
  async list({ all = false } = {}) {
    const db = load();
    return all ? db.modeles : db.modeles.filter((m) => m.actif);
  },
};

export const admin = {
  async stats() {
    await delay();
    const db = load();
    requireAdmin(db);
    return { users: db.users.length, cvs: db.cvs.length, postes: db.postes.length, analyses: db.analyses.length, competences: db.competences.length };
  },
  async users() {
    await delay();
    const db = load();
    requireAdmin(db);
    return db.users.map(publicUser);
  },
  async setRole(userId, role) {
    const db = load();
    const me = requireAdmin(db);
    if (userId === me._id) throw new ApiError(400, 'Impossible de modifier votre propre rôle');
    db.users.find((u) => u._id === userId).role = role;
    save(db);
  },
  async deleteUser(userId) {
    const db = load();
    const me = requireAdmin(db);
    if (userId === me._id) throw new ApiError(400, 'Impossible de supprimer votre propre compte ici');
    db.users = db.users.filter((u) => u._id !== userId);
    db.cvs = db.cvs.filter((x) => x.userId !== userId);
    db.postes = db.postes.filter((x) => x.userId !== userId);
    db.analyses = db.analyses.filter((x) => x.userId !== userId);
    save(db);
  },
  async competences() {
    await delay(50);
    const db = load();
    requireAdmin(db);
    return db.competences;
  },
  async saveCompetence(c) {
    await delay(100);
    const db = load();
    requireAdmin(db);
    if (!c.libelle?.trim()) throw new ApiError(400, 'Libellé requis');
    const clean = {
      libelle: c.libelle.trim(),
      categorie: c.categorie?.trim() || 'Autre',
      variantesFR: c.variantesFR.map((v) => v.trim()).filter(Boolean),
      variantesEN: c.variantesEN.map((v) => v.trim()).filter(Boolean),
    };
    if (c._id) Object.assign(db.competences.find((x) => x._id === c._id), clean);
    else db.competences.push({ _id: uid(), ...clean });
    db.postes.forEach((p) => recomputePoste(db, p));
    save(db);
  },
  async deleteCompetence(id) {
    const db = load();
    requireAdmin(db);
    db.competences = db.competences.filter((c) => c._id !== id);
    db.postes.forEach((p) => recomputePoste(db, p));
    save(db);
  },
  async toggleModele(id) {
    const db = load();
    requireAdmin(db);
    const m = db.modeles.find((x) => x._id === id);
    m.actif = !m.actif;
    save(db);
  },
  resetDemoData() {
    localStorage.removeItem(KEY);
    setToken(null);
  },
};
