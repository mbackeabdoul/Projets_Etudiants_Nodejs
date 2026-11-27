import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'

export const PROGRESS_STATUSES = ['in_progress', 'completed'] as const
export type ProgressionStatus = (typeof PROGRESS_STATUSES)[number]

export class LessonProgression extends Model<
  InferAttributes<LessonProgression>,
  InferCreationAttributes<LessonProgression>
> {
  declare id: CreationOptional<string>
  declare enrollmentId: string
  declare lessonId: string
  declare status: CreationOptional<ProgressionStatus>
  declare completedAt: CreationOptional<Date | null>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof LessonProgression {
    LessonProgression.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        enrollmentId: { type: DataTypes.UUID, allowNull: false, field: 'enrollment_id' },
        lessonId: { type: DataTypes.UUID, allowNull: false, field: 'lesson_id' },
        status: {
          type: DataTypes.ENUM('in_progress', 'completed'),
          allowNull: false,
          defaultValue: 'in_progress',
        },
        completedAt: { type: DataTypes.DATE, allowNull: true, field: 'completed_at' },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      {
        sequelize,
        tableName: 'lesson_progressions',
        modelName: 'LessonProgression',
        underscored: true,
      },
    )
    return LessonProgression
  }

  toSafeJSON() {
    return {
      id: this.id,
      enrollment_id: this.enrollmentId,
      lesson_id: this.lessonId,
      status: this.status,
      completed_at: this.completedAt,
      created_at: this.createdAt,
      updated_at: this.updatedAt,
    }
  }
}