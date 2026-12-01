import { ConflictError, ForbiddenError, NotFoundError } from '../../shared/errors.js'
import { UserRepository } from '../users/user.repository.js'
import type { Actor } from './course.service.js'
import { CourseRepository } from './course.repository.js'
import { InscriptionRepository } from './inscription.repository.js'
import type { EnrollmentStatus } from './inscription.model.js'
import type { ProgressionStatus } from './progression.model.js'
import { ProgressionRepository } from './progression.repository.js'
import { UniqueConstraintError } from 'sequelize'
import { logger } from '../../config/logger.js'
import { createMailService, type IMailService } from '../auth/mail.service.js'

export class InscriptionService {
  constructor(
    private readonly courses = new CourseRepository(),
    private readonly inscriptions = new InscriptionRepository(),
    private readonly progressions = new ProgressionRepository(),
    private readonly users = new UserRepository(),
    private readonly mail: IMailService = createMailService(),
  ) {}

  /**
   * L'apprenant DEMANDE à s'inscrire : l'inscription est créée « pending » et ne donne accès
   * aux modules suivants qu'une fois acceptée par le professeur.
   */
  async sInscrire(actor: Actor, courseId: string) {
    const course = await this.courses.findById(courseId)
    if (!course || course.status !== 'published') {
      throw new NotFoundError('Cours introuvable.')
    }

    const existante = await this.inscriptions.trouver(courseId, actor.userId)
    if (existante) {
      if (existante.status === 'approved') {
        throw new ConflictError('Deja inscrit a ce cours.', undefined, 'ALREADY_ENROLLED')
      }
      if (existante.status === 'pending') {
        throw new ConflictError(
          'Votre demande est deja en attente de validation.',
          undefined,
          'ENROLLMENT_PENDING',
        )
      }
      // refusée : l'apprenant a le droit de redemander
      return (await this.inscriptions.redemander(existante)).toSafeJSON()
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
    // Le professeur inscrit lui-même l'apprenant : pas besoin de demande, c'est accepté d'office.
     const existante = await this.inscriptions.trouver(courseId, userId)
    if (existante) {
      if (existante.status === 'approved') {
        throw new ConflictError('Deja inscrit a ce cours.', undefined, 'ALREADY_ENROLLED')
      }
      const acceptee = await this.inscriptions.decider(existante, 'approved', actor.userId)
      await this.prevenirApprenant(userId, course, 'approved')
      return acceptee.toSafeJSON()
    }
    const creee = await this.creerInscription(courseId, userId, actor.userId)
    await this.prevenirApprenant(userId, course, 'approved')
    return creee
  }

  async listerInscrits(
    actor: Actor,
    courseId: string,
    input: { page: number; perPage: number; status?: EnrollmentStatus },
  ) {
    const course = await this.courses.findById(courseId)
    if (!course || (actor.role !== 'admin' && course.teacherId !== actor.userId)) {
      throw new NotFoundError('Cours introuvable.')
    }
    const pageInscrits = await this.inscriptions.listerParCours(
      courseId,
      input.page,
      input.perPage,
      input.status,
    )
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

  /** Demandes d'inscription sur les cours du professeur (tous les cours pour un admin). */
  async listerDemandes(
    actor: Actor,
    input: { page: number; perPage: number; status: EnrollmentStatus },
  ) {
    const page = await this.inscriptions.listerDemandes({
      ...(actor.role === 'admin' ? {} : { teacherId: actor.userId }),
      status: input.status,
      page: input.page,
      perPage: input.perPage,
    })
    return {
      demandes: page.rows.map((inscription) => inscription.toSafeJSON()),
      pagination: {
        page: input.page,
        per_page: input.perPage,
        total: page.count,
        total_pages: Math.ceil(page.count / input.perPage),
      },
    }
  }

  approuver(actor: Actor, enrollmentId: string) {
    return this.decider(actor, enrollmentId, 'approved')
  }

  refuser(actor: Actor, enrollmentId: string) {
    return this.decider(actor, enrollmentId, 'rejected')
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

    if (inscription.status !== 'approved') {
      throw new ForbiddenError(
        "Votre inscription n'a pas encore ete acceptee par le professeur.",
        'ENROLLMENT_NOT_APPROVED',
      )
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

  async topEtudiants(rang: number) {
    const classement = await this.inscriptions.classerEtudiantsParInscriptions(rang)
    return classement.map((etudiant) => ({
      name: etudiant.name,
      email: etudiant.email,
      nombre_inscriptions: Number(etudiant.nombre_inscriptions),
    }))
  }

  /** Accepte ou refuse une inscription. Seul le professeur du cours (ou un admin) peut décider. */
  private async decider(actor: Actor, enrollmentId: string, status: 'approved' | 'rejected') {
    const inscription = await this.inscriptions.trouverParIdAvecCours(enrollmentId)
    const course = inscription?.course
    if (!inscription || !course || (actor.role !== 'admin' && course.teacherId !== actor.userId)) {
      throw new NotFoundError('Inscription introuvable.')
    }
    if (inscription.status === status) {
      throw new ConflictError(
        status === 'approved' ? 'Inscription deja acceptee.' : 'Inscription deja refusee.',
        undefined,
        'ENROLLMENT_ALREADY_REVIEWED',
      )
    }
     const decidee = await this.inscriptions.decider(inscription, status, actor.userId)
    await this.prevenirApprenant(inscription.userId, course, status)
    return decidee.toSafeJSON()
  }

  /**
   * Envoie un email à l'apprenant. Un problème d'envoi ne doit JAMAIS empêcher
   * le professeur de décider : on l'écrit dans les logs et on continue.
   */
  private async prevenirApprenant(
    userId: string,
    course: { id: string; title: string },
    status: 'approved' | 'rejected',
  ) {
    try {
      const apprenant = await this.users.findById(userId)
      if (!apprenant) return
      await this.mail.sendEnrollmentDecision(
        { name: apprenant.name, email: apprenant.email },
        { courseId: course.id, courseTitle: course.title, status },
      )
    } catch (erreur) {
      logger.warn({ erreur, userId }, "Email de décision d'inscription non envoyé")
    }
  }
  
  private async creerInscription(courseId: string, userId: string, reviewerId?: string) {
    const inscriptionExistante = await this.inscriptions.trouver(courseId, userId)
    if (inscriptionExistante) {
      throw new ConflictError('Deja inscrit a ce cours.', undefined, 'ALREADY_ENROLLED')
    }
    try {
      const nouvelleInscription = await this.inscriptions.creer(
        courseId,
        userId,
        reviewerId ? { reviewerId } : undefined,
      )
      return nouvelleInscription.toSafeJSON()
    } catch (erreur) {
      // Deux demandes simultanées : l'index unique (course_id, user_id) protège la base.
      if (erreur instanceof UniqueConstraintError) {
        throw new ConflictError('Deja inscrit a ce cours.', undefined, 'ALREADY_ENROLLED')
      }
      throw erreur
    }
  }
}