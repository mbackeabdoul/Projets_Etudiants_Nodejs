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

export class Enrollment extends Model<
  InferAttributes<Enrollment>,
  InferCreationAttributes<Enrollment>
> {
  declare id: CreationOptional<string>
  declare courseId: string
  declare userId: string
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
    created_at: this.createdAt,
    updated_at: this.updatedAt,
    ...(this.user
      ? { user: { id: this.user.id, name: this.user.name, email: this.user.email } }
      : {}),
    ...(this.course ? { course: this.course.toSafeJSON() } : {}),
  }
}
}