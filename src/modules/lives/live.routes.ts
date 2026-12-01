import { Router } from 'express'
import { authenticate, authorize } from '../../middlewares/authenticate.js'
import { validateBody, validateParams, validateQuery } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'
import { LiveController } from './live.controller.js'
import { listLivesSchema, liveIdParamsSchema, planLiveSchema } from './live.schema.js'

export const liveRouter = Router()

// Les routes publiques (rejoindre par lien) viendront AVANT cette ligne.
liveRouter.use(authenticate)

liveRouter.post(
  '/',
  authorize('teacher', 'admin'),
  validateBody(planLiveSchema),
  asyncHandler(LiveController.plan),
)

liveRouter.get(
  '/',
  authorize('teacher', 'admin'),
  validateQuery(listLivesSchema),
  asyncHandler(LiveController.index),
)

liveRouter.get(
  '/:id',
  authorize('teacher', 'admin'),
  validateParams(liveIdParamsSchema),
  asyncHandler(LiveController.show),
)