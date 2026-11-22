'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('enrollments', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      course_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { 
          model: 'courses', 
          key: 'id'
         },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      created_at: {
         type: 
         Sequelize.DATE, allowNull: false },
       updated_at: { 
        type: Sequelize.DATE,
         allowNull: false
         },
    })

    await queryInterface.addIndex('enrollments', ['course_id', 'user_id'], {
      name: 'enrollments_course_user_unique',
      unique: true,
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('enrollments')
  },
}