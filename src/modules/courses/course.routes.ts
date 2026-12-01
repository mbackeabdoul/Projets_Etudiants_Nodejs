import { Router } from 'express'
import { authenticate, authorize} from '../../middlewares/authenticate.js'
import { validateBody, validateParams, validateQuery } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'
import { CourseController } from './course.controller.js'
import { receiveImage } from '../../middlewares/upload.js'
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
// courseRouter.use(authenticate, requireVerifiedEmail)
courseRouter.get(
  '/public',
  validateQuery(listCoursesSchema),
  asyncHandler(CourseController.indexPublic),
)

courseRouter.get(
  '/public/:id',
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.showPublic),
)

// Aperçu pour un visiteur non connecté : premier module seulement
courseRouter.get(
  '/public/:id/content',
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.contentPublic),
)

courseRouter.use(authenticate)

// Déplacée sous authenticate : le contrôleur lit request.auth,
// sans jeton elle plantait en 500.
courseRouter.get(
  '/', validateQuery(listCoursesSchema), 
  asyncHandler(CourseController.index)
)

// Contenu selon les droits : apprenant accepté, professeur du cours ou admin voient tout
courseRouter.get(
  '/:id/content',
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.content),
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

courseRouter.post(
  '/:id/archive',
  authorize('teacher', 'admin'),
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.archive),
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
// Image de couverture : fichier (multipart, champ « image ») ou lien via PATCH /:id { image_url }
courseRouter.post(
  '/:id/image',
  authorize('teacher', 'admin'),
  validateParams(courseIdParamsSchema),
  receiveImage,
  asyncHandler(CourseController.uploadImage),
)

courseRouter.delete(
  '/:id/image',
  authorize('teacher', 'admin'),
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.removeImage),
)