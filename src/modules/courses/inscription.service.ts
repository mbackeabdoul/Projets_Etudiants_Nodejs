import { ConflictError, NotFoundError } from '../../shared/errors.js'
import { UserRepository } from '../users/user.repository.js'
import type { Actor } from './course.service.js'
import { CourseRepository } from './course.repository.js'
import { InscriptionRepository } from './inscription.repository.js'
import type { ProgressionStatus } from './progression.model.js'
import { ProgressionRepository } from './progression.repository.js'
import { UniqueConstraintError } from 'sequelize'
export class InscriptionService {
  constructor(
    private readonly courses = new CourseRepository(),
    private readonly inscriptions = new InscriptionRepository(),
    private readonly progressions = new ProgressionRepository(),
    private readonly users = new UserRepository(),
  ) {}

  async sInscrire(actor: Actor, courseId: string) {
    const course = await this.courses.findById(courseId)
    if (!course || course.status !== 'published') {
      throw new NotFoundError('Cours introuvable.')
    }
    return this.creerInscription(courseId, actor.userId)
  }

  async inscrireApprenant(actor: Actor, courseId: string, userId: string) {
    const course = await this.courses.findById(courseId)
    if (!course || (actor.role !== 'admin' && course.teacherId !== actor.userId)) {
      throw new NotFoundError('Cours introuvable.')
    }
    if (course.status !== 'published') {
      throw new ConflictError(
        'Le cours doit etre publie dabord pour inscrire un apprenant.',
        undefined,
        'COURSE_NOT_PUBLISHED',
      )
    }
    const apprenantVise = await this.users.findById(userId)
    if (!apprenantVise || apprenantVise.role !== 'learner' || !apprenantVise.isActive) {
  throw new NotFoundError('Apprenant introuvable.')
}
    return this.creerInscription(courseId, userId)
  }

  async listerInscrits(
    actor: Actor,
    courseId: string,
    input: { page: number; perPage: number },
  ) {
    const course = await this.courses.findById(courseId)
    if (!course || (actor.role !== 'admin' && course.teacherId !== actor.userId)) {
      throw new NotFoundError('Cours introuvable.')
    }
    const pageInscrits = await this.inscriptions.listerParCours(courseId, input.page, input.perPage)
    return {
      inscrits: pageInscrits.rows.map((inscription) => inscription.toSafeJSON()),
      pagination: {
        page: input.page,
        per_page: input.perPage,
        total: pageInscrits.count,
        total_pages: Math.ceil(pageInscrits.count / input.perPage),
      },
    }
  }

  async mesInscriptions(actor: Actor) {
    const inscriptionsApprenant = await this.inscriptions.listerParApprenant(actor.userId)
    return inscriptionsApprenant.map((inscription) => inscription.toSafeJSON())
  }

  topApprenants(rang: number) {
    return this.inscriptions.classerEtudiantsParInscriptions(rang)
  }

  async majProgression(
    actor: Actor,
    enrollmentId: string,
    lessonId: string,
    status: ProgressionStatus,
  ) {
    const inscription = await this.inscriptions.trouverParId(enrollmentId)
    if (!inscription || inscription.userId !== actor.userId) {
      throw new NotFoundError('Inscription introuvable.')
    }
    
    const leconVisee = await this.progressions.trouverLeconDansCours(lessonId, inscription.courseId)
    if (!leconVisee) {
      throw new NotFoundError('Lecon introuvable dans cette cours.')
    }

    const progressionActuelle = await this.progressions.trouver(enrollmentId, lessonId)
    const progressionEnregistree = progressionActuelle
      ? await this.progressions.mettreAJour(progressionActuelle, status)
      : await this.progressions.creer(enrollmentId, lessonId, status)
       return progressionEnregistree.toSafeJSON()
  }

  private async creerInscription(courseId: string, userId: string) {
    const inscriptionExistante = await this.inscriptions.trouver(courseId, userId)
    if (inscriptionExistante) {
      throw new ConflictError('Deja inscrit a ce cours.', undefined, 'ALREADY_ENROLLED')
    }
    // const nouvelleInscription = await this.inscriptions.creer(courseId, userId)
    // return nouvelleInscription.toSafeJSON()
    try {
  const nouvelleInscription = await this.inscriptions.creer(courseId, userId)
  return nouvelleInscription.toSafeJSON()
} catch (erreur) 
 {
  if (erreur instanceof UniqueConstraintError) {
    throw new ConflictError('Deja inscrit a ce cours.', undefined, 'ALREADY_ENROLLED')
  }
  throw erreur} }

  async topEtudiants(rang: number) {
    const classement = await this.inscriptions.classerEtudiantsParInscriptions(rang)
    return classement.map((etudiant) => ({
      name: etudiant.name,
      email: etudiant.email,
      nombre_inscriptions: Number(etudiant.nombre_inscriptions),
    }))
  }
}