import type { Request, Response } from 'express'
import { sendSuccess } from '../../shared/api-response.js'
import type { Actor } from '../courses/course.service.js'
import type { LiveAccessType, LiveStatus } from './live.model.js'
import { LiveService } from './live.service.js'

const service = new LiveService()

function actorOf(request: Request): Actor {
  return { userId: request.auth!.userId, role: request.auth!.role }
}

export const LiveController = {
  async plan(request: Request, response: Response) {
    const body = request.validated?.body as {
      title: string
      description?: string | null
      scheduled_at?: string
      access_type: LiveAccessType
    }

    const live = await service.planifier(actorOf(request), {
      title: body.title,
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.scheduled_at ? { scheduledAt: new Date(body.scheduled_at) } : {}),
      accessType: body.access_type,
    })
    return sendSuccess(response, live, 201)
  },

  async index(request: Request, response: Response) {
    const query = request.validated?.query as {
      page: number
      per_page: number
      status?: LiveStatus
    }

    const resultat = await service.listerMesLives(actorOf(request), {
      page: query.page,
      perPage: query.per_page,
      ...(query.status ? { status: query.status } : {}),
    })
    return sendSuccess(response, resultat.lives, 200, resultat.pagination)
  },

  async show(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: string }
    const live = await service.voir(actorOf(request), id)
    return sendSuccess(response, live)
  },
}