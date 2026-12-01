import { z } from 'zod'
import { LIVE_ACCESS_TYPES, LIVE_STATUSES } from './live.model.js'

export const liveIdParamsSchema = z.object({ id: z.uuid() })

export const planLiveSchema = z.object({
  title: z.string().trim().min(3, 'Le titre doit contenir au moins 3 caractères.').max(160),
  description: z.string().trim().max(2000).nullable().optional(),
  scheduled_at: z
    .iso
    .datetime({ offset: true, error: 'La date doit être au format ISO, par exemple 2026-12-05T18:00:00Z.' })
    .refine((valeur) => new Date(valeur).getTime() > Date.now(), {
      message: 'La date du live doit être dans le futur.',
    })
    .optional(),
  access_type: z.enum(LIVE_ACCESS_TYPES),
})

export const listLivesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(LIVE_STATUSES).optional(),
})