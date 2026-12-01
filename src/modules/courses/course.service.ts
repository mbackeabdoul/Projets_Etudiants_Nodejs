import { ConflictError, NotFoundError, ForbiddenError} from '../../shared/errors.js'
import type { UserRole } from '../users/user.model.js'
import type { Course, CourseStatus } from './course.model.js'
// import { CourseRepository } from './course.repository.js'
import { InscriptionRepository } from './inscription.repository.js'
import { CourseRepository, type UpdateCourseRecord } from './course.repository.js'
import { CloudinaryImageStorage, type ImageStorage } from '../../shared/image-storage.js'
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
  constructor(
    private readonly courses = new CourseRepository(),
    private readonly inscriptions = new InscriptionRepository(),
    private readonly images: ImageStorage = new CloudinaryImageStorage(),
  ) {}

// async create(actor: Actor, input: { title: string; description?: string | null }) {
//     const course = await this.courses.create({
//       title: input.title,
//       ...(input.description === undefined ? {} : { description: input.description }),
//       teacherId: actor.userId,
//     })
//     return course.toSafeJSON()
//   }
async create(
    actor: Actor,
    input: { title: string; description?: string | null; imageUrl?: string | null },
  ) {
    const course = await this.courses.create({
      title: input.title,
      ...(input.description === undefined ? {} : { description: input.description }),
      ...(input.imageUrl === undefined ? {} : { imageUrl: input.imageUrl }),
      teacherId: actor.userId,
    })
    return course.toSafeJSON()
  }

  async listPublished(input: { page: number; perPage: number; search?: string }) {
  const result = await this.courses.list({
    page: input.page,
    perPage: input.perPage,
    status: 'published' as const,
    ...(input.search ? { search: input.search } : {}),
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

async showPublished(id: string) {
  const course = await this.courses.findById(id)
  if (!course || course.status !== 'published') {
    throw new NotFoundError('Cours introuvable.')
  }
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

//  async update(actor: Actor, id: string, data: { title?: string; description?: string | null }) {
//   const course = await this.requireOwnedCourse(actor, id)
//   const updated = await this.courses.update(course, data)
//   return updated.toSafeJSON()
// }

  async update(
    actor: Actor,
    id: string,
    data: { title?: string; description?: string | null; imageUrl?: string | null },
  ) {
    const course = await this.requireOwnedCourse(actor, id)
    const changes: UpdateCourseRecord = {
      ...(data.title === undefined ? {} : { title: data.title }),
      ...(data.description === undefined ? {} : { description: data.description }),
    }
    const previousPublicId = course.imagePublicId
    if (data.imageUrl !== undefined) {
      // Un lien collé remplace l'image téléversée : l'ancien fichier Cloudinary n'est plus utile.
      changes.imageUrl = data.imageUrl
      changes.imagePublicId = null
    }
    const updated = await this.courses.update(course, changes)
    if (data.imageUrl !== undefined && previousPublicId) await this.images.remove(previousPublicId)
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
  const totalLecons = await this.courses.countLessons(course.id)
  if (totalLecons === 0) {
    throw new ConflictError(
      'Ajoutez au moins un module avec une leçon avant de publier.',
      undefined,
      'COURSE_EMPTY',
    )
  }
  const updated = await this.courses.updateStatus(
    course,
    'published',
    course.publishedAt === null ? new Date() : undefined,
  )
  return updated.toSafeJSON()
}

  /**
   * Contenu d'un cours (modules + leçons) adapté à celui qui regarde :
   * - le professeur du cours / un admin / un apprenant dont l'inscription est ACCEPTÉE voient tout ;
   * - tous les autres (visiteur, apprenant non inscrit ou en attente) voient le contenu complet
   *   du PREMIER module seulement. Les autres modules montrent leur titre et la liste de leurs
   *   leçons, mais jamais le contenu (locked = true).
   */
  // async getContent(actor: Actor | null, courseId: string) {
  //   const course = await this.courses.findById(courseId)
  //   if (!course) throw new NotFoundError('Cours introuvable.')

  //   const isManager =
  //     actor !== null &&
  //     (actor.role === 'admin' || (actor.role === 'teacher' && course.teacherId === actor.userId))
  //   if (!isManager && course.status !== 'published') {
  //     throw new NotFoundError('Cours introuvable.')
  //   }

  //   const enrollment =
  //     actor?.role === 'learner' ? await this.inscriptions.trouver(courseId, actor.userId) : null
  //   const canViewAll = isManager || enrollment?.status === 'approved'

  //   const modules = await this.courses.findContent(courseId)
  //   return {
  //     course: course.toSafeJSON(),
  //     access: {
  //       level: canViewAll ? ('full' as const) : ('preview' as const),
  //       is_manager: isManager,
  //       enrollment_status: enrollment?.status ?? ('none' as const),
  //       enrollment_id: enrollment?.id ?? null,
  //     },
  //     modules: modules.map((courseModule, index) => {
  //       const isPreview = index === 0
  //       const locked = !canViewAll && !isPreview
  //       return {
  //         ...courseModule.toSafeJSON(),
  //         is_preview: isPreview,
  //         locked,
  //         lessons: (courseModule.lessons ?? []).map((lesson) =>
  //           locked
  //             ? {
  //                 id: lesson.id,
  //                 module_id: lesson.moduleId,
  //                 title: lesson.title,
  //                 position: lesson.position,
  //               }
  //             : lesson.toSafeJSON(),
  //         ),
  //       }
  //     }),
  //   }
  // }


async getContent(actor: Actor | null, courseId: string) {
  const course = await this.courses.findById(courseId)
  if (!course) {
    throw new NotFoundError('Cours introuvable.')
  }

  const isManager =
    actor !== null &&
    (actor.role === 'admin' || (actor.role === 'teacher' && course.teacherId === actor.userId))

  const enrollment =
    actor !== null && actor.role === 'learner'
      ? await this.inscriptions.trouver(courseId, actor.userId)
      : null

  // Un cours non publié (brouillon ou archivé) reste visible par son prof, un admin
  // et un apprenant qui a une inscription : archiver un cours ne coupe pas l'accès des inscrits.
  if (course.status !== 'published' && !isManager && !enrollment) {
    throw new NotFoundError('Cours introuvable.')
  }

  const canViewAll = isManager || (enrollment !== null && enrollment.status === 'approved')

  const modules = await this.courses.findContent(courseId)
  return {
    course: course.toSafeJSON(),
    access: {
      level: canViewAll ? ('full' as const) : ('preview' as const),
      is_manager: isManager,
      enrollment_status: enrollment ? enrollment.status : ('none' as const),
      enrollment_id: enrollment ? enrollment.id : null,
    },
    modules: modules.map((courseModule, index) => {
      const isPreview = index === 0
      const locked = !canViewAll && !isPreview
      return {
        ...courseModule.toSafeJSON(),
        is_preview: isPreview,
        locked,
        lessons: (courseModule.lessons ?? []).map((lesson) =>
          locked
            ? {
                id: lesson.id,
                module_id: lesson.moduleId,
                title: lesson.title,
                position: lesson.position,
              }
            : lesson.toSafeJSON(),
        ),
      }
    }),
  }
}


  async archive(actor: Actor, id: string) {
    const course = await this.requireOwnedCourse(actor, id)
    const current: CourseStatus = course.status
    if (!ALLOWED_TRANSITIONS[current].includes('archived')) {
      throw new ConflictError(
        `Impossible d'archiver un cours en statut « ${current} ».`,
        undefined,
        'INVALID_STATUS_TRANSITION',
      )
    }
    const updated = await this.courses.updateStatus(course, 'archived')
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

  /** Image envoyée en fichier (Cloudinary). Remplace l'image précédente. */
  async uploadImage(actor: Actor, courseId: string, file: Buffer) {
    const course = await this.requireOwnedCourse(actor, courseId)
    const stored = await this.images.upload(file, course.id)
    const previousPublicId = course.imagePublicId
    const updated = await this.courses.update(course, {
      imageUrl: stored.url,
      imagePublicId: stored.publicId,
    })
    if (previousPublicId) await this.images.remove(previousPublicId)
    return updated.toSafeJSON()
  }

  async removeImage(actor: Actor, courseId: string) {
    const course = await this.requireOwnedCourse(actor, courseId)
    const previousPublicId = course.imagePublicId
    const updated = await this.courses.update(course, { imageUrl: null, imagePublicId: null })
    if (previousPublicId) await this.images.remove(previousPublicId)
    return updated.toSafeJSON()
  }


}