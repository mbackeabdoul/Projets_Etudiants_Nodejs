import { col, fn } from 'sequelize'
import { Course } from './course.model.js'
import { Enrollment } from './inscription.model.js'
import { User } from '../users/user.model.js'
import { QueryTypes } from 'sequelize'
import { sequelize } from '../../database/sequelize.js'
export class InscriptionRepository {

  trouver(courseId: string, userId: string) {
    return Enrollment.findOne({ where: { courseId, userId } })
  }

  creer(courseId: string, userId: string) {
    return Enrollment.create({ courseId, userId })
  }

  trouverParId(id: string) {
    return Enrollment.findByPk(id)
  }

    listerParCours(courseId: string, page: number, perPage: number) {
    return Enrollment.findAndCountAll({
        where: { courseId },
        include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
        limit: perPage,
        offset: (page - 1) * perPage,
        order: [['createdAt', 'DESC']],
    })
 }

  listerParApprenant(userId: string) {
    return Enrollment.findAll({
      where: { userId },
      include: [{ model: Course, as: 'course' }],
      order: [['createdAt', 'DESC']],
    })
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