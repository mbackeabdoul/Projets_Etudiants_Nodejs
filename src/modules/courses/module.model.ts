import type { Lesson } from './lecon.model.js'
import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
  type Sequelize,
} from 'sequelize'

export class CourseModule extends Model<
  InferAttributes<CourseModule>,
  InferCreationAttributes<CourseModule>
> {
  declare id: CreationOptional<string>
  declare courseId: string
  declare title: string
  declare position: number
  declare lessons?: NonAttribute<Lesson[]>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  

  static initModel(sequelize: Sequelize): typeof CourseModule {
    CourseModule.init(
      {
        id: { 
          type: DataTypes.UUID,
           defaultValue: DataTypes.UUIDV4,
            primaryKey: true 
          },
        courseId: {
           type: DataTypes.UUID,
            allowNull: false,
             field: 'course_id' 
            },
        title: {
           type: DataTypes.STRING(200), 
           allowNull: false 
          },
        position: {
           type: DataTypes.INTEGER.UNSIGNED, 
           allowNull: false
           },
        createdAt: {
           type: DataTypes.DATE, 
           allowNull: false, 
           field: 'created_at'
           },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      { sequelize, tableName: 'course_modules', modelName: 'CourseModule', underscored: true },
    )
    return CourseModule
  }
  toSafeJSON() {
  return {
    id: this.id,
    course_id: this.courseId,
    title: this.title,
    position: this.position,
    created_at: this.createdAt,
    updated_at: this.updatedAt,
  }
}
}