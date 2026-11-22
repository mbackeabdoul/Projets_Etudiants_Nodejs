'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('course_modules', {
      id: { type: Sequelize.UUID,
         allowNull: false,
          primaryKey: true
         },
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
      title: { 
        type: Sequelize.STRING(200), 
        allowNull: false },
      position: { 
        type: Sequelize.INTEGER.UNSIGNED, 
        allowNull: false 
    },
      created_at: { 
        type: Sequelize.DATE,
         allowNull: false
         },
      updated_at: { 
        type: Sequelize.DATE,
         allowNull: false 
        },
    })

    await queryInterface.addIndex('course_modules', ['course_id', 'position'], {
      name: 'course_modules_course_position_idx',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('course_modules')
  },
}