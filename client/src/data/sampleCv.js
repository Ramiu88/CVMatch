// Demo CV used to seed the mock database.
export const sampleCv = {
  titre: 'CV Développeur Java',
  langue: 'FR',
  modeleId: 'classique',
  sections: {
    personal: {
      fullName: 'Candidat Démo',
      title: 'Élève ingénieur en informatique',
      email: 'demo@cvmatch.ma',
      phone: '+212 6 00 00 00 00',
      location: 'Tanger, Maroc',
      links: 'github.com/demo · linkedin.com/in/demo',
    },
    summary:
      "Élève ingénieur en 4e année (IIR) passionné par le développement backend. Expérience en Java et Spring, en gestion de projet agile et en travail d'équipe. À la recherche d'un stage de fin d'études.",
    experiences: [
      {
        role: 'Stagiaire développeur',
        company: 'Entreprise X',
        location: 'Tanger',
        start: '07/2026',
        end: '09/2026',
        bullets:
          "Développement d'une API REST en Java avec Spring Boot pour la gestion des commandes\nRéduction de 30 % du temps de réponse grâce à l'optimisation des requêtes MySQL\nRédaction de tests unitaires avec JUnit",
      },
    ],
    education: [
      { degree: "Cycle d'ingénieur – Informatique et Réseaux", school: 'EMSI Tanger', start: '2024', end: '2027', details: '' },
    ],
    projects: [
      { name: 'CVMatch', description: "Plateforme web d'analyse de CV (React, Node.js, MongoDB, Docker)." },
    ],
    skills: 'Java, Spring Boot, JavaScript, React, Node.js, MySQL, MongoDB, Git, Docker, UML, Scrum',
    languages: 'Français (courant), Anglais (B2), Arabe (natif)',
  },
};
