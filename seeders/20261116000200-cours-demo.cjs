'use strict'

const { randomUUID } = require('node:crypto')
const { QueryTypes } = require('sequelize')

const COURS = [
  {
    title: 'Introduction à Laravel',
    description: 'Découvrir le framework PHP : routes, contrôleurs et base de données.',
    status: 'published',
    dejaPublie: true,
    modules: [
      {
        title: 'Les routes',
        lecons: [
          { title: 'Créer une première route', content: 'Une route associe une adresse à une action du contrôleur.' },
          { title: 'Les paramètres de route', content: 'Une route peut recevoir une valeur dans son adresse, par exemple un identifiant.' },
        ],
      },
      {
        title: 'La base de données',
        lecons: [
          { title: 'Les migrations', content: 'Une migration décrit la structure d’une table et garde son historique.' },
          { title: 'Les modèles Eloquent', content: 'Un modèle permet de lire et d’écrire dans une table avec du code.' },
        ],
      },
    ],
  },
  {
    title: 'Vue.js pour débutants',
    description: 'Construire des interfaces avec les composants Vue.',
    status: 'published',
    dejaPublie: true,
    modules: [
      {
        title: 'Les composants',
        lecons: [
          { title: 'Créer un composant', content: 'Un composant regroupe un gabarit, du code et un style.' },
          { title: 'Les props', content: 'Les props sont les données qu’un parent transmet à son composant enfant.' },
        ],
      },
    ],
  },
  {
    title: 'Node.js et Express',
    description: 'Créer une API avec Express.',
    status: 'draft',
    dejaPublie: false,
    modules: [
      {
        title: 'Premiers pas',
        lecons: [{ title: 'Installer Node.js', content: 'Vérifier l’installation avec la commande node --version.' }],
      },
    ],
  },
  {
    title: 'HTML et CSS',
    description: 'Les bases du web. Cours archivé, déjà publié par le passé.',
    status: 'archived',
    dejaPublie: true,
    modules: [
      {
        title: 'Les bases du HTML',
        lecons: [{ title: 'Les balises', content: 'Une balise décrit la nature d’un élément de la page.' }],
      },
    ],
  },
  {
    title: 'Python pour la data',
    description: 'Brouillon abandonné, jamais publié.',
    status: 'draft',
    dejaPublie: false,
    modules: [
      {
        title: 'Introduction',
        lecons: [{ title: 'Pourquoi Python ?', content: 'Python est très utilisé pour analyser des données.' }],
      },
    ],
  },
]

module.exports = {
  async up(queryInterface) {
    const [teacher] = await queryInterface.sequelize.query(
      'SELECT id FROM users WHERE email = :email',
      { replacements: { email: 'teacher@cours-alygne.test' }, type: QueryTypes.SELECT },
    )
    if (!teacher) {
      throw new Error('Professeur de démonstration introuvable : lancez d’abord le seeder des utilisateurs.')
    }

    const now = new Date()
    const courses = []
    const modules = []
    const lessons = []

    for (const cours of COURS) {
      const courseId = randomUUID()
      courses.push({
        id: courseId,
        title: cours.title,
        description: cours.description,
        teacher_id: teacher.id,
        status: cours.status,
        published_at: cours.dejaPublie ? now : null,
        created_at: now,
        updated_at: now,
      })

      cours.modules.forEach((mod, indexModule) => {
        const moduleId = randomUUID()
        modules.push({
          id: moduleId,
          course_id: courseId,
          title: mod.title,
          position: indexModule + 1,
          created_at: now,
          updated_at: now,
        })

        mod.lecons.forEach((lecon, indexLecon) => {
          lessons.push({
            id: randomUUID(),
            module_id: moduleId,
            title: lecon.title,
            content: lecon.content,
            position: indexLecon + 1,
            created_at: now,
            updated_at: now,
          })
        })
      })
    }

    await queryInterface.bulkInsert('courses', courses)
    await queryInterface.bulkInsert('course_modules', modules)
    await queryInterface.bulkInsert('lessons', lessons)
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('courses', { title: COURS.map((cours) => cours.title) })
  },
}