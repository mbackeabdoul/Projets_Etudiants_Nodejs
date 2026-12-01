'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('lives', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      teacher_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      title: { type: Sequelize.STRING(160), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      scheduled_at: { type: Sequelize.DATE, allowNull: true },
      access_type: {
        type: Sequelize.ENUM('followers', 'public_direct', 'public_waiting'),
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM('scheduled', 'live', 'ended'),
        allowNull: false,
        defaultValue: 'scheduled',
      },
      room_name: { type: Sequelize.STRING(120), allowNull: false },
      public_code: { type: Sequelize.STRING(32), allowNull: true },
      started_at: { type: Sequelize.DATE, allowNull: true },
      ended_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('lives', ['room_name'], {
      name: 'lives_room_name_unique',
      unique: true,
    })
    await queryInterface.addIndex('lives', ['public_code'], {
      name: 'lives_public_code_unique',
      unique: true,
    })
    await queryInterface.addIndex('lives', ['teacher_id', 'status'], {
      name: 'lives_teacher_status_index',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('lives')
  },
}