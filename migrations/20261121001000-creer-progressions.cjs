'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('lesson_progressions', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      enrollment_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'enrollments', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      lesson_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'lessons', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      status: {
        type: Sequelize.ENUM('in_progress', 'completed'),
        allowNull: false,
        defaultValue: 'in_progress',
      },
      completed_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('lesson_progressions', ['enrollment_id', 'lesson_id'], {
      name: 'lesson_progressions_enrollment_lesson_unique',
      unique: true,
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('lesson_progressions')
  },
}