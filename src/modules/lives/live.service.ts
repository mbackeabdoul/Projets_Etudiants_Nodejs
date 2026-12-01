import { randomBytes, randomUUID } from 'node:crypto'
import { UniqueConstraintError } from 'sequelize'
import { env } from '../../config/env.js'
import { ForbiddenError, NotFoundError } from '../../shared/errors.js'
import type { Actor } from '../courses/course.service.js'
import type { Live, LiveAccessType, LiveStatus } from './live.model.js'
import { LiveRepository } from './live.repository.js'

const TENTATIVES_CODE_PUBLIC = 3

export interface PlanLiveInput {
  title: string
  description?: string | null
  scheduledAt?: Date
  accessType: LiveAccessType
}

function genererCodePublic(): string {
  return randomBytes(9).toString('base64url')
}

function presenterLive(live: Live) {
  return {
    ...live.toSafeJSON(),
    public_link: live.publicCode ? `${env.FRONTEND_URL}/live/${live.publicCode}` : null,
  }
}

export class LiveService {
  constructor(private readonly lives = new LiveRepository()) {}

  /** Le prof planifie un live. Seuls les accès par lien public reçoivent un code. */
  async planifier(actor: Actor, input: PlanLiveInput) {
    const aUnLienPublic = input.accessType !== 'followers'

    for (let tentative = 1; tentative <= TENTATIVES_CODE_PUBLIC; tentative++) {
      try {
        const live = await this.lives.create({
          teacherId: actor.userId,
          title: input.title,
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.scheduledAt ? { scheduledAt: input.scheduledAt } : {}),
          accessType: input.accessType,
          roomName: `live-${randomUUID()}`,
          publicCode: aUnLienPublic ? genererCodePublic() : null,
        })
        return presenterLive(live)
      } catch (erreur) {
        const collisionDeCode = erreur instanceof UniqueConstraintError
        if (!collisionDeCode || tentative === TENTATIVES_CODE_PUBLIC) throw erreur
      }
    }
    throw new Error('Impossible de générer un code public pour le live.')
  }

  /** Un professeur voit ses lives, l'admin voit tous les lives. */
  async listerMesLives(
    actor: Actor,
    input: { page: number; perPage: number; status?: LiveStatus },
  ) {
    const resultat = await this.lives.list({
      page: input.page,
      perPage: input.perPage,
      ...(input.status ? { status: input.status } : {}),
      ...(actor.role === 'teacher' ? { teacherId: actor.userId } : {}),
    })

    return {
      lives: resultat.rows.map(presenterLive),
      pagination: {
        page: input.page,
        per_page: input.perPage,
        total: resultat.count,
        total_pages: Math.ceil(resultat.count / input.perPage),
      },
    }
  }

  async voir(actor: Actor, liveId: string) {
    const live = await this.lives.findById(liveId)
    if (!live) throw new NotFoundError('Live introuvable.')

    const estSonProprietaire = live.teacherId === actor.userId
    if (actor.role !== 'admin' && !estSonProprietaire) {
      throw new ForbiddenError('Ce live appartient à un autre professeur.', 'NOT_LIVE_OWNER')
    }
    return presenterLive(live)
  }
}