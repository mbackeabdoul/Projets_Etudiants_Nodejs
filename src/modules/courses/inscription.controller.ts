import type { Request, Response } from 'express'
import { sendSuccess } from '../../shared/api-response.js'
import type { Actor } from './course.service.js'
import { InscriptionService } from './inscription.service.js'
import type { ProgressionStatus } from './progression.model.js'

const service = new InscriptionService()

function acteurDe(request: Request): Actor {
  return {
     userId:request.auth!.userId, 
     role: request.auth!.role 
    }
}

export const InscriptionController = {

  async topEtudiants(request: Request, response: Response) {
    const { rang } = request.validated?.params as { rang: number }
    return sendSuccess(response, await service.topEtudiants(rang))
  },

  async sInscrire(request: Request, response: Response) {
    const { courseId } = request.validated?.params as { courseId: string }
    return sendSuccess(response, await service.sInscrire(acteurDe(request), courseId), 201)
  },

  async inscrireApprenant(request: Request, response: Response) {
    const { courseId } = request.validated?.params as { courseId: string }
    const { user_id: apprenantId } = request.validated?.body as { user_id: string }
    const inscription = await service.inscrireApprenant(acteurDe(request), courseId, apprenantId)
    return sendSuccess(response, inscription, 201)
  },

  async listerInscrits(request: Request, response: Response) {
    const { courseId } = request.validated?.params as { courseId: string }
    const filtres = request.validated?.query as { page: number; per_page: number }
    const pageInscrits = await service.listerInscrits(acteurDe(request), courseId, {
      page: filtres.page,
      perPage: filtres.per_page,
    })
    return sendSuccess(response, pageInscrits.inscrits, 200, pageInscrits.pagination)
  },

  async mesInscriptions(request: Request, response: Response) {
    return sendSuccess(response, await service.mesInscriptions(acteurDe(request)))
  },

  async majProgression(request: Request, response: Response) {
    const { enrollmentId, lessonId } = request.validated?.params as {
      enrollmentId: string
      lessonId: string
    }
    const { status } = request.validated?.body as { status: ProgressionStatus }
    const progression = await service.majProgression(
      acteurDe(request),
      enrollmentId,
      lessonId,
      status,
    )
    return sendSuccess(response, progression)
  },




}