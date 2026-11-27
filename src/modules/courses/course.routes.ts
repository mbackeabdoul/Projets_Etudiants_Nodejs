import { Router } from 'express'
import { authenticate, authorize} from '../../middlewares/authenticate.js'
import { validateBody, validateParams, validateQuery } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'
import { CourseController } from './course.controller.js'
import {
  courseIdParamsSchema,
  createCourseSchema,
  listCoursesSchema,
  updateCourseSchema,
  updateCourseStatusSchema,
  createModuleSchema,
  createLessonSchema,
  moduleParamsSchema,
  listAllCoursesSchema
} from './course.schema.js'

export const testRouter = Router()

// testRouter.get(
//   '/courses',
//   validateQuery(listAllCoursesSchema),
//   asyncHandler(CourseController.indexAll),
// )
// testRouter.get('/courses', validateQuery(listAllCoursesSchema), asyncHandler(CourseController.indexAll))

export const courseRouter = Router()
courseRouter.use(authenticate)
// courseRouter.use(authenticate, requireVerifiedEmail)

courseRouter.get(
  '/', validateQuery(listCoursesSchema), 
  asyncHandler(CourseController.index)
)
courseRouter.get(
  '/:id', 
  validateParams(courseIdParamsSchema), 
  asyncHandler(CourseController.show)
)

courseRouter.post(
  '/',
  authorize('teacher', 'admin'),
  validateBody(createCourseSchema),
  asyncHandler(CourseController.create),
)
courseRouter.patch(
  '/:id',
  authorize('teacher', 'admin'),
  validateParams(courseIdParamsSchema),
  validateBody(updateCourseSchema),
  asyncHandler(CourseController.update),
)

courseRouter.post(
  '/:id/publish',
  authorize('teacher', 'admin'),
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.publish),
)
courseRouter.delete(
  '/:id',
  authorize('teacher', 'admin'),
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.remove),
)

courseRouter.post(
  '/:id/modules',
  authorize('teacher', 'admin'),
  validateParams(courseIdParamsSchema),
  validateBody(createModuleSchema),
  asyncHandler(CourseController.addModule),
)

courseRouter.post(
  '/:id/modules/:moduleId/lessons',
  authorize('teacher', 'admin'),
  validateParams(moduleParamsSchema),
  validateBody(createLessonSchema),
  asyncHandler(CourseController.addLesson),
)

