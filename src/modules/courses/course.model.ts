import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'

export const COURSE_STATUSES = ['draft', 'published', 'archived'] as const
export type CourseStatus = (typeof COURSE_STATUSES)[number]

export class Course extends Model<InferAttributes<Course>, InferCreationAttributes<Course>> {
  declare id: CreationOptional<string>
  declare title: string
  declare description: CreationOptional<string | null>
  declare teacherId: string
   declare imageUrl: CreationOptional<string | null>
  declare imagePublicId: CreationOptional<string | null>
  declare status: CreationOptional<CourseStatus>
  declare publishedAt: CreationOptional<Date | null>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof Course {
    Course.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        title: { type: DataTypes.STRING(200), allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
        teacherId: { type: DataTypes.UUID, allowNull: false, field: 'teacher_id' },
         imageUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'image_url' },
        imagePublicId: { type: DataTypes.STRING(255), allowNull: true, field: 'image_public_id' },
        status: {
          type: DataTypes.ENUM(...COURSE_STATUSES),
          allowNull: false,
          defaultValue: 'draft',
        },
        publishedAt: { type: DataTypes.DATE, allowNull: true, field: 'published_at' },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      { sequelize, tableName: 'courses', modelName: 'Course', underscored: true },
    )
    return Course
  }

  toSafeJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      teacher_id: this.teacherId,
      image_url: this.imageUrl,
      status: this.status,
      published_at: this.publishedAt,
      created_at: this.createdAt,
      updated_at: this.updatedAt,
    }
  }
}