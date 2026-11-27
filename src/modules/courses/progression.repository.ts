import { Lesson } from './lecon.model.js'
import { CourseModule } from './module.model.js'
import { LessonProgression, type ProgressionStatus } from './progression.model.js'

export class ProgressionRepository {
  trouverLeconDansCours(lessonId: string, courseId: string) {
    return Lesson.findOne({
      where: { id: lessonId },
      include: [{ model: CourseModule, as: 'module',
         where: { courseId }, required: true }],
    })
  }

  trouver(enrollmentId: string, lessonId: string) {
    return LessonProgression.findOne({ where: { enrollmentId, lessonId } })
  }

  creer(enrollmentId: string, lessonId: string, status: ProgressionStatus) {
    return LessonProgression.create({
      enrollmentId,
      lessonId,
      status,
      completedAt: status === 'completed' ? new Date() : null,
    })
  }

        mettreAJour(progression: LessonProgression, status: ProgressionStatus) {
        const dejaTerminee = progression.status === 'completed'
        return progression.update({
            status,
            completedAt: status !== 'completed' ? null : dejaTerminee ? progression.completedAt : new Date(),
        })
        }
}