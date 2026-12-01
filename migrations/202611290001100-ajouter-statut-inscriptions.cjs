'use strict'

/**
 * Une inscription n'est plus automatique : l'apprenant fait une demande (pending),
 * puis le professeur l'accepte (approved) ou la refuse (rejected).
 * Les inscriptions déjà existantes sont conservées et passent en « approved ».
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 1) La colonne est créée avec « approved » pour que les lignes existantes restent valides…
    await queryInterface.addColumn('enrollments', 'status', {
      type: Sequelize.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'approved',
    })
    // 2) …puis la valeur par défaut des nouvelles demandes devient « pending ».
    await queryInterface.changeColumn('enrollments', 'status', {
      type: Sequelize.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
    })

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

    await queryInterface.addIndex('enrollments', ['status'], { name: 'enrollments_status_idx' })
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('enrollments', 'enrollments_status_idx')

    const references = await queryInterface.getForeignKeyReferencesForTable('enrollments')
    for (const reference of references) {
      if (reference.columnName === 'reviewed_by' && reference.constraintName !== 'PRIMARY') {
        await queryInterface.removeConstraint('enrollments', reference.constraintName)
      }
    }

    await queryInterface.removeColumn('enrollments', 'reviewed_by')
    await queryInterface.removeColumn('enrollments', 'reviewed_at')
    await queryInterface.removeColumn('enrollments', 'status')
  },
}