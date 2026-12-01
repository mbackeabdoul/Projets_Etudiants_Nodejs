import type { Request, Response } from 'express'
import { sendSuccess } from '../../shared/api-response.js'
import type { CourseStatus } from './course.model.js'
import { CourseService, type Actor } from './course.service.js'
import { BadRequestError } from '../../shared/errors.js'
const service = new CourseService()

function actorOf(request: Request): Actor {
  return { userId: request.auth!.userId, role: request.auth!.role }
}

export const CourseController = {
  async index(request: Request, response: Response) {
    const query = request.validated?.query as {
      page: number
      per_page: number
      status?: CourseStatus
      search?: string
    }
    
    const result = await service.list(actorOf(request), {
      page: query.page,
      perPage: query.per_page,
      ...(query.status ? { status: query.status } : {}),
      ...(query.search ? { search: query.search } : {}),
    })
    
    return sendSuccess(response, result.courses, 200, result.pagination)
},

//   async indexAll(request: Request, response: Response) {
//   const { page, per_page } = request.validated?.query as { page: number; per_page: number }
//   const resultat = await service.listAll({ page, perPage: per_page })
//   return response.status(200).json(resultat)
// },

  // async indexAll(request: Request, response: Response) {
  //   const { page, per_page, search } = request.validated?.query as {
  //     page: number
  //     per_page: number
  //     search?: string
  //   }
  //   const resultat = await service.listAll({
  //     page,
  //     perPage: per_page,
  //     ...(search ? { search } : {}),
  //   })
  //   return response.status(200).json(resultat)
  // },

async indexAll(request: Request, response: Response) {
  const { page, per_page } = request.validated?.query as { page: number; per_page: number }
  const resultat = await service.listAll({ page, perPage: per_page })
        // return response.status(200).json(resultat)
     return sendSuccess(response, resultat.data, 200, resultat.extra);
},

async indexPublic(request: Request, response: Response) {
  const query = request.validated?.query as {
    page: number
    per_page: number
    search?: string
  }
  const result = await service.listPublished({
    page: query.page,
    perPage: query.per_page,
    ...(query.search ? { search: query.search } : {}),
  })
  return sendSuccess(response, result.courses, 200, result.pagination)
},

async showPublic(request: Request, response: Response) {
  const { id } = request.validated?.params as { id: string }
  return sendSuccess(response, await service.showPublished(id))
},

  async show(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: string }
    return sendSuccess(response, await service.show(actorOf(request), id))
  },

    async create(request: Request, response: Response) {
    const body = request.validated?.body as {
      title: string
      description?: string | null
      image_url?: string | null
    }
    const { image_url: imageUrl, ...rest } = body
    return sendSuccess(
      response,
      await service.create(actorOf(request), {
        ...rest,
        ...(imageUrl === undefined ? {} : { imageUrl }),
      }),
      201,
    )
  },

  async update(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: string }
    const body = request.validated?.body as {
      title?: string
      description?: string | null
      image_url?: string | null
    }
    const { image_url: imageUrl, ...rest } = body
    return sendSuccess(
      response,
      await service.update(actorOf(request), id, {
        ...rest,
        ...(imageUrl === undefined ? {} : { imageUrl }),
      }),
    )
  },

  // async create(request: Request, response: Response) {
  //   const body = request.validated?.body as { title: string; description?: string | null }
  //   return sendSuccess(response, await service.create(actorOf(request), body), 201)
  // },

  // async update(request: Request, response: Response) {
  //   const { id } = request.validated?.params as { id: string }
  //   const body = request.validated?.body as { title?: string; description?: string | null }
  //   return sendSuccess(response, await service.update(actorOf(request), id, body))
  // },

  // async updateStatus(request: Request, response: Response) {
  //   const { id } = request.validated?.params as { id: string }
  //   const { status } = request.validated?.body as { status: CourseStatus }
  //   return sendSuccess(response, await service.updateStatus(actorOf(request), id, status))
  // },
  
  async remove(request: Request, response: Response) {
  const { id } = request.validated?.params as { id: string }
  return sendSuccess(response, await service.remove(actorOf(request), id))
},

async contentPublic(request: Request, response: Response) {
  const { id } = request.validated?.params as { id: string }
  // visiteur non connecté : null = aperçu du premier module seulement
  return sendSuccess(response, await service.getContent(null, id))
},

async content(request: Request, response: Response) {
  const { id } = request.validated?.params as { id: string }
  return sendSuccess(response, await service.getContent(actorOf(request), id))
},

async archive(request: Request, response: Response) {
  const { id } = request.validated?.params as { id: string }
  return sendSuccess(response, await service.archive(actorOf(request), id))
},

async publish(request: Request, response: Response) {
  const { id } = request.validated?.params as { id: string }
  return sendSuccess(response, await service.publish(actorOf(request), id))
},

 async addModule(request: Request, response: Response) {
  const { id } = request.validated?.params as { id: string }
  const body = request.validated?.body as { title: string; position?: number }
  return sendSuccess(response, await service.addModule(actorOf(request), id, body), 201)
},

 async addLesson(request: Request, response: Response) {
   const { id, moduleId } = request.validated?.params as { id: string; moduleId: string }
   const body = request.validated?.body as { title: string; content: string; position?: number }
   return sendSuccess(response, await service.addLesson(actorOf(request), id, moduleId, body), 201)
},

  async uploadImage(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: string }
    if (!request.file) {
      throw new BadRequestError('Envoyez une image dans le champ « image ».')
    }
    return sendSuccess(response, await service.uploadImage(actorOf(request), id, request.file.buffer))
  },

  async removeImage(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: string }
    return sendSuccess(response, await service.removeImage(actorOf(request), id))
  },
}