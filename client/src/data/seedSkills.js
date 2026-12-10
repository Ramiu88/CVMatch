// Starter bilingual skills reference (FR / EN variants), IT-focused.
// Will move to MongoDB (Competence collection) once the backend exists.
const s = (id, libelle, categorie, variantesFR, variantesEN) => ({
  _id: id,
  libelle,
  categorie,
  variantesFR,
  variantesEN,
});

export const seedSkills = [
  // Langages
  s('java', 'Java', 'Langages', ['java', 'jee', 'java ee'], ['java', 'jee', 'java ee']),
  s('javascript', 'JavaScript', 'Langages', ['javascript', 'js'], ['javascript', 'js', 'ecmascript']),
  s('typescript', 'TypeScript', 'Langages', ['typescript'], ['typescript', 'ts']),
  s('python', 'Python', 'Langages', ['python'], ['python']),
  s('csharp', 'C#', 'Langages', ['c#', 'csharp'], ['c#', 'csharp', 'c sharp']),
  s('cpp', 'C++', 'Langages', ['c++'], ['c++', 'cpp']),
  s('php', 'PHP', 'Langages', ['php'], ['php']),
  s('go', 'Go', 'Langages', ['golang'], ['golang']),
  s('kotlin', 'Kotlin', 'Langages', ['kotlin'], ['kotlin']),
  s('sql', 'SQL', 'Bases de données', ['sql'], ['sql']),
  s('html', 'HTML', 'Frontend', ['html', 'html5'], ['html', 'html5']),
  s('css', 'CSS', 'Frontend', ['css', 'css3'], ['css', 'css3']),

  // Frameworks
  s('spring', 'Spring Boot', 'Frameworks', ['spring boot', 'springboot', 'spring'], ['spring boot', 'springboot', 'spring framework']),
  s('react', 'React', 'Frontend', ['react', 'reactjs', 'react.js'], ['react', 'reactjs', 'react.js']),
  s('angular', 'Angular', 'Frontend', ['angular'], ['angular', 'angularjs']),
  s('vue', 'Vue.js', 'Frontend', ['vue', 'vuejs', 'vue.js'], ['vue', 'vuejs', 'vue.js']),
  s('nodejs', 'Node.js', 'Backend', ['node.js', 'nodejs', 'node'], ['node.js', 'nodejs', 'node']),
  s('express', 'Express', 'Backend', ['express', 'express.js', 'expressjs'], ['express', 'express.js', 'expressjs']),
  s('django', 'Django', 'Backend', ['django'], ['django']),
  s('laravel', 'Laravel', 'Backend', ['laravel'], ['laravel']),
  s('dotnet', '.NET', 'Backend', ['.net', 'dotnet', 'asp.net'], ['.net', 'dotnet', 'asp.net']),
  s('hibernate', 'Hibernate / JPA', 'Backend', ['hibernate', 'jpa'], ['hibernate', 'jpa']),
  s('rest', 'API REST', 'Backend', ['api rest', 'apis rest', 'restful', 'services web rest'], ['rest api', 'rest apis', 'restful', 'rest services']),
  s('microservices', 'Microservices', 'Architecture', ['microservices', 'micro-services', 'micro services'], ['microservices', 'micro-services']),

  // Bases de données
  s('mysql', 'MySQL', 'Bases de données', ['mysql'], ['mysql']),
  s('postgresql', 'PostgreSQL', 'Bases de données', ['postgresql', 'postgres'], ['postgresql', 'postgres']),
  s('mongodb', 'MongoDB', 'Bases de données', ['mongodb', 'mongo'], ['mongodb', 'mongo']),
  s('oracle', 'Oracle', 'Bases de données', ['oracle'], ['oracle']),
  s('nosql', 'NoSQL', 'Bases de données', ['nosql', 'bases de donnees non relationnelles'], ['nosql', 'non-relational databases']),

  // DevOps / Cloud
  s('docker', 'Docker', 'DevOps', ['docker', 'conteneurisation'], ['docker', 'containerization']),
  s('kubernetes', 'Kubernetes', 'DevOps', ['kubernetes', 'k8s'], ['kubernetes', 'k8s']),
  s('git', 'Git', 'DevOps', ['git', 'github', 'gitlab'], ['git', 'github', 'gitlab']),
  s('cicd', 'CI/CD', 'DevOps', ['ci/cd', 'integration continue', 'deploiement continu'], ['ci/cd', 'continuous integration', 'continuous delivery', 'continuous deployment']),
  s('jenkins', 'Jenkins', 'DevOps', ['jenkins'], ['jenkins']),
  s('linux', 'Linux', 'Systèmes', ['linux', 'unix'], ['linux', 'unix']),
  s('aws', 'AWS', 'Cloud', ['aws', 'amazon web services'], ['aws', 'amazon web services']),
  s('azure', 'Azure', 'Cloud', ['azure', 'microsoft azure'], ['azure', 'microsoft azure']),
  s('cloud', 'Cloud computing', 'Cloud', ['cloud', 'informatique en nuage'], ['cloud computing', 'cloud']),

  // Qualité / Méthodes
  s('tests', 'Tests unitaires', 'Qualité', ['tests unitaires', 'test unitaire', 'junit', 'jest'], ['unit testing', 'unit tests', 'junit', 'jest']),
  s('agile', 'Agile / Scrum', 'Méthodes', ['agile', 'scrum', 'methodes agiles', 'methode agile'], ['agile', 'scrum', 'agile methodologies']),
  s('gestion-projet', 'Gestion de projet', 'Méthodes', ['gestion de projet', 'gestion de projets', 'pilotage de projet'], ['project management', 'project manager']),
  s('uml', 'UML', 'Méthodes', ['uml', 'modelisation uml'], ['uml']),
  s('poo', 'Programmation orientée objet', 'Méthodes', ['programmation orientee objet', 'poo', 'oriente objet'], ['object oriented programming', 'oop', 'object-oriented']),
  s('design-patterns', 'Design patterns', 'Méthodes', ['patrons de conception', 'design patterns'], ['design patterns']),

  // Data / IA
  s('ml', 'Machine Learning', 'Data / IA', ['apprentissage automatique', 'machine learning'], ['machine learning', 'ml']),
  s('data-analysis', 'Analyse de données', 'Data / IA', ['analyse de donnees', 'analyse des donnees'], ['data analysis', 'data analytics']),
  s('powerbi', 'Power BI', 'Data / IA', ['power bi', 'powerbi'], ['power bi', 'powerbi']),
  s('excel', 'Excel', 'Bureautique', ['excel', 'microsoft excel'], ['excel', 'microsoft excel']),

  // Réseaux / Sécurité
  s('reseaux', 'Réseaux', 'Réseaux', ['reseaux', 'reseau informatique', 'tcp/ip'], ['networking', 'computer networks', 'tcp/ip']),
  s('securite', 'Cybersécurité', 'Sécurité', ['cybersecurite', 'securite informatique', 'securite des applications'], ['cybersecurity', 'information security', 'application security']),
  s('owasp', 'OWASP', 'Sécurité', ['owasp'], ['owasp']),

  // Soft skills / langues
  s('communication', 'Communication', 'Savoir-être', ['communication', 'aisance relationnelle'], ['communication skills', 'communication']),
  s('travail-equipe', "Travail d'équipe", 'Savoir-être', ["travail en equipe", "esprit d'equipe", "travail d'equipe"], ['teamwork', 'team player', 'team spirit']),
  s('autonomie', 'Autonomie', 'Savoir-être', ['autonomie', 'autonome'], ['autonomous', 'self-motivated', 'independent']),
  s('resolution-problemes', 'Résolution de problèmes', 'Savoir-être', ['resolution de problemes', 'esprit d analyse', "esprit d'analyse"], ['problem solving', 'problem-solving', 'analytical skills']),
  s('anglais', 'Anglais', 'Langues', ['anglais'], ['english']),
  s('francais', 'Français', 'Langues', ['francais'], ['french']),
];
