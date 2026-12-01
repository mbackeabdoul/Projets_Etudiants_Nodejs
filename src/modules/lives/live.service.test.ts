import { UniqueConstraintError } from 'sequelize'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LiveRepository } from './live.repository.js'
import { planLiveSchema } from './live.schema.js'
import { LiveService } from './live.service.js'

const ID_PROFESSEUR = 'a0000000-0000-4000-8000-000000000002'
const ID_AUTRE_PROFESSEUR = 'a0000000-0000-4000-8000-000000000003'
const ID_LIVE = 'f0000000-0000-4000-8000-000000000009'

const professeur = { userId: ID_PROFESSEUR, role: 'teacher' as const }
const autreProfesseur = { userId: ID_AUTRE_PROFESSEUR, role: 'teacher' as const }
const administrateur = { userId: 'f0000000-0000-4000-8000-000000000008', role: 'admin' as const }

function unLive(codePublic: string | null = 'CodeLiveAbc1') {
  return {
    id: ID_LIVE,
    teacherId: ID_PROFESSEUR,
    publicCode: codePublic,
    toSafeJSON() {
      return { id: ID_LIVE, teacher_id: ID_PROFESSEUR, public_code: codePublic }
    },
  }
}

describe('planLiveSchema', () => {
  const donneesValides = { title: 'Révision du chapitre 3', access_type: 'followers' }

  it('accepte un live sans date', () => {
    expect(planLiveSchema.safeParse(donneesValides).success).toBe(true)
  })

  it('refuse un type d’accès inconnu', () => {
    expect(planLiveSchema.safeParse({ ...donneesValides, access_type: 'prive' }).success).toBe(false)
  })

  it('refuse une date dans le passé', () => {
    const resultat = planLiveSchema.safeParse({ ...donneesValides, scheduled_at: '2020-01-01T10:00:00Z' })
    expect(resultat.success).toBe(false)
  })

  it('accepte une date future', () => {
    const dansUnJour = new Date(Date.now() + 24 * 3600 * 1000).toISOString()
    expect(planLiveSchema.safeParse({ ...donneesValides, scheduled_at: dansUnJour }).success).toBe(true)
  })
})

describe('LiveService', () => {
  afterEach(() => vi.restoreAllMocks())

  it('donne un lien public aux lives public_direct et public_waiting', async () => {
    const creer = vi.spyOn(LiveRepository.prototype, 'create').mockResolvedValue(unLive() as never)

    const live = await new LiveService().planifier(professeur, {
      title: 'Live ouvert',
      accessType: 'public_direct',
    })

    expect(creer.mock.calls[0]![0].publicCode).toMatch(/^[A-Za-z0-9_-]{12}$/)
    expect(creer.mock.calls[0]![0].roomName).toMatch(/^live-/)
    expect(live.public_link).toContain('/live/CodeLiveAbc1')
  })

  it('ne donne pas de code public à un live réservé aux suivis du prof', async () => {
    const creer = vi.spyOn(LiveRepository.prototype, 'create').mockResolvedValue(unLive(null) as never)

    const live = await new LiveService().planifier(professeur, {
      title: 'Live réservé',
      accessType: 'followers',
    })

    expect(creer.mock.calls[0]![0].publicCode).toBeNull()
    expect(live.public_link).toBeNull()
  })

  it('réessaie quand le code public est déjà pris', async () => {
    const creer = vi
      .spyOn(LiveRepository.prototype, 'create')
      .mockRejectedValueOnce(new UniqueConstraintError({}))
      .mockResolvedValueOnce(unLive() as never)

    await new LiveService().planifier(professeur, { title: 'Live ouvert', accessType: 'public_waiting' })

    expect(creer).toHaveBeenCalledTimes(2)
  })

  it('un professeur ne liste que ses propres lives, l’admin les voit tous', async () => {
    const lister = vi
      .spyOn(LiveRepository.prototype, 'list')
      .mockResolvedValue({ rows: [], count: 0 } as never)
    const service = new LiveService()

    await service.listerMesLives(professeur, { page: 1, perPage: 20 })
    await service.listerMesLives(administrateur, { page: 1, perPage: 20 })

    expect(lister.mock.calls[0]![0].teacherId).toBe(ID_PROFESSEUR)
    expect(lister.mock.calls[1]![0].teacherId).toBeUndefined()
  })

  it('refuse le détail d’un live appartenant à un autre professeur', async () => {
    vi.spyOn(LiveRepository.prototype, 'findById').mockResolvedValue(unLive() as never)

    await expect(new LiveService().voir(autreProfesseur, ID_LIVE)).rejects.toMatchObject({
      status: 403,
      code: 'NOT_LIVE_OWNER',
    })
  })

  it('autorise le propriétaire et l’admin, et renvoie 404 si le live n’existe pas', async () => {
    const chercher = vi.spyOn(LiveRepository.prototype, 'findById').mockResolvedValue(unLive() as never)
    const service = new LiveService()

    await expect(service.voir(professeur, ID_LIVE)).resolves.toMatchObject({ id: ID_LIVE })
    await expect(service.voir(administrateur, ID_LIVE)).resolves.toMatchObject({ id: ID_LIVE })

    chercher.mockResolvedValue(null)
    await expect(service.voir(professeur, ID_LIVE)).rejects.toMatchObject({ status: 404 })
  })
})