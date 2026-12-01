import { z } from 'zod'
import { COURSE_STATUSES } from './course.model.js'
// Lien d'image : uniquement http(s) (on refuse javascript:, data:, etc.)
const imageUrlSchema = z
  .string()
  .trim()
  .max(500, "Le lien de l'image est trop long.")
  .url("Le lien de l'image est invalide.")
  .refine((value) => /^https?:\/\//i.test(value), {
    message: "Le lien de l'image doit commencer par http:// ou https://.",
  })

export const courseIdParamsSchema = z.object({ id: z.string().uuid() })

export const moduleParamsSchema = z.object({
  id: z.string().uuid(),
  moduleId: z.string().uuid(),
})

export const listCoursesSchema = z.object({
  page:z.coerce.number().int().min(1).default(1),
  per_page:z.coerce.number().int().min(1).max(100).default(20),
  status:z.enum(COURSE_STATUSES).optional(),
  search:z.string().trim().max(100).optional(),


})

export const createCourseSchema = z.object({
  title:z.string().trim().min(3, 'Le titre doit contenir au moins 3 caractères.').max(200),
  description:z.string().trim().max(5000).nullable().optional(),
    image_url: imageUrlSchema.nullable().optional(),
})

export const updateCourseSchema = z
  .object({
    title: z.string().trim().min(3).max(200).optional(),
    description: z.string().trim().max(5000).nullable().optional(),
      image_url: imageUrlSchema.nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Envoyez au moins un champ à modifier.',
  })

export const updateCourseStatusSchema = z.object({
  status: z.enum(COURSE_STATUSES),
})


export const createModuleSchema = z.object({
  title: z.string().trim().min(2).max(200),
  position: z.number().int().min(1).optional(),
})


export const createLessonSchema = z.object({
  title: z.string().trim().min(2).max(200),
  content: z.string().trim().min(1, 'Le contenu est obligatoire.').max(50000),
  position: z.number().int().min(1).optional(),
})

export const listAllCoursesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(2),
})

