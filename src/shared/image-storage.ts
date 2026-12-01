import { v2 as cloudinary } from 'cloudinary'
import { env } from '../config/env.js'
import { logger } from '../config/logger.js'
import { AppError } from './errors.js'

export interface StoredImage {
  url: string
  publicId: string
}

/** Contrat minimal : permet de remplacer Cloudinary par un faux stockage dans les tests. */
export interface ImageStorage {
  upload(buffer: Buffer, courseId: string): Promise<StoredImage>
  remove(publicId: string): Promise<void>
}

export class CloudinaryImageStorage implements ImageStorage {
  private configured = false

  private ensureConfigured(): void {
    if (this.configured) return
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      throw new AppError(
        503,
        'IMAGE_UPLOAD_DISABLED',
        "Le téléversement d'image n'est pas configuré. Utilisez un lien d'image à la place.",
      )
    }
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    })
    this.configured = true
  }

  async upload(buffer: Buffer, courseId: string): Promise<StoredImage> {
    this.ensureConfigured()
    return new Promise<StoredImage>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'kaay-jang/courses',
          // Un identifiant différent à chaque envoi : le lien change, donc pas de vieux cache.
          public_id: `${courseId}-${Date.now()}`,
          resource_type: 'image',
          allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
          transformation: [{ width: 1280, height: 720, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }],
        },
        (error, result) => {
          if (error || !result) {
            logger.error({ error }, 'Échec du téléversement Cloudinary')
            return reject(new AppError(502, 'IMAGE_UPLOAD_FAILED', "Impossible d'enregistrer l'image."))
          }
          resolve({ url: result.secure_url, publicId: result.public_id })
        },
      )
      stream.end(buffer)
    })
  }

  /** Suppression « au mieux » : un échec ne doit jamais bloquer le professeur. */
  async remove(publicId: string): Promise<void> {
    try {
      this.ensureConfigured()
      await cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
    } catch (error) {
      logger.warn({ error, publicId }, "Suppression de l'ancienne image Cloudinary impossible")
    }
  }
}