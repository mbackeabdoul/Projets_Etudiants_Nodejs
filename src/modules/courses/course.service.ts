import { ConflictError, NotFoundError, ForbiddenError} from '../../shared/errors.js'
import type { UserRole } from '../users/user.model.js'
import type { Course, CourseStatus } from './course.model.js'
import { CourseRepository } from './course.repository.js'

const ALLOWED_TRANSITIONS: Record<CourseStatus, CourseStatus[]> = {
  draft: ['published'],
  published: ['archived'],
  archived: ['published'],
}

export interface Actor {
  userId: string
  role: UserRole
}


// function formaterCours(cours: Course) {
//   return {
//     id: cours.id,
//     titre: cours.title,
//     description: cours.description,
//     statut: cours.status,
//     publie: cours.status === 'published',
//     date_publication: cours.publishedAt,
//     cree_le: cours.createdAt,
//   }
// }

export class CourseService {
  constructor(private readonly courses = new CourseRepository()) {}


async create(actor: Actor, input: { title: string; description?: string | null }) {
    const course = await this.courses.create({
      title: input.title,
      ...(input.description === undefined ? {} : { description: input.description }),
      teacherId: actor.userId,
    })
    return course.toSafeJSON()
  }

  async list(
    actor: Actor,
    input: { page: number; perPage: number; status?: CourseStatus; search?: string },
  ) {
    const result = await this.courses.list({
      page: input.page,
      perPage: input.perPage,
      ...(input.search ? { search: input.search } : {}),
      ...(actor.role === 'learner'
        ? { status: 'published' as const }
        : input.status
          ? { status: input.status }
          : {}),
      ...(actor.role === 'teacher' ? { teacherId: actor.userId } : {}),
    })
    return {
      courses: result.rows.map((course) => course.toSafeJSON()),
      pagination: {
        page: input.page,
        per_page: input.perPage,
        total: result.count,
        total_pages: Math.ceil(result.count / input.perPage),
      },
    }
  }

  async listAll(input: { page: number; perPage: number }) {
  const resultat = await this.courses.list({ page: input.page, perPage: input.perPage })
  return {
    data: resultat.rows.map((cours) => cours.toSafeJSON()),
    extra: {
      page: input.page,
      per_page: input.perPage,
      total: resultat.count,
      total_pages: Math.ceil(resultat.count / input.perPage),
    },
  }
}

  //bi am recherches
  //   async listAll(input: { page: number; perPage: number; search?: string }) {
  //   const pageCours = await this.courses.list({
  //     page: input.page,
  //     perPage: input.perPage,
  //     ...(input.search ? { search: input.search } : {}),
  //   })
  //   return {
  //     cours: pageCours.rows.map((cours) => cours.toSafeJSON()),
  //     pagination: {
  //       page: input.page,
  //       par_page: input.perPage,
  //       total: pageCours.count,
  //       pages_totales: Math.ceil(pageCours.count / input.perPage),
  //     },
  //   }
  // }

// async listAll(input: { page: number; perPage: number }) {
//   const resultat = await this.courses.list({ page: input.page, perPage: input.perPage })
//   return {
//     data: resultat.rows.map((cours) => formaterCours(cours)),
//     extra: {
//       page: input.page,
//       par_page: input.perPage,
//       total: resultat.count,
//       total_pages: Math.ceil(resultat.count / input.perPage),
//     },
//   }
// }

  async show(actor: Actor, id: string) {
    const course = await this.courses.findById(id)
    if (!course || !this.canView(actor, course)) {
      throw new NotFoundError('Cours introuvable.')
    }
    return course.toSafeJSON()
  }

 async update(actor: Actor, id: string, data: { title?: string; description?: string | null }) {
  const course = await this.requireOwnedCourse(actor, id)
  const updated = await this.courses.update(course, data)
  return updated.toSafeJSON()
}

//  async updateStatus(actor: Actor, id: string, status: CourseStatus) {
//   const course = await this.requireOwnedCourse(actor, id)
//   const current: CourseStatus = course.status
//   if (!ALLOWED_TRANSITIONS[current].includes(status)) {

    
//     throw new ConflictError(
//       `Impossible de passer un cours de « ${course.status} » à « ${status} ».`,
//       undefined,
//       'INVALID_STATUS_TRANSITION',
//     )
//   }
//     const firstPublication = status === 'published' && course.publishedAt === null
//   const updated = await this.courses.updateStatus(
//     course,
//     status,
//     firstPublication ? new Date() : undefined,
//   )
//   return updated.toSafeJSON()
// }


async remove(actor: Actor, id: string) {
  const course = await this.requireOwnedCourse(actor, id)
  if (course.status !== 'draft') {
    throw new ConflictError(
      'Seul un cours en brouillon peut être supprime.',
      undefined,
      'COURSE_NOT_DRAFT',
    )
  }
  await this.courses.remove(course)
  return { message: 'Cours supprimé.' }
}


async publish(actor: Actor, id: string) {
  const course = await this.requireOwnedCourse(actor, id)
  const current: CourseStatus = course.status
  if (!ALLOWED_TRANSITIONS[current].includes('published')) {
    throw new ConflictError(
      `Impossible de publier un cours en statut « ${current} ».`,
      undefined,
      'INVALID_STATUS_TRANSITION',
    )
  }
  const updated = await this.courses.updateStatus(
    course,
    'published',
    course.publishedAt === null ? new Date() : undefined,
  )
  return updated.toSafeJSON()
}

async addModule(actor: Actor, courseId: string, input: { title: string; position?: number }) {
  await this.requireOwnedCourse(actor, courseId)

  let position = input.position
  if (position === undefined) {
    const last = await this.courses.findLastModule(courseId)
    position = last ? last.position + 1 : 1
  } else if (await this.courses.findModuleAtPosition(courseId, position)) {
    throw new ConflictError(
      `La position ${position} est déjà utilisée dans ce cours.`,
      undefined,
      'MODULE_POSITION_TAKEN',
    )
  }

  const created = await this.courses.createModule({ courseId, title: input.title, position })
  return created.toSafeJSON()
}
async addLesson(
  actor: Actor,
  courseId: string,
  moduleId: string,
  input: { title: string; content: string; position?: number },
) {
  await this.requireOwnedCourse(actor, courseId)

  const courseModule = await this.courses.findModuleInCourse(moduleId, courseId)
  if (!courseModule) {
    throw new NotFoundError('Module introuvable.')
  }

  let position = input.position
  if (position === undefined) {
    const last = await this.courses.findLastLesson(moduleId)
    position = last ? last.position + 1 : 1
  } else if (await this.courses.findLessonAtPosition(moduleId, position)) {
    throw new ConflictError(
      `La position ${position} est deja utilisée dans ce module.`,
      undefined,
      'LESSON_POSITION_TAKEN',
    )
  }

  const created = await this.courses.createLesson({
    moduleId,
    title: input.title,
    content: input.content,
    position,
  })
  return created.toSafeJSON()
}


 private canView(actor: Actor, course: Course): boolean {
  if (actor.role === 'admin') return true
  if (actor.role === 'teacher') return course.teacherId === actor.userId
  return course.status === 'published'
}

private async requireOwnedCourse(actor: Actor, id: string): Promise<Course> {
  const course = await this.courses.findById(id)
  if (!course || (actor.role !== 'admin' && course.teacherId !== actor.userId)) {
    throw new NotFoundError('Cours introuvable.')
  }
  return course
}


}