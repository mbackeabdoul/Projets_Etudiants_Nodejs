import { UniqueConstraintError } from 'sequelize'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CourseRepository } from './course.repository.js'
import { InscriptionRepository } from './inscription.repository.js'
import { InscriptionService } from './inscription.service.js'
import { ProgressionRepository } from './progression.repository.js'
import { UserRepository } from '../users/user.repository.js'
import { topApprenantsParamsSchema } from './inscription.schema.js'


const ID_COURS = 'c0000000-0000-4000-8000-000000000001'
const ID_PROFESSEUR = 'a0000000-0000-4000-8000-000000000002'
const ID_AUTRE_PROFESSEUR = 'a0000000-0000-4000-8000-000000000003'
const ID_APPRENANT = 'b0000000-0000-4000-8000-000000000004'
const ID_AUTRE_APPRENANT = 'b0000000-0000-4000-8000-000000000005'
const ID_INSCRIPTION = 'd0000000-0000-4000-8000-000000000006'
const ID_LECON = 'e0000000-0000-4000-8000-000000000007'

describe('topApprenantsParamsSchema', () => {
  it.each(['1', '10'])('accepte le rang %s', (rang) => {
    expect(topApprenantsParamsSchema.parse({ rang })).toEqual({ rang: Number(rang) })
  })

  it.each(['0', '-1', '11', '1.5', 'abc'])('refuse le rang %s', (rang) => {
    expect(topApprenantsParamsSchema.safeParse({ rang }).success).toBe(false)
  })
})

const apprenant = { userId: ID_APPRENANT, role: 'learner' as const }
const professeur = { userId: ID_PROFESSEUR, role: 'teacher' as const }
const autreProfesseur = { userId: ID_AUTRE_PROFESSEUR, role: 'teacher' as const }
const administrateur = { userId: 'f0000000-0000-4000-8000-000000000008', role: 'admin' as const }


function unCours(statut: 'draft' | 'published' = 'published') {
  return { id: ID_COURS, teacherId: ID_PROFESSEUR, status: statut }
}

function uneInscription(proprietaire = ID_APPRENANT) {
  return {
    id: ID_INSCRIPTION,
    courseId: ID_COURS,
    userId: proprietaire,
    toSafeJSON() {
      return { id: ID_INSCRIPTION, course_id: ID_COURS, user_id: proprietaire }
    },
  }
}

function uneProgression(statut: 'in_progress' | 'completed') {
  return {
    status: statut,
    toSafeJSON() {
      return { enrollment_id: ID_INSCRIPTION, lesson_id: ID_LECON, status: statut }
    },
  }
}

// describe('InscriptionService', () => {
//   const cours = { findById: vi.fn() }
//   const inscriptions = {
//     trouver: vi.fn(),
//     creer: vi.fn(),
//     trouverParId: vi.fn(),
//     listerParCours: vi.fn(),
//     listerParApprenant: vi.fn(),
//   }
//   const progressions = {
//     trouverLeconDansCours: vi.fn(),
//     trouver: vi.fn(),
//     creer: vi.fn(),
//     mettreAJour: vi.fn(),
//   }