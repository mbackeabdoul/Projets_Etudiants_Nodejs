'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('enrollments', 'reviewed_at', {
      type: Sequelize.DATE,
      allowNull: true,
    })

    await queryInterface.addColumn('enrollments', 'reviewed_by', {
      type: Sequelize.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    })

    // les anciennes lignes restent « approved », les nouvelles demandes seront « pending »
    await queryInterface.changeColumn('enrollments', 'status', {
      type: Sequelize.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
    })
  },

  async down(queryInterface, Sequelize) {
    const references = await queryInterface.getForeignKeyReferencesForTable('enrollments')
    for (const reference of references) {
      if (reference.columnName === 'reviewed_by') {
        await queryInterface.removeConstraint('enrollments', reference.constraintName)
      }
    }

    await queryInterface.removeColumn('enrollments', 'reviewed_by')
    await queryInterface.removeColumn('enrollments', 'reviewed_at')

    await queryInterface.changeColumn('enrollments', 'status', {
      type: Sequelize.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'approved',
    })
  },
}