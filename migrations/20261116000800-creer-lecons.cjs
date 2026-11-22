'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('lessons', {
      id: { 
        type: Sequelize.UUID, 
        allowNull: false, 
        primaryKey: true 
    },
      module_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'course_modules', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      title: { type: Sequelize.STRING(200), allowNull: false },
      content: { type: Sequelize.TEXT, allowNull: false },
      position: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('lessons', ['module_id', 'position'], {
      name: 'lessons_module_position_idx',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('lessons')
  },
}