import { Router } from 'express'
import { authenticate, authorize} from '../../middlewares/authenticate.js'
import { validateBody, validateParams, validateQuery } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'
import { InscriptionController } from './inscription.controller.js'
import {
  coursParamsSchema,
  inscrireApprenantSchema,
  listerInscritsSchema,
  majProgressionSchema,
  progressionParamsSchema,
  topApprenantsParamsSchema,
} from './inscription.schema.js'

export const inscriptionRouter = Router()

// const connecte = [authenticate]



inscriptionRouter.post(
  '/courses/:courseId/enroll',
  authenticate,
  authorize('learner'),
  validateParams(coursParamsSchema),
  asyncHandler(InscriptionController.sInscrire),
)

inscriptionRouter.get(
  '/courses/:courseId/enrollments',
  authenticate,
  authorize('teacher', 'admin'),
  validateParams(coursParamsSchema),
  validateQuery(listerInscritsSchema),
  asyncHandler(InscriptionController.listerInscrits),
)

inscriptionRouter.post(
  '/courses/:courseId/enrollments',
  authenticate,
  authorize('teacher', 'admin'),
  validateParams(coursParamsSchema),
  validateBody(inscrireApprenantSchema),
  asyncHandler(InscriptionController.inscrireApprenant),
)

inscriptionRouter.get(
  '/enrollments/me',
  authenticate,
  authorize('learner'),
  asyncHandler(InscriptionController.mesInscriptions),
)

inscriptionRouter.put(
  '/enrollments/:enrollmentId/lessons/:lessonId/progress',
  authenticate,
  authorize('learner'),
  validateParams(progressionParamsSchema),
  validateBody(majProgressionSchema),
  asyncHandler(InscriptionController.majProgression),
);

inscriptionRouter.get(
  '/top/:rang',
  authenticate,
  authorize('teacher', 'admin'),
  validateParams(topApprenantsParamsSchema),
  asyncHandler(InscriptionController.topEtudiants),
)