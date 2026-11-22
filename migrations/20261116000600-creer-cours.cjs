'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('courses', {
      id: { 
        type: Sequelize.UUID,
         allowNull: false,
          primaryKey: true 
        },
      title: {
         type: Sequelize.STRING(200),
         allowNull: false
         },
      description: {
         type: Sequelize.TEXT,
         allowNull: true
         },
      teacher_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { 
            model: 'users',
             key: 'id'
            },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE'
      },
      status: {
        type: Sequelize.ENUM('draft', 'published','archived'),
        allowNull: false,
        defaultValue: 'draft',
      },
      published_at: { 
        type: Sequelize.DATE,
         allowNull: true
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

    await queryInterface.addIndex('courses', ['teacher_id'], { name: 'courses_teacher_idx' })
    await queryInterface.addIndex('courses', ['status'], { name: 'courses_status_idx' })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('courses')
  },
}