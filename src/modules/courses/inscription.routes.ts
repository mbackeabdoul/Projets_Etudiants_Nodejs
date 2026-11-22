import { Router } from 'express'
import { authenticate, authorize, requireVerifiedEmail } from '../../middlewares/authenticate.js'
import { validateBody, validateParams, validateQuery } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'
import { InscriptionController } from './inscription.controller.js'
import {
  coursParamsSchema,
  inscrireApprenantSchema,
  listerInscritsSchema,
  majProgressionSchema,
  progressionParamsSchema,
} from './inscription.schema.js'

export const inscriptionRouter = Router()

const connecte = [authenticate, requireVerifiedEmail]

inscriptionRouter.post(
  '/courses/:courseId/enroll',
  ...connecte,
  authorize('learner'),
  validateParams(coursParamsSchema),
  asyncHandler(InscriptionController.sInscrire),
)

inscriptionRouter.get(
  '/courses/:courseId/enrollments',
  ...connecte,
  authorize('teacher', 'admin'),
  validateParams(coursParamsSchema),
  validateQuery(listerInscritsSchema),
  asyncHandler(InscriptionController.listerInscrits),
)

inscriptionRouter.post(
  '/courses/:courseId/enrollments',
  ...connecte,
  authorize('teacher', 'admin'),
  validateParams(coursParamsSchema),
  validateBody(inscrireApprenantSchema),
  asyncHandler(InscriptionController.inscrireApprenant),
)

inscriptionRouter.get(
  '/enrollments/me',
  ...connecte,
  authorize('learner'),
  asyncHandler(InscriptionController.mesInscriptions),
)

inscriptionRouter.put(
  '/enrollments/:enrollmentId/lessons/:lessonId/progress',
  ...connecte,
  authorize('learner'),
  validateParams(progressionParamsSchema),
  validateBody(majProgressionSchema),
  asyncHandler(InscriptionController.majProgression),
)