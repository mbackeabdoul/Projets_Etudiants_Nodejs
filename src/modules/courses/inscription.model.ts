import type { NonAttribute } from 'sequelize'
import type { Course } from './course.model.js'
import type { User } from '../users/user.model.js'

import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'

export const ENROLLMENT_STATUSES = ['pending', 'approved', 'rejected'] as const
export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number]

export class Enrollment extends Model<
  InferAttributes<Enrollment>,
  InferCreationAttributes<Enrollment>
> {
  declare id: CreationOptional<string>
  declare courseId: string
  declare userId: string
  declare status: CreationOptional<EnrollmentStatus>
  declare reviewedAt: CreationOptional<Date | null>
  declare reviewedBy: CreationOptional<string | null>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare user?: NonAttribute<User>
  declare course?: NonAttribute<Course>

  static initModel(sequelize: Sequelize): typeof Enrollment {
    Enrollment.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        courseId: { type: DataTypes.UUID, allowNull: false, field: 'course_id' },
        userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
        status: {
          type: DataTypes.ENUM(...ENROLLMENT_STATUSES),
          allowNull: false,
          defaultValue: 'pending',
        },
        reviewedAt: { type: DataTypes.DATE, allowNull: true, field: 'reviewed_at' },
        reviewedBy: { type: DataTypes.UUID, allowNull: true, field: 'reviewed_by' },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      { sequelize, tableName: 'enrollments', modelName: 'Enrollment', underscored: true },
    )
    return Enrollment
  }

  toSafeJSON() {
    return {
      id: this.id,
      course_id: this.courseId,
      user_id: this.userId,
      status: this.status,
      reviewed_at: this.reviewedAt,
      reviewed_by: this.reviewedBy,
      created_at: this.createdAt,
      updated_at: this.updatedAt,
      ...(this.user
        ? { user: { id: this.user.id, name: this.user.name, email: this.user.email } }
        : {}),
      ...(this.course ? { course: this.course.toSafeJSON() } : {}),
    }
  }
}