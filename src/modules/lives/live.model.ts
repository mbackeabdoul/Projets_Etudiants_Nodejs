import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'

export const LIVE_ACCESS_TYPES = ['followers', 'public_direct', 'public_waiting'] as const
export type LiveAccessType = (typeof LIVE_ACCESS_TYPES)[number]

export const LIVE_STATUSES = ['scheduled', 'live', 'ended'] as const
export type LiveStatus = (typeof LIVE_STATUSES)[number]

export class Live extends Model<InferAttributes<Live>, InferCreationAttributes<Live>> {
  declare id: CreationOptional<string>
  declare teacherId: string
  declare title: string
  declare description: CreationOptional<string | null>
  declare scheduledAt: CreationOptional<Date | null>
  declare accessType: LiveAccessType
  declare status: CreationOptional<LiveStatus>
  declare roomName: string
  declare publicCode: CreationOptional<string | null>
  declare startedAt: CreationOptional<Date | null>
  declare endedAt: CreationOptional<Date | null>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof Live {
    Live.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        teacherId: { type: DataTypes.UUID, allowNull: false, field: 'teacher_id' },
        title: { type: DataTypes.STRING(160), allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
        scheduledAt: { type: DataTypes.DATE, allowNull: true, field: 'scheduled_at' },
        accessType: {
          type: DataTypes.ENUM(...LIVE_ACCESS_TYPES),
          allowNull: false,
          field: 'access_type',
        },
        status: {
          type: DataTypes.ENUM(...LIVE_STATUSES),
          allowNull: false,
          defaultValue: 'scheduled',
        },
        roomName: { type: DataTypes.STRING(120), allowNull: false, field: 'room_name' },
        publicCode: { type: DataTypes.STRING(32), allowNull: true, field: 'public_code' },
        startedAt: { type: DataTypes.DATE, allowNull: true, field: 'started_at' },
        endedAt: { type: DataTypes.DATE, allowNull: true, field: 'ended_at' },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      { sequelize, tableName: 'lives', modelName: 'Live', underscored: true },
    )
    return Live
  }

  toSafeJSON() {
    return {
      id: this.id,
      teacher_id: this.teacherId,
      title: this.title,
      description: this.description,
      scheduled_at: this.scheduledAt,
      access_type: this.accessType,
      status: this.status,
      public_code: this.publicCode,
      started_at: this.startedAt,
      ended_at: this.endedAt,
      created_at: this.createdAt,
      updated_at: this.updatedAt,
    }
  }
}