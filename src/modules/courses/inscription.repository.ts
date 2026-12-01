import { col, fn } from 'sequelize'
import { Course } from './course.model.js'
import { User } from '../users/user.model.js'
import { QueryTypes } from 'sequelize'
import { sequelize } from '../../database/sequelize.js'
import { Enrollment, type EnrollmentStatus } from './inscription.model.js'
export class InscriptionRepository {

  trouver(courseId: string, userId: string) {
    return Enrollment.findOne({ where: { courseId, userId } })
  }

  /** Par défaut une inscription est une DEMANDE (pending) ; le prof peut en créer une déjà acceptée. */
  creer(courseId: string, userId: string, review?: { reviewerId: string }) {
    return Enrollment.create({
      courseId,
      userId,
      ...(review
        ? { status: 'approved' as const, reviewedAt: new Date(), reviewedBy: review.reviewerId }
        : { status: 'pending' as const }),
    })
  }

  trouverParId(id: string) {
    return Enrollment.findByPk(id)
  }

//     listerParCours(courseId: string, page: number, perPage: number) {
//     return Enrollment.findAndCountAll({
//         where: { courseId },
//         include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
//         limit: perPage,
//         offset: (page - 1) * perPage,
//         order: [['createdAt', 'DESC']],
//     })
//  }
  listerParCours(courseId: string, page: number, perPage: number, status?: EnrollmentStatus) {
    return Enrollment.findAndCountAll({
      where: { courseId, ...(status ? { status } : {}) },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      limit: perPage,
      offset: (page - 1) * perPage,
      order: [['createdAt', 'DESC']],
    })
  }

  /**
   * Demandes d'inscription sur les cours d'un professeur (teacherId) ou sur tous les cours (admin).
   * Sert à l'écran « demandes à valider » du professeur.
   */
  listerDemandes(
    input: { teacherId?: string; status: EnrollmentStatus; page: number; perPage: number },
  ) {
    return Enrollment.findAndCountAll({
      where: { status: input.status },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        {
          model: Course,
          as: 'course',
          required: true,
          ...(input.teacherId ? { where: { teacherId: input.teacherId } } : {}),
        },
      ],
      distinct: true,
      limit: input.perPage,
      offset: (input.page - 1) * input.perPage,
      order: [['createdAt', 'ASC']],
    })
  }
  listerParApprenant(userId: string) {
    return Enrollment.findAll({
      where: { userId },
      include: [{ model: Course, as: 'course' }],
      order: [['createdAt', 'DESC']],
    })
  }

  /** Change la décision (acceptée / refusée) et garde la trace de qui l'a prise et quand. */
  decider(enrollment: Enrollment, status: EnrollmentStatus, reviewerId: string) {
    return enrollment.update({ status, reviewedAt: new Date(), reviewedBy: reviewerId })
  }

  /** Un apprenant refusé peut refaire une demande : on repasse en attente. */
  redemander(enrollment: Enrollment) {
    return enrollment.update({ status: 'pending', reviewedAt: null, reviewedBy: null })
  }

  trouverParIdAvecCours(id: string) {
    return Enrollment.findByPk(id, { include: [{ model: Course, as: 'course' }] })
  }

   classerEtudiantsParInscriptions(rang: number) {
    return sequelize.query<{ name: string; email: string; nombre_inscriptions: number }>(
      `SELECT u.name, u.email, COUNT(e.id) AS nombre_inscriptions
       FROM enrollments e
       JOIN users u ON u.id = e.user_id
       GROUP BY u.id, u.name, u.email
       ORDER BY nombre_inscriptions DESC, u.name ASC
       LIMIT :rang`,
      { replacements: { rang }, type: QueryTypes.SELECT },
    )
  }
}