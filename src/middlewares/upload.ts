import type { RequestHandler } from 'express'
import multer from 'multer'
import { BadRequestError } from '../shared/errors.js'

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
  fileFilter: (_request, file, callback) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) return callback(null, true)
    callback(new BadRequestError('Format refusé : utilisez une image JPG, PNG ou WebP.'))
  },
})

/** Reçoit une seule image dans le champ multipart « image » (5 Mo max). */
export const receiveImage: RequestHandler = (request, response, next) => {
  upload.single('image')(request, response, (error: unknown) => {
    if (!error) return next()
    if (error instanceof multer.MulterError) {
      return next(
        new BadRequestError(
          error.code === 'LIMIT_FILE_SIZE'
            ? 'Image trop lourde (5 Mo maximum).'
            : 'Envoyez une seule image dans le champ « image ».',
        ),
      )
    }
    next(error)
  })
}