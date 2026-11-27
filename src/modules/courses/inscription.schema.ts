// import { z } from 'zod'
// import { PROGRESS_STATUSES } from './progression.model.js'

// export const coursParamsSchema = z.object({ courseId: z.string().uuid() })

// export const listerInscritsSchema = z.object({
//   page: z.coerce.number().int().min(1).default(1),
//   per_page: z.coerce.number().int().min(1).max(100).default(20),
// })

// export const inscrireApprenantSchema = z.object({ user_id: z.string().uuid() })

// export const progressionParamsSchema = z.object({
//   enrollmentId: z.string().uuid(),
//   lessonId: z.string().uuid(),
// })

// export const majProgressionSchema = z.object({ status: z.enum(PROGRESS_STATUSES) })

// // export const inscrireEnMasseSchema = z.object({
// //   user_ids: z
// //     .array(z.string().uuid())
// //     .min(1)
// //     .max(100)
// //     .refine((ids) => new Set(ids).size === ids.length, {
// //       message: 'La liste contient des identifiants en double.',
// //     }),
// // })

import { z } from 'zod'
import { PROGRESS_STATUSES } from './progression.model.js'

export const coursParamsSchema = z.object({ courseId: z.string().uuid() })

export const listerInscritsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(20),
})

export const inscrireApprenantSchema = z.object({ user_id: z.string().uuid() })

export const inscrireEnMasseSchema = z.object({
  idCours: z.string().uuid(),
  idLearners: z.array(z.string().uuid()).min(1).max(100),
})

export const profParamsSchema = z.object({ idProf: z.string().uuid() })

export const progressionParamsSchema = z.object({
  enrollmentId: z.string().uuid(),
  lessonId: z.string().uuid(),
})

export const majProgressionSchema = z.object({ status: z.enum(PROGRESS_STATUSES) })

export const desinscrireEnMasseSchema = z.object({
  idCours: z.string().uuid(),
  idLearners: z.array(z.string().uuid()).min(1).max(100),
})

export const desinscriptionParamsSchema = z.object({
  courseId: z.string().uuid(),
  userId: z.string().uuid(),
})

export const topApprenantsParamsSchema = z.object({
  rang: z.coerce.number().int().min(1).max(10),
})
