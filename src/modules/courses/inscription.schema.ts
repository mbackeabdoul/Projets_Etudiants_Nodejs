import { z } from 'zod'
import { PROGRESS_STATUSES } from './progression.model.js'

export const coursParamsSchema = z.object({ courseId: z.string().uuid() })

export const listerInscritsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(20),
})

export const inscrireApprenantSchema = z.object({ user_id: z.string().uuid() })

export const progressionParamsSchema = z.object({
  enrollmentId: z.string().uuid(),
  lessonId: z.string().uuid(),
})

export const majProgressionSchema = z.object({ status: z.enum(PROGRESS_STATUSES) })