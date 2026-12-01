'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('live_participants', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      live_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'lives', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      display_name: { type: Sequelize.STRING(120), allowNull: false },
      status: {
        type: Sequelize.ENUM('waiting', 'admitted', 'refused', 'left'),
        allowNull: false,
        defaultValue: 'waiting',
      },
      requested_at: { type: Sequelize.DATE, allowNull: false },
      decided_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('live_participants', ['live_id', 'user_id'], {
      name: 'live_participants_live_user_unique',
      unique: true,
    })
    await queryInterface.addIndex('live_participants', ['live_id', 'status'], {
      name: 'live_participants_live_status_index',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('live_participants')
  },
}