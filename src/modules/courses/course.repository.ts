import { Op, type WhereOptions } from 'sequelize'
import { Course, type CourseStatus } from './course.model.js'
import { CourseModule } from './module.model.js'
import { Lesson } from './lecon.model.js'
export interface CreateCourseRecord {
  title: string
  description?: string | null
  imageUrl?: string | null
  teacherId: string
}

export interface UpdateCourseRecord {
  title?: string
  description?: string | null
  imageUrl?: string | null
  imagePublicId?: string | null
}

export interface ListCoursesInput {
  page: number
  perPage: number
  status?: CourseStatus
  teacherId?: string
  search?: string
}

export interface CreateModuleRecord {
  courseId: string
  title: string
  position: number
}

export interface CreateLessonRecord {
  moduleId: string
  title: string
  content: string
  position: number
}
export class CourseRepository {
  findById(id: string): Promise<Course | null> {
    return Course.findByPk(id)
  }

  create(data: CreateCourseRecord): Promise<Course> {
    return Course.create(data)
  }

//   update(course: Course, data: { title?: string; description?: string | null }): Promise<Course> {
//   return course.update(data)
// }
  update(course: Course, data: UpdateCourseRecord): Promise<Course> {
    return course.update(data)
  }
  /** Modules (triés) + leçons (triées) d'un cours, en une seule requête. */
  findContent(courseId: string): Promise<CourseModule[]> {
    return CourseModule.findAll({
      where: { courseId },
      include: [{ model: Lesson, as: 'lessons' }],
      order: [
        ['position', 'ASC'],
        [{ model: Lesson, as: 'lessons' }, 'position', 'ASC'],
      ],
    })
  }

    countLessons(courseId: string): Promise<number> {
    return Lesson.count({
      include: [{ model: CourseModule, as: 'module', where: { courseId }, required: true }],
    })
  }
updateStatus(course: Course, status: CourseStatus, publishedAt?: Date): Promise<Course> {
  return course.update({ status, ...(publishedAt ? { publishedAt } : {}) })
}


  list(input: ListCoursesInput) {
    const where: WhereOptions = {
      ...(input.status ? { status: input.status } : {}),
      ...(input.teacherId ? { teacherId: input.teacherId } : {}),

      // ...(input.search
      //   ? {
      //       [Op.or]: [
      //         { title: { [Op.like]: `%${input.search}%` } },
      //         { description: { [Op.like]: `%${input.search}%` } },
      //       ],
      //     }
      //   : {}),  
        }

    return Course.findAndCountAll({
      where,
      limit: input.perPage,
      offset: (input.page - 1) * input.perPage,
      order: [['createdAt', 'DESC']],
    })

    

  }

  async remove(course: Course): Promise<void> {
  await course.destroy()
}

findLastModule(courseId: string): Promise<CourseModule | null> {
  return CourseModule.findOne({ where: { courseId }, order: [['position', 'DESC']] })
}

findModuleAtPosition(courseId: string, position: number): Promise<CourseModule | null> {
  return CourseModule.findOne({ where: { courseId, position } })
}

createModule(data: CreateModuleRecord): Promise<CourseModule> {
  return CourseModule.create(data)
}


findModuleInCourse(moduleId: string, courseId: string): Promise<CourseModule | null> {
  return CourseModule.findOne({ where: { id: moduleId, courseId } })
}

findLastLesson(moduleId: string): Promise<Lesson | null> {
  return Lesson.findOne({ where: { moduleId }, order: [['position', 'DESC']] })
}

findLessonAtPosition(moduleId: string, position: number): Promise<Lesson | null> {
  return Lesson.findOne({ where: { moduleId, position } })
}

createLesson(data: CreateLessonRecord): Promise<Lesson> {
  return Lesson.create(data)
}
}