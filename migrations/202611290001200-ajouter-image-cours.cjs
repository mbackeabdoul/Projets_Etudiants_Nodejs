'use strict'

/**
 * Image de couverture d'un cours :
 * - image_url : lien affiché par le front (lien collé par le prof OU lien Cloudinary).
 * - image_public_id : identifiant Cloudinary, rempli seulement quand l'image a été téléversée,
 *   afin de pouvoir supprimer l'ancienne image quand le prof en met une nouvelle.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('courses', 'image_url', {
      type: Sequelize.STRING(500),
      allowNull: true,
    })
    await queryInterface.addColumn('courses', 'image_public_id', {
      type: Sequelize.STRING(255),
      allowNull: true,
    })
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('courses', 'image_public_id')
    await queryInterface.removeColumn('courses', 'image_url')
  },
}