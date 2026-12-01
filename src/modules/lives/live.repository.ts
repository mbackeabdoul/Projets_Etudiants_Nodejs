import type { WhereOptions } from 'sequelize'
import { Live, type LiveAccessType, type LiveStatus } from './live.model.js'

export interface CreateLiveRecord {
  teacherId: string
  title: string
  description?: string | null
  scheduledAt?: Date
  accessType: LiveAccessType
  roomName: string
  publicCode: string | null
}

export interface ListLivesInput {
  page: number
  perPage: number
  status?: LiveStatus
  teacherId?: string
}

export class LiveRepository {
  create(data: CreateLiveRecord): Promise<Live> {
    return Live.create(data)
  }

  findById(id: string): Promise<Live | null> {
    return Live.findByPk(id)
  }

  list(input: ListLivesInput) {
    const where: WhereOptions = {
      ...(input.status ? { status: input.status } : {}),
      ...(input.teacherId ? { teacherId: input.teacherId } : {}),
    }

    return Live.findAndCountAll({
      where,
      limit: input.perPage,
      offset: (input.page - 1) * input.perPage,
      order: [['createdAt', 'DESC']],
    })
  }
}